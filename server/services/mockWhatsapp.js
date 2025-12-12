const logger = require('../utils/logger');
const NotificationLog = require('../models/NotificationLog');
const logAnalytics = require('./logAnalytics');

/**
 * Mock WhatsApp Notification Service for Development
 * Simulates WhatsApp message sending without external services
 * Logs to console AND database for tracking
 */
class MockWhatsAppService {
  constructor() {
    this.sentMessages = [];
    this.defaultCountryCode = process.env.DEFAULT_COUNTRY_CODE || '+91';
    console.log('🔔 Mock WhatsApp Service initialized (Development Mode)');
    console.log('📱 Messages will be logged to console AND database');
  }

  /**
   * Validate and format phone number to E.164 format
   */
  validatePhoneNumber(phoneNumber) {
    if (!phoneNumber) {
      return { valid: false, formatted: null, error: 'Phone number is required' };
    }

    let cleaned = phoneNumber.replace(/[\s\-\(\)]/g, '');

    if (!cleaned.startsWith('+')) {
      if (cleaned.startsWith('0')) {
        cleaned = cleaned.substring(1);
      }
      cleaned = this.defaultCountryCode + cleaned;
    }

    const e164Regex = /^\+[1-9]\d{1,14}$/;
    if (!e164Regex.test(cleaned)) {
      return { 
        valid: false, 
        formatted: null, 
        error: `Invalid phone number format. Expected format: ${this.defaultCountryCode}XXXXXXXXXX` 
      };
    }

    if (cleaned.startsWith('+91')) {
      const indianNumber = cleaned.substring(3);
      if (indianNumber.length !== 10) {
        return { 
          valid: false, 
          formatted: null, 
          error: 'Indian mobile numbers must be 10 digits after +91' 
        };
      }
      if (!/^[6-9]/.test(indianNumber)) {
        return { 
          valid: false, 
          formatted: null, 
          error: 'Indian mobile numbers must start with 6, 7, 8, or 9' 
        };
      }
    }

    return { valid: true, formatted: cleaned, error: null };
  }

