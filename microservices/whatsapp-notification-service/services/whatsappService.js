const axios = require('axios');

class WhatsAppService {
  constructor() {
    this.connectionString = process.env.AZURE_COMMUNICATION_CONNECTION_STRING;
    this.channelId = process.env.AZURE_WHATSAPP_CHANNEL_ID;
    this.senderPhone = process.env.WHATSAPP_SENDER_PHONE;
    
    // Parse Azure Communication Services endpoint from connection string
    if (this.connectionString) {
      const match = this.connectionString.match(/endpoint=([^;]+)/i);
      this.endpoint = match ? match[1] : null;
    }
  }

  /**
   * Send a WhatsApp notification
   */
  async sendNotification({ phone, message, templateName, templateParams }) {
    try {
      if (!this.isConfigured()) {
        throw new Error('Azure Communication Services not configured');
      }

      // Format phone number (ensure it has country code)
      const formattedPhone = this.formatPhoneNumber(phone);

      let messageContent;
      
      if (templateName) {
        // Use WhatsApp template message
        messageContent = {
          type: 'template',
          template: {
            name: templateName,
            language: { code: 'en' },
            components: templateParams ? [
              {
                type: 'body',
                parameters: templateParams.map(p => ({ type: 'text', text: p }))
              }
            ] : []
          }
        };
      } else {
        // Use plain text message
        messageContent = {
          type: 'text',
          text: message
        };
      }

      // Azure Communication Services API call
      const response = await this.sendAzureMessage(formattedPhone, messageContent);

      console.log(`WhatsApp message sent to ${formattedPhone}:`, response.data?.id || 'success');

      return {
        messageId: response.data?.id || Date.now().toString(),
        status: 'sent',
        recipient: formattedPhone,
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      console.error('WhatsApp send error:', error.response?.data || error.message);
      
      // Return mock success if Azure is not configured (for development)
      if (!this.isConfigured()) {
        console.log('⚠️ Mock WhatsApp notification (Azure not configured):', { phone, message });
        return {
          messageId: `mock-${Date.now()}`,
          status: 'mock-sent',
          recipient: phone,
          timestamp: new Date().toISOString(),
          note: 'Azure Communication Services not configured - this is a mock response'
        };
      }
      
      throw error;
    }
  }

  /**
   * Send bulk notifications
   */
  async sendBulkNotifications(notifications) {
    const results = [];
    
    for (const notification of notifications) {
      try {
        const result = await this.sendNotification(notification);
        results.push({ ...result, success: true });
      } catch (error) {
        results.push({
          success: false,
          error: error.message,
          recipient: notification.phone
        });
      }
      
      // Small delay to avoid rate limiting
      await this.delay(100);
    }
    
    return results;
  }

  /**
   * Send order update notification
   */
  async sendOrderUpdate({ phone, orderNumber, status, trackingNumber }) {
    const statusMessages = {
      pending: '⏳ Your order has been received and is being processed.',
      processing: '📦 Your order is being prepared for shipment.',
      shipped: '🚚 Great news! Your order has been shipped.',
      delivered: '✅ Your order has been delivered. Thank you for shopping with us!',
      cancelled: '❌ Your order has been cancelled.'
    };

    let message = `Order Update - ${orderNumber}\n\n`;
    message += statusMessages[status.toLowerCase()] || `Status: ${status}`;
    
    if (trackingNumber) {
      message += `\n\nTracking Number: ${trackingNumber}`;
    }
    
    message += '\n\nThank you for choosing PEP Retail!';

    return this.sendNotification({ phone, message });
  }

  /**
   * Send low stock alert
   */
  async sendLowStockAlert({ phone, products }) {
    let message = '⚠️ Low Stock Alert\n\n';
    message += 'The following products are running low:\n\n';
    
    products.forEach((product, index) => {
      message += `${index + 1}. ${product.name}\n`;
      message += `   Stock: ${product.stock} units\n`;
      message += `   SKU: ${product.sku}\n\n`;
    });
    
    message += 'Please restock soon to avoid shortages.';

    return this.sendNotification({ phone, message });
  }

  /**
   * Get message status (mock implementation)
   */
  async getMessageStatus(messageId) {
    // In production, query Azure Communication Services for actual status
    return {
      messageId,
      status: 'delivered',
      timestamp: new Date().toISOString()
    };
  }

  /**
   * Send message via Azure Communication Services
   */
  async sendAzureMessage(recipientPhone, content) {
    if (!this.endpoint) {
      throw new Error('Azure endpoint not configured');
    }

    // Azure Communication Services Messages API
    const url = `${this.endpoint}/messages/channels/${this.channelId}/messages`;
    
    const payload = {
      channelRegistrationId: this.channelId,
      to: [recipientPhone],
      kind: 'whatsApp',
      content
    };

    // Extract access key from connection string
    const accessKeyMatch = this.connectionString.match(/accesskey=([^;]+)/i);
    const accessKey = accessKeyMatch ? accessKeyMatch[1] : '';

    return axios.post(url, payload, {
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${accessKey}`,
        'api-version': '2024-02-01'
      }
    });
  }

  /**
   * Format phone number to E.164 format
   */
  formatPhoneNumber(phone) {
    // Remove all non-digit characters
    let cleaned = phone.replace(/\D/g, '');
    
    // Add + if not present
    if (!phone.startsWith('+')) {
      // Assume US number if no country code (adjust based on your region)
      if (cleaned.length === 10) {
        cleaned = '1' + cleaned;
      }
      cleaned = '+' + cleaned;
    } else {
      cleaned = '+' + cleaned;
    }
    
    return cleaned;
  }

  /**
   * Check if service is configured
   */
  isConfigured() {
    return !!(this.connectionString && this.channelId);
  }

  /**
   * Utility delay function
   */
  delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

module.exports = new WhatsAppService();
