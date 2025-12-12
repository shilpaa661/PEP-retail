const logger = require('../utils/logger');
const NotificationLog = require('../models/NotificationLog');

/**
 * Twilio WhatsApp Service for Real Message Delivery
 * Sends actual WhatsApp messages via Twilio API
 */
class TwilioWhatsAppService {
  constructor() {
    this.client = null;
    this.fromNumber = process.env.TWILIO_WHATSAPP_NUMBER || 'whatsapp:+14155238886';
    this.defaultCountryCode = process.env.DEFAULT_COUNTRY_CODE || '+91';
    
    // Initialize Twilio client if credentials are provided
    if (process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN) {
      try {
        const twilio = require('twilio');
        this.client = twilio(
          process.env.TWILIO_ACCOUNT_SID,
          process.env.TWILIO_AUTH_TOKEN
        );
        console.log('✅ Twilio WhatsApp Service initialized');
        console.log(`📱 Using WhatsApp number: ${this.fromNumber}`);
      } catch (error) {
        console.error('❌ Failed to initialize Twilio:', error.message);
        console.log('💡 Install Twilio: npm install twilio');
      }
    } else {
      console.log('⚠️ Twilio credentials not configured');
      console.log('   Set TWILIO_ACCOUNT_SID and TWILIO_AUTH_TOKEN in .env');
    }
  }