  /**
   * Simulate sending WhatsApp message
   */
  async sendNotification(to, title, message, data = {}) {
    const timestamp = new Date();
    const mockTrackingId = `MOCK-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    
    const notification = {
      id: mockTrackingId,
      to,
      title,
      message,
      data,
      timestamp,
      status: 'delivered'
    };

    this.sentMessages.push(notification);

    // Save to database
    try {
      await NotificationLog.create({
        type: 'whatsapp',
        recipient: to,
        title,
        message,
        data,
        status: 'mock',
        trackingId: mockTrackingId,
        sentAt: timestamp,
        deliveredAt: timestamp,
        mode: 'mock',
        metadata: {
          orderId: data.orderId,
          orderNumber: data.orderNumber,
          customerId: data.customerId,
          productId: data.productId,
          source: data.type || 'custom'
        }
      });
      // Also log to Azure Log Analytics
      logAnalytics.logWhatsAppNotification({
        recipient: to,
        title,
        type: data.type || 'custom',
        status: 'mock',
        trackingId: mockTrackingId,
        mode: 'mock',
        metadata: {
          orderId: data.orderId,
          orderNumber: data.orderNumber
        }
      }).catch(err => console.error('Log Analytics error:', err.message));

    } catch (error) {
      console.error('Failed to save notification log to database:', error.message);
    }

    // Log to console with formatting
    console.log('\n' + '='.repeat(80));
    console.log('📱 MOCK WHATSAPP MESSAGE SENT');
    console.log('='.repeat(80));
    console.log(`📞 To: ${to}`);
    console.log(`📋 Title: ${title}`);
    console.log(`💬 Message:\n${message}`);
    console.log(`🕐 Timestamp: ${timestamp.toISOString()}`);
    console.log(`🔖 Tracking ID: ${mockTrackingId}`);
    console.log(`💾 Saved to database: notification_logs collection`);
    if (Object.keys(data).length > 0) {
      console.log(`📦 Data: ${JSON.stringify(data, null, 2)}`);
    }
    console.log('='.repeat(80) + '\n');

    logger.event('MockWhatsAppSent', {
      to,
      title,
      trackingId: mockTrackingId
    });

    return { 
      success: true, 
      trackingId: mockTrackingId, 
      state: 'Delivered',
      mock: true,
      message: 'Message logged to console and database (mock mode)'
    };
  }

  /**
   * Send broadcast notification
   */
  async sendBroadcast(title, message, data = {}) {
    const mockTrackingId = `BROADCAST-${Date.now()}`;
    
    console.log('\n' + '='.repeat(80));
    console.log('📢 MOCK WHATSAPP BROADCAST');
    console.log('='.repeat(80));
    console.log(`📋 Title: ${title}`);
    console.log(`💬 Message:\n${message}`);
    console.log(`🔖 Tracking ID: ${mockTrackingId}`);
    console.log('='.repeat(80) + '\n');

    logger.event('MockBroadcastSent', { title, trackingId: mockTrackingId });

    return { 
      success: true, 
      trackingId: mockTrackingId,
      mock: true,
      message: 'Broadcast logged to console (mock mode)'
    };
  }

  /**
   * Send low stock alert to admin
   */
  async sendLowStockAlert(product) {
    const title = '🚨 Low Stock Alert - WhatsApp';
    const message = `Product: ${product.name}\nSKU: ${product.sku}\nCurrent Stock: ${product.stock}\nThreshold: ${process.env.STOCK_THRESHOLD || 10}\n⚠️ Please reorder inventory!`;
    
    console.log('\n' + '⚠️'.repeat(40));
    console.log('🚨 LOW STOCK ALERT (MOCK)');
    console.log('⚠️'.repeat(40));
    console.log(`Product: ${product.name}`);
    console.log(`SKU: ${product.sku}`);
    console.log(`Current Stock: ${product.stock}`);
    console.log(`Threshold: ${process.env.STOCK_THRESHOLD || 10}`);
    console.log('⚠️'.repeat(40) + '\n');

    return await this.sendNotification(
      'ADMIN', 
      title, 
      message, 
      { type: 'low_stock', productId: product._id.toString() }
    );
  }

  /**
   * Send out of stock alert
   */
  async sendOutOfStockAlert(product) {
    const title = '❌ OUT OF STOCK - WhatsApp Alert';
    const message = `Product: ${product.name}\nSKU: ${product.sku}\nStock: 0\n🛑 Item unavailable for purchase!`;
    
    console.log('\n' + '🛑'.repeat(40));
    console.log('❌ OUT OF STOCK ALERT (MOCK)');
    console.log('🛑'.repeat(40));
    console.log(`Product: ${product.name}`);
    console.log(`SKU: ${product.sku}`);
    console.log('🛑'.repeat(40) + '\n');

    return await this.sendNotification(
      'ADMIN',
      title,
      message,
      { type: 'out_of_stock', productId: product._id.toString() }
    );
  }

  /**
   * Send low stock summary
   */
  async sendLowStockSummary(products) {
    if (!products || products.length === 0) return;

    const title = '📊 WhatsApp Daily Stock Summary';
    let message = `${products.length} product(s) below threshold:\n\n`;
    products.forEach((product, index) => {
      message += `${index + 1}. ${product.name}\n   Stock: ${product.stock}\n   SKU: ${product.sku}\n\n`;
    });
    
    return await this.sendNotification('ADMIN', title, message, {
      type: 'low_stock_summary',
      productCount: products.length
    });
  }

  /**
   * Send custom message
   */
  async sendCustomMessage(phoneNumber, message) {
    const validation = this.validatePhoneNumber(phoneNumber);
    if (!validation.valid) {
      console.error('[Mock WhatsApp] Invalid phone number:', validation.error);
      return { success: false, error: validation.error };
    }

    const title = 'PEP Auto Retail - WhatsApp';
    return await this.sendNotification(validation.formatted, title, message, { 
      type: 'custom',
      mock: true 
    });
  }

  /**
   * Send order confirmation
   */
  async sendOrderConfirmation(phoneNumber, order) {
    if (!phoneNumber) return { success: false, message: 'No phone number provided' };

    const validation = this.validatePhoneNumber(phoneNumber);
    if (!validation.valid) {
      console.error('[Mock WhatsApp] Invalid phone number:', validation.error);
      return { success: false, error: validation.error };
    }

    const title = '✅ Order Confirmed - WhatsApp';
    const message = `Order Number: ${order.orderNumber}\nTotal: ₹${order.total.toLocaleString('en-IN')}\nItems: ${order.items.length}\nStatus: ${order.orderStatus}\n\nThank you for shopping with PEP Auto Retail!`;
    
    return await this.sendNotification(validation.formatted, title, message, {
      type: 'order_confirmation',
      orderId: order._id.toString(),
      orderNumber: order.orderNumber
    });
  }

  /**
   * Send order status update
   */
  async sendOrderStatusUpdate(phoneNumber, order) {
    if (!phoneNumber) return { success: false, message: 'No phone number provided' };

    const validation = this.validatePhoneNumber(phoneNumber);
    if (!validation.valid) {
      console.error('[Mock WhatsApp] Invalid phone number:', validation.error);
      return { success: false, error: validation.error };
    }

    let statusEmoji = '📦';
    if (order.orderStatus === 'shipped') statusEmoji = '🚚';
    if (order.orderStatus === 'delivered') statusEmoji = '✅';
    if (order.orderStatus === 'cancelled') statusEmoji = '❌';

    const title = `${statusEmoji} Order Update - WhatsApp`;
    const message = `Order Number: ${order.orderNumber}\nStatus: ${order.orderStatus.toUpperCase()}\n${order.trackingNumber ? `Tracking: ${order.trackingNumber}\n` : ''}\nThank you for choosing PEP Auto Retail!`;
    
    return await this.sendNotification(validation.formatted, title, message, {
      type: 'order_status_update',
      orderId: order._id.toString(),
      orderNumber: order.orderNumber,
      status: order.orderStatus
    });
  }

  /**
   * Get all sent messages (for testing/debugging)
   */
  getSentMessages() {
    return this.sentMessages;
  }

  /**
   * Clear message history
   */
  clearHistory() {
    this.sentMessages = [];
    console.log('📱 Mock WhatsApp message history cleared');
  }
}

module.exports = new MockWhatsAppService();
