const { NotificationHubsClient } = require('@azure/notification-hubs');
const logger = require('../utils/logger');

class NotificationService {
  constructor() {
    this.client = null;
    this.adminPhones = process.env.ADMIN_PHONE_NUMBERS ? process.env.ADMIN_PHONE_NUMBERS.split(',') : [];
    this.defaultCountryCode = process.env.DEFAULT_COUNTRY_CODE || '+91'; // Default to India
    
    // Initialize Azure Notification Hub client if credentials are provided
    if (process.env.AZURE_NOTIFICATION_HUB_CONNECTION_STRING && process.env.AZURE_NOTIFICATION_HUB_NAME) {
      try {
        this.client = new NotificationHubsClient(
          process.env.AZURE_NOTIFICATION_HUB_CONNECTION_STRING,
          process.env.AZURE_NOTIFICATION_HUB_NAME
        );
        console.log('Azure Notification Hub service initialized');
      } catch (error) {
        console.error('Failed to initialize Azure Notification Hub:', error.message);
      }
    } else {
      console.log('Notification service disabled - Azure Notification Hub not configured');
    }
  }

  /**
   * Validate and format phone number to E.164 format
   * @param {string} phoneNumber - Phone number to validate
   * @returns {Object} - { valid: boolean, formatted: string, error: string }
   */
  validatePhoneNumber(phoneNumber) {
    if (!phoneNumber) {
      return { valid: false, formatted: null, error: 'Phone number is required' };
    }

    // Remove all spaces, dashes, and parentheses
    let cleaned = phoneNumber.replace(/[\s\-\(\)]/g, '');

    // Check if it already has a country code
    if (!cleaned.startsWith('+')) {
      // If it starts with 0, remove it (common in many countries)
      if (cleaned.startsWith('0')) {
        cleaned = cleaned.substring(1);
      }
      // Add default country code
      cleaned = this.defaultCountryCode + cleaned;
    }

    // E.164 format validation: + followed by 1-15 digits
    const e164Regex = /^\+[1-9]\d{1,14}$/;
    if (!e164Regex.test(cleaned)) {
      return { 
        valid: false, 
        formatted: null, 
        error: `Invalid phone number format. Expected format: ${this.defaultCountryCode}XXXXXXXXXX (10 digits)` 
      };
    }

    // Additional validation for Indian numbers (if using +91)
    if (cleaned.startsWith('+91')) {
      const indianNumber = cleaned.substring(3);
      if (indianNumber.length !== 10) {
        return { 
          valid: false, 
          formatted: null, 
          error: 'Indian mobile numbers must be 10 digits after +91' 
        };
      }
      // Indian mobile numbers start with 6, 7, 8, or 9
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
   * Send notification message
   * @param {string} to - Recipient identifier (phone number, user ID, or device token)
   * @param {string} title - Notification title
   * @param {string} message - Notification message content
   * @param {Object} data - Additional data payload
   */
  async sendNotification(to, title, message, data = {}) {
    if (!this.client) {
      console.log('[Notification] Service not configured. Message:', title, message);
      return { success: false, message: 'Notification service not configured' };
    }

    try {
      // Create template notification payload for Azure Notification Hub
      const templatePayload = {
        message: message,
        title: title,
        recipient: to,
        type: data.type || 'general',
        timestamp: new Date().toISOString(),
        ...data
      };

      // Send as template notification (works without specific platform registration)
      const result = await this.client.sendNotification({
        body: JSON.stringify(templatePayload),
        contentType: 'application/json;charset=utf-8'
      });

      logger.event('NotificationSent', {
        to,
        title,
        trackingId: result.trackingId || 'N/A',
        state: result.state || 'sent'
      });

      console.log(`✅ [Notification Hub] Message sent successfully`);
      console.log(`   To: ${to}`);
      console.log(`   Title: ${title}`);
      console.log(`   Tracking ID: ${result.trackingId || 'N/A'}`);
      
      return { success: true, trackingId: result.trackingId, state: result.state };
    } catch (error) {
      logger.error('Notification failed', error, { to, title });
      console.error('❌ [Notification Hub] Error:', error.message);
      return { success: false, error: error.message };
    }
  }

  /**
   * Send broadcast notification to all registered devices
   * @param {string} title - Notification title
   * @param {string} message - Notification message
   * @param {Object} data - Additional data
   */
  async sendBroadcast(title, message, data = {}) {
    if (!this.client) {
      console.log('[Notification] Service not configured. Broadcast:', title);
      return { success: false, message: 'Notification service not configured' };
    }

    try {
      const templatePayload = {
        message: message,
        title: title,
        type: data.type || 'broadcast',
        timestamp: new Date().toISOString(),
        ...data
      };

      // Send template notification (broadcast to all devices)
      const result = await this.client.sendNotification({
        body: JSON.stringify(templatePayload),
        contentType: 'application/json;charset=utf-8'
      });

      logger.event('BroadcastSent', {
        title,
        trackingId: result.trackingId || 'N/A'
      });

      console.log(`✅ [Notification Hub] Broadcast sent successfully`);
      console.log(`   Title: ${title}`);
      console.log(`   Tracking ID: ${result.trackingId || 'N/A'}`);
      
      return { success: true, trackingId: result.trackingId };
    } catch (error) {
      logger.error('Broadcast notification failed', error);
      console.error('❌ [Notification Hub] Broadcast error:', error.message);
      return { success: false, error: error.message };
    }
  }


  /**
   * Send low stock alert to admin
   * @param {Object} product - Product object with low stock
   */
  async sendLowStockAlert(product) {
    const title = '🚨 Low Stock Alert - WhatsApp';
    const message = `Product: ${product.name}\nSKU: ${product.sku}\nCurrent Stock: ${product.stock}\nThreshold: ${process.env.STOCK_THRESHOLD || 10}\n⚠️ Please reorder inventory!`;
    const data = {
      type: 'low_stock',
      productId: product._id.toString(),
      productName: product.name,
      sku: product.sku,
      currentStock: product.stock,
      threshold: process.env.STOCK_THRESHOLD || 10,
      platform: 'whatsapp'
    };

    // Send to all admin phone numbers
    const results = [];
    for (const adminPhone of this.adminPhones) {
      const validation = this.validatePhoneNumber(adminPhone);
      if (validation.valid) {
        const result = await this.sendNotification(validation.formatted, title, message, data);
        results.push(result);
      } else {
        console.error(`[Notification] Invalid admin phone number: ${adminPhone} - ${validation.error}`);
        results.push({ success: false, error: validation.error, phone: adminPhone });
      }
    }

    // Also send as broadcast to all admin devices
    await this.sendBroadcast(title, message, data);

    return results.length > 0 ? results[0] : { success: false };
  }

  /**
   * Send out of stock alert to admin
   * @param {Object} product - Product object that is out of stock
   */
  async sendOutOfStockAlert(product) {
    const title = '❌ OUT OF STOCK - WhatsApp Alert';
    const message = `Product: ${product.name}\nSKU: ${product.sku}\nStock: 0\n🛑 Item unavailable for purchase!`;
    const data = {
      type: 'out_of_stock',
      productId: product._id.toString(),
      productName: product.name,
      sku: product.sku,
      currentStock: 0,
      platform: 'whatsapp'
    };

    // Send to all admin phone numbers
    const results = [];
    for (const adminPhone of this.adminPhones) {
      const validation = this.validatePhoneNumber(adminPhone);
      if (validation.valid) {
        const result = await this.sendNotification(validation.formatted, title, message, data);
        results.push(result);
      } else {
        console.error(`[Notification] Invalid admin phone number: ${adminPhone} - ${validation.error}`);
        results.push({ success: false, error: validation.error, phone: adminPhone });
      }
    }

    // Also send as broadcast to all admin devices
    await this.sendBroadcast(title, message, data);

    return results.length > 0 ? results[0] : { success: false };
  }

  /**
   * Send bulk low stock summary to admin
   * @param {Array} products - Array of low stock products
   */
  async sendLowStockSummary(products) {
    if (!products || products.length === 0) return;

    const title = '📊 WhatsApp Daily Stock Summary';
    let message = `${products.length} product(s) below threshold:\n\n`;
    products.forEach((product, index) => {
      message += `${index + 1}. ${product.name}\n   Stock: ${product.stock}\n   SKU: ${product.sku}\n\n`;
    });
    message += 'Please review inventory levels.';
    
    const data = {
      type: 'low_stock_summary',
      productCount: products.length,
      platform: 'whatsapp',
      products: products.map(p => ({
        id: p._id.toString(),
        name: p.name,
        sku: p.sku,
        stock: p.stock
      }))
    };

    // Send to all admin phone numbers
    const results = [];
    for (const adminPhone of this.adminPhones) {
      const validation = this.validatePhoneNumber(adminPhone);
      if (validation.valid) {
        const result = await this.sendNotification(validation.formatted, title, message, data);
        results.push(result);
      } else {
        console.error(`[Notification] Invalid admin phone number: ${adminPhone} - ${validation.error}`);
        results.push({ success: false, error: validation.error, phone: adminPhone });
      }
    }

    // Also send as broadcast
    await this.sendBroadcast(title, message, data);

    return results.length > 0 ? results[0] : { success: false };
  }

  /**
   * Send custom message to specific number
   * @param {string} phoneNumber - Phone number with country code (format: +1234567890)
   * @param {string} message - Message content
   */
  async sendCustomMessage(phoneNumber, message) {
    // Validate phone number
    const validation = this.validatePhoneNumber(phoneNumber);
    if (!validation.valid) {
      console.error('[Notification] Invalid phone number:', validation.error);
      return { success: false, error: validation.error };
    }

    const title = 'PEP Auto Retail - WhatsApp';
    return await this.sendNotification(validation.formatted, title, message, { type: 'custom', platform: 'whatsapp' });
  }

  /**
   * Send order confirmation to customer
   * @param {string} phoneNumber - Customer phone number
   * @param {Object} order - Order object
   */
  async sendOrderConfirmation(phoneNumber, order) {
    if (!phoneNumber) return { success: false, message: 'No phone number provided' };

    // Validate phone number
    const validation = this.validatePhoneNumber(phoneNumber);
    if (!validation.valid) {
      console.error('[Notification] Invalid phone number for order confirmation:', validation.error);
      return { success: false, error: validation.error };
    }

    const title = '✅ Order Confirmed - WhatsApp';
    const message = `Order Number: ${order.orderNumber}\nTotal: Rupees ${order.total.toLocaleString('en-IN')}\nItems: ${order.items.length}\nStatus: ${order.orderStatus}\n\nThank you for shopping with PEP Auto Retail!`;
    const data = {
      type: 'order_confirmation',
      orderId: order._id.toString(),
      orderNumber: order.orderNumber,
      total: order.total,
      itemCount: order.items.length,
      status: order.orderStatus,
      platform: 'whatsapp'
    };

    return await this.sendNotification(validation.formatted, title, message, data);
  }

  /**
   * Send order status update to customer
   * @param {string} phoneNumber - Customer phone number
   * @param {Object} order - Order object with updated status
   */
  async sendOrderStatusUpdate(phoneNumber, order) {
    if (!phoneNumber) return { success: false, message: 'No phone number provided' };

    // Validate phone number
    const validation = this.validatePhoneNumber(phoneNumber);
    if (!validation.valid) {
      console.error('[Notification] Invalid phone number for order status update:', validation.error);
      return { success: false, error: validation.error };
    }

    let statusEmoji = '📦';
    if (order.orderStatus === 'shipped') statusEmoji = '🚚';
    if (order.orderStatus === 'delivered') statusEmoji = '✅';
    if (order.orderStatus === 'cancelled') statusEmoji = '❌';

    const title = `${statusEmoji} Order Update - WhatsApp`;
    const message = `Order Number: ${order.orderNumber}\nStatus: ${order.orderStatus.toUpperCase()}\n${order.trackingNumber ? `Tracking: ${order.trackingNumber}\n` : ''}\nThank you for choosing PEP Auto Retail!`;
    const data = {
      type: 'order_status_update',
      orderId: order._id.toString(),
      orderNumber: order.orderNumber,
      status: order.orderStatus,
      trackingNumber: order.trackingNumber || null,
      platform: 'whatsapp'
    };

    return await this.sendNotification(validation.formatted, title, message, data);
  }
}

module.exports = new NotificationService();
