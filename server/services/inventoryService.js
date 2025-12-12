/**
 * Inventory Service Module
 * Handles all inventory management operations
 */

const Product = require('../models/Product');
const logger = require('../utils/logger');
const logAnalytics = require('./logAnalytics');
const notificationService = require('./notificationService'); // Auto-selects Azure or Mock
const config = require('../config/app.config');

class InventoryService {
  /**
   * Check if product has sufficient stock
   * @param {string} productId - Product ID
   * @param {number} quantity - Requested quantity
   * @returns {Promise<{available: boolean, product: Object, message: string}>}
   */
  async checkStock(productId, quantity) {
    const product = await Product.findById(productId);
    
    if (!product) {
      return {
        available: false,
        product: null,
        message: 'Product not found'
      };
    }

    if (!product.isActive) {
      return {
        available: false,
        product,
        message: 'Product is not available'
      };
    }

    if (product.stock < quantity) {
      return {
        available: false,
        product,
        message: `Insufficient stock for ${product.name}. Available: ${product.stock}`
      };
    }

    return {
      available: true,
      product,
      message: 'Stock available'
    };
  }

  /**
   * Reserve stock for order items
   * @param {Array} items - Array of {productId, quantity}
   * @returns {Promise<{success: boolean, reserved: Array, error: string}>}
   */
  async reserveStock(items) {
    const reserved = [];
    
    try {
      for (const item of items) {
        const stockCheck = await this.checkStock(item.productId, item.quantity);
        
        if (!stockCheck.available) {
          // Rollback previously reserved items
          await this.releaseStock(reserved);
          return {
            success: false,
            reserved: [],
            error: stockCheck.message
          };
        }

        // Reduce stock
        const product = stockCheck.product;
        product.stock -= item.quantity;
        await product.save();

        reserved.push({
          productId: product._id,
          quantity: item.quantity,
          product
        });

        // Check for low stock alerts
        await this.checkLowStock(product);
      }

      return {
        success: true,
        reserved,
        error: null
      };
    } catch (error) {
      // Rollback on error
      await this.releaseStock(reserved);
      logger.error('Stock reservation failed', error);
      throw error;
    }
  }

  /**
   * Release reserved stock (rollback)
   * @param {Array} reserved - Array of reserved items
   */
  async releaseStock(reserved) {
    for (const item of reserved) {
      try {
        const product = await Product.findById(item.productId);
        if (product) {
          product.stock += item.quantity;
          await product.save();
          logger.info('Stock released', {
            productId: product._id.toString(),
            quantity: item.quantity,
            newStock: product.stock
          });
        }
      } catch (error) {
        logger.error('Stock release failed', error, {
          productId: item.productId,
          quantity: item.quantity
        });
      }
    }
  }

  /**
   * Check and send low stock alerts
   * @param {Object} product - Product object
   */
  async checkLowStock(product) {
    const threshold = config.business.stockThreshold;

    if (product.stock === 0) {
      // Out of stock alert
      notificationService.sendOutOfStockAlert(product).catch(err => 
        logger.error('Out of stock notification failed', err)
      );
      
      logger.warn('Product out of stock', {
        productId: product._id.toString(),
        productName: product.name,
        sku: product.sku
      });

      // Log to Azure Log Analytics
      logAnalytics.logInventoryAlert(product, 'OutOfStock').catch(err => 
        console.error('Log Analytics error:', err.message)
      );
    } else if (product.stock <= threshold) {
      // Low stock alert
      notificationService.sendLowStockAlert(product).catch(err => 
        logger.error('Low stock notification failed', err)
      );
      
      logger.warn('Product low stock', {
        productId: product._id.toString(),
        productName: product.name,
        sku: product.sku,
        currentStock: product.stock,
        threshold
      });

      // Log to Azure Log Analytics
      logAnalytics.logInventoryAlert(product, 'LowStock').catch(err => 
        console.error('Log Analytics error:', err.message)
      );
    }
  }

  /**
   * Get low stock products
   * @param {number} threshold - Stock threshold
   * @returns {Promise<Array>}
   */
  async getLowStockProducts(threshold = null) {
    const stockThreshold = threshold || config.business.stockThreshold;
    return await Product.find({
      stock: { $lte: stockThreshold },
      isActive: true
    }).sort({ stock: 1 });
  }

  /**
   * Get out of stock products
   * @returns {Promise<Array>}
   */
  async getOutOfStockProducts() {
    return await Product.find({
      stock: 0,
      isActive: true
    }).sort({ updatedAt: -1 });
  }

  /**
   * Update product stock
   * @param {string} productId - Product ID
   * @param {number} quantity - New quantity
   * @returns {Promise<Object>}
   */
  async updateStock(productId, quantity) {
    const product = await Product.findById(productId);
    
    if (!product) {
      throw new Error('Product not found');
    }

    const oldStock = product.stock;
    product.stock = quantity;
    await product.save();

    logger.info('Stock updated', {
      productId: product._id.toString(),
      productName: product.name,
      oldStock,
      newStock: quantity
    });

    await this.checkLowStock(product);

    return product;
  }

  /**
   * Adjust product stock (add or subtract)
   * @param {string} productId - Product ID
   * @param {number} adjustment - Amount to adjust (positive or negative)
   * @returns {Promise<Object>}
   */
  async adjustStock(productId, adjustment) {
    const product = await Product.findById(productId);
    
    if (!product) {
      throw new Error('Product not found');
    }

    const oldStock = product.stock;
    product.stock += adjustment;
    
    if (product.stock < 0) {
      throw new Error('Stock cannot be negative');
    }

    await product.save();

    logger.info('Stock adjusted', {
      productId: product._id.toString(),
      productName: product.name,
      adjustment,
      oldStock,
      newStock: product.stock
    });

    await this.checkLowStock(product);

    return product;
  }
}

module.exports = new InventoryService();
