/**
 * Order Service Module
 * Handles all order processing logic
 */

const Order = require('../models/Order');
const inventoryService = require('./inventoryService');
const paymentService = require('./paymentService');
const logger = require('../utils/logger');
const config = require('../config/app.config');
const logAnalytics = require('./logAnalytics');

class OrderService {
  /**
   * Calculate order totals
   * @param {Array} items - Array of {product, quantity, price}
   * @returns {Object} - {subtotal, tax, shipping, total}
   */
  calculateTotals(items) {
    const subtotal = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const tax = subtotal * config.business.taxRate;
    const shipping = subtotal > config.business.freeShippingThreshold ? 0 : config.business.shippingCost;
    const total = subtotal + tax + shipping;

    return { subtotal, tax, shipping, total };
  }

  /**
   * Create a new order
   * @param {Object} orderData - Order details
   * @param {string} userId - Customer ID
   * @returns {Promise<Object>} - Created order
   */
  async createOrder(orderData, userId) {
    const { items, shippingAddress, billingAddress, paymentMethod, paymentData, notes } = orderData;

    // Reserve stock
    const reservation = await inventoryService.reserveStock(items);
    if (!reservation.success) {
      throw new Error(reservation.error);
    }

    try {
      // Build order items with current prices
      const orderItems = reservation.reserved.map(item => ({
        product: item.product._id,
        name: item.product.name,
        price: item.product.price,
        quantity: item.quantity,
        subtotal: item.product.price * item.quantity
      }));

      // Calculate totals
      const totals = this.calculateTotals(orderItems);

      // Process payment for card payments
      let paymentResult = null;
      let paymentStatus = 'pending';
      let paymentDetails = {};

      if (paymentMethod === 'credit_card' || paymentMethod === 'debit_card') {
        if (!paymentData || !paymentData.cardNumber || !paymentData.cardExpiry || !paymentData.cardCVV) {
          throw new Error('Payment card details are required');
        }

        try {
          paymentResult = await paymentService.processCardPayment(
            paymentData,
            totals.total,
            'INR',
            `Order payment for ${items.length} items`
          );

          if (paymentResult.success) {
            paymentStatus = 'paid';
            paymentDetails = {
              cardType: paymentService.getCardType(paymentData.cardNumber),
              cardLast4: paymentData.cardNumber.slice(-4),
              transactionId: paymentResult.transactionId,
              paymentProvider: paymentResult.provider,
              paymentTimestamp: paymentResult.timestamp
            };
          } else {
            paymentStatus = 'failed';
          }
        } catch (paymentError) {
          logger.error('Payment processing failed', paymentError, {
            customerId: userId,
            amount: totals.total,
            paymentMethod
          });
          
          // Rollback stock reservation
          await inventoryService.releaseStock(reservation.reserved);
          throw new Error('Payment failed: ' + paymentError.message);
        }
      }

      // Create order
      const order = new Order({
        customer: userId,
        items: orderItems,
        shippingAddress,
        billingAddress: billingAddress || shippingAddress,
        paymentMethod,
        paymentDetails,
        paymentStatus,
        ...totals,
        notes,
        statusHistory: [{
          status: 'pending',
          notes: 'Order created'
        }]
      });

      await order.save();
      await order.populate('customer', 'firstName lastName email');

      // Log successful order
      logger.event('OrderCreated', {
        orderId: order._id.toString(),
        orderNumber: order.orderNumber,
        customerId: userId,
        total: order.total,
        itemCount: order.items.length,
        paymentMethod: order.paymentMethod
      });
      logger.metric('OrderValue', order.total, { currency: 'INR' });

      // Log to Azure Log Analytics custom table
      logAnalytics.logOrderCreated(order).catch(err => 
        console.error('Log Analytics error:', err.message)
      );

      return order;
    } catch (error) {
      // Rollback stock on any error
      await inventoryService.releaseStock(reservation.reserved);
      throw error;
    }
  }

  /**
   * Get customer orders
   * @param {string} customerId - Customer ID
   * @param {Object} options - Query options {page, limit, sort}
   * @returns {Promise<Array>}
   */
  async getCustomerOrders(customerId, options = {}) {
    const { page = 1, limit = 20, sortBy = 'createdAt', sortOrder = 'desc' } = options;
    
    const query = { customer: customerId };
    const sort = { [sortBy]: sortOrder === 'desc' ? -1 : 1 };
    
    return await Order.find(query)
      .populate('items.product', 'name images')
      .sort(sort)
      .limit(limit)
      .skip((page - 1) * limit);
  }

  /**
   * Get order by ID
   * @param {string} orderId - Order ID
   * @param {string} userId - User ID (for authorization)
   * @param {string} userRole - User role
   * @returns {Promise<Object>}
   */
  async getOrderById(orderId, userId, userRole) {
    const order = await Order.findById(orderId)
      .populate('customer', 'firstName lastName email phone')
      .populate('items.product', 'name images sku');

    if (!order) {
      throw new Error('Order not found');
    }

    // Authorization check
    if (order.customer._id.toString() !== userId && userRole !== 'admin') {
      throw new Error('Not authorized to view this order');
    }

    return order;
  }

  /**
   * Update order status
   * @param {string} orderId - Order ID
   * @param {string} newStatus - New status
   * @param {string} notes - Status update notes
   * @returns {Promise<Object>}
   */
  async updateOrderStatus(orderId, newStatus, notes = '') {
    const order = await Order.findById(orderId);
    
    if (!order) {
      throw new Error('Order not found');
    }

    order.orderStatus = newStatus;
    order.statusHistory.push({
      status: newStatus,
      notes
    });

    await order.save();

    logger.event('OrderStatusUpdated', {
      orderId: order._id.toString(),
      orderNumber: order.orderNumber,
      oldStatus: order.orderStatus,
      newStatus,
      notes
    });

    return order;
  }

  /**
   * Cancel order and restore stock
   * @param {string} orderId - Order ID
   * @param {string} reason - Cancellation reason
   * @returns {Promise<Object>}
   */
  async cancelOrder(orderId, reason = '') {
    const order = await Order.findById(orderId).populate('items.product');
    
    if (!order) {
      throw new Error('Order not found');
    }

    if (order.orderStatus === 'delivered' || order.orderStatus === 'cancelled') {
      throw new Error('Order cannot be cancelled');
    }

    // Restore stock
    const itemsToRestore = order.items.map(item => ({
      productId: item.product._id,
      quantity: item.quantity
    }));
    
    await inventoryService.releaseStock(itemsToRestore);

    // Process refund if payment was made
    if (order.paymentStatus === 'paid' && order.paymentDetails.transactionId) {
      await paymentService.processRefund(
        order.paymentDetails.transactionId,
        order.total,
        reason || 'Order cancelled'
      );
      order.paymentStatus = 'refunded';
    }

    order.orderStatus = 'cancelled';
    order.statusHistory.push({
      status: 'cancelled',
      notes: reason
    });

    await order.save();

    logger.event('OrderCancelled', {
      orderId: order._id.toString(),
      orderNumber: order.orderNumber,
      reason
    });

    return order;
  }
}

module.exports = new OrderService();