  /**
   * Validate and format phone number to WhatsApp format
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

    // WhatsApp format: whatsapp:+[country code][number]
    const whatsappFormat = cleaned.startsWith('whatsapp:') ? cleaned : `whatsapp:${cleaned}`;

    // E.164 validation
    const phonePattern = /^\+[1-9]\d{1,14}$/;
    const cleanedPhone = cleaned.replace('whatsapp:', '');
    
    if (!phonePattern.test(cleanedPhone)) {
      return { 
        valid: false, 
        formatted: null, 
        error: `Invalid phone number format. Expected: ${this.defaultCountryCode}XXXXXXXXXX` 
      };
    }

    return { valid: true, formatted: whatsappFormat, error: null };
  }

  /**
   * Send WhatsApp message via Twilio
   */
  async sendNotification(to, title, message, data = {}) {
    if (!this.client) {
      console.error('❌ Twilio client not initialized');
      return { 
        success: false, 
        error: 'Twilio WhatsApp service not configured. Check TWILIO_ACCOUNT_SID and TWILIO_AUTH_TOKEN in .env'
      };
    }

    const validation = this.validatePhoneNumber(to);
    if (!validation.valid) {
      console.error('❌ Invalid phone number:', validation.error);
      return { success: false, error: validation.error };
    }

    try {
      const fullMessage = `*${title}*\n\n${message}`;
      
      console.log('\n' + '='.repeat(80));
      console.log('📱 SENDING TWILIO WHATSAPP MESSAGE');
      console.log('='.repeat(80));
      console.log(`📞 To: ${validation.formatted}`);
      console.log(`📋 From: ${this.fromNumber}`);
      console.log(`💬 Message: ${fullMessage.substring(0, 100)}...`);
      
      const result = await this.client.messages.create({
        from: this.fromNumber,
        to: validation.formatted,
        body: fullMessage
      });

      console.log(`✅ Message sent successfully!`);
      console.log(`🔖 Message SID: ${result.sid}`);
      console.log(`📊 Status: ${result.status}`);
      console.log('='.repeat(80) + '\n');

      // Log to database
      await NotificationLog.create({
        type: data.type || 'general',
        recipient: to,
        title: title,
        message: message,
        status: 'sent',
        platform: 'whatsapp',
        trackingId: result.sid,
        mode: 'production',
        metadata: {
          ...data,
          twilioStatus: result.status,
          twilioSid: result.sid
        }
      });

      logger.event('TwilioWhatsAppSent', {
        to,
        title,
        messageSid: result.sid,
        status: result.status
      });

      return {
        success: true,
        trackingId: result.sid,
        status: result.status,
        message: 'WhatsApp message sent via Twilio'
      };
    } catch (error) {
      console.error('❌ Twilio WhatsApp error:', error.message);
      
      // Log failed attempt
      await NotificationLog.create({
        type: data.type || 'general',
        recipient: to,
        title: title,
        message: message,
        status: 'failed',
        platform: 'whatsapp',
        errorMessage: error.message,
        mode: 'production',
        metadata: data
      });

      logger.error('TwilioWhatsAppFailed', error, { to, title });

      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * Send broadcast (to admin)
   */
  async sendBroadcast(title, message, data = {}) {
    const adminPhone = process.env.ADMIN_PHONE_NUMBERS || '+919876543210';
    return this.sendNotification(adminPhone, title, message, data);
  }

  /**
   * Send low stock alert
   */
  async sendLowStockAlert(product) {
    const title = '🚨 Low Stock Alert';
    const message = 
      `Product: ${product.name}\n` +
      `SKU: ${product.sku}\n` +
      `Current Stock: ${product.stock}\n` +
      `Threshold: ${process.env.STOCK_THRESHOLD || 10}\n\n` +
      `⚠️ Please reorder inventory!`;
    
    const adminPhone = process.env.ADMIN_PHONE_NUMBERS || '+919876543210';
    return this.sendNotification(adminPhone, title, message, {
      type: 'low_stock',
      productId: product._id.toString()
    });
  }

  /**
   * Send out of stock alert
   */
  async sendOutOfStockAlert(product) {
    const title = '❌ OUT OF STOCK Alert';
    const message = 
      `Product: ${product.name}\n` +
      `SKU: ${product.sku}\n` +
      `Stock: 0\n\n` +
      `🛑 Item unavailable for purchase!`;
    
    const adminPhone = process.env.ADMIN_PHONE_NUMBERS || '+919876543210';
    return this.sendNotification(adminPhone, title, message, {
      type: 'out_of_stock',
      productId: product._id.toString()
    });
  }

  /**
   * Send low stock summary
   */
  async sendLowStockSummary(products) {
    if (!products || products.length === 0) return;

    const title = '📊 Daily Stock Summary';
    let message = `${products.length} product(s) below threshold:\n\n`;
    
    products.forEach((product, index) => {
      message += `${index + 1}. ${product.name}\n`;
      message += `   Stock: ${product.stock}\n`;
      message += `   SKU: ${product.sku}\n\n`;
    });
    
    const adminPhone = process.env.ADMIN_PHONE_NUMBERS || '+919876543210';
    return this.sendNotification(adminPhone, title, message, {
      type: 'low_stock_summary',
      productCount: products.length
    });
  }

  /**
   * Send order confirmation
   */
  async sendOrderConfirmation(phoneNumber, order) {
    const title = '📦 Order Confirmation';
    const message = 
      `Order #: ${order.orderNumber}\n` +
      `Total: ₹${order.total.toLocaleString('en-IN')}\n` +
      `Items: ${order.items.length}\n` +
      `Status: ${order.orderStatus}\n\n` +
      `Thank you for your order!`;
    
    return this.sendNotification(phoneNumber, title, message, {
      type: 'order_confirmation',
      orderId: order._id.toString()
    });
  }

  /**
   * Send order status update
   */
  async sendOrderStatusUpdate(phoneNumber, order) {
    const title = '📦 Order Status Update';
    const message = 
      `Order #: ${order.orderNumber}\n` +
      `Status: ${order.orderStatus.toUpperCase()}\n` +
      `Updated: ${new Date().toLocaleString()}\n\n` +
      `Track your order for updates.`;
    
    return this.sendNotification(phoneNumber, title, message, {
      type: 'order_status_update',
      orderId: order._id.toString()
    });
  }

  /**
   * Send custom message
   */
  async sendCustomMessage(phoneNumber, message) {
    const title = 'PEP Retail - WhatsApp';
    return this.sendNotification(phoneNumber, title, message, {
      type: 'custom'
    });
  }
}

module.exports = new TwilioWhatsAppService();
