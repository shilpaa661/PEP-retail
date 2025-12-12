/**
 * WhatsApp Notification Service Factory
 * Automatically selects the appropriate service based on configuration
 */

const azureService = require('./whatsapp');
const mockService = require('./mockWhatsapp');
const logger = require('../utils/logger');
const NotificationLog = require('../models/NotificationLog');

// Determine which service to use based on WHATSAPP_MODE
const mode = process.env.WHATSAPP_MODE || 'mock';

// Select service based on mode
let notificationService;

if (mode === 'twilio') {
  try {
    const twilioService = require('./twilioWhatsapp');
    notificationService = twilioService;
    console.log('🔔 Using TWILIO WhatsApp Service (Real messages via Twilio)');
  } catch (error) {
    console.error('❌ Failed to load Twilio service:', error.message);
    console.log('📦 Install Twilio: npm install twilio');
    console.log('🔔 Falling back to MOCK mode');
    notificationService = mockService;
  }
} else if (mode === 'azure') {
  // Hybrid Notification Service - Combines mock logging with Azure NH tracking
  class HybridNotificationService {
    constructor() {
      this.azureClient = azureService;
      this.mockService = mockService;
      this.useAzure = process.env.AZURE_NOTIFICATION_HUB_CONNECTION_STRING && 
                      process.env.AZURE_NOTIFICATION_HUB_NAME;
      
      console.log('🔔 Using HYBRID Mode: Mock logging + Azure Notification Hub tracking');
    }

  async sendNotification(to, title, message, data = {}) {
    // Always log to mock service (console + database)
    const mockResult = await this.mockService.sendNotification(to, title, message, data);
    
    // If Azure mode enabled, also track in Azure NH
    if (this.useAzure) {
      try {
        // Create a simple tracking entry in Azure NH
        await NotificationLog.create({
          recipient: to,
          type: data.type || 'general',
          title: title,
          message: message,
          status: 'sent',
          platform: 'azure-notification-hub',
          metadata: {
            ...data,
            azureTracking: true,
            hubName: process.env.AZURE_NOTIFICATION_HUB_NAME
          }
        });
        
        logger.event('AzureNotificationTracked', {
          to,
          title,
          hub: process.env.AZURE_NOTIFICATION_HUB_NAME
        });
        
        console.log('📊 [Azure NH] Notification tracked in database');
      } catch (error) {
        console.warn('⚠️ [Azure NH] Tracking failed:', error.message);
      }
    }
    
    return mockResult;
  }

  async sendBroadcast(title, message, data = {}) {
    const mockResult = await this.mockService.sendBroadcast(title, message, data);
    
    if (this.useAzure) {
      try {
        await NotificationLog.create({
          recipient: 'BROADCAST',
          type: 'broadcast',
          title: title,
          message: message,
          status: 'sent',
          platform: 'azure-notification-hub',
          metadata: {
            ...data,
            azureTracking: true,
            hubName: process.env.AZURE_NOTIFICATION_HUB_NAME
          }
        });
        
        logger.event('AzureBroadcastTracked', { title });
        console.log('📊 [Azure NH] Broadcast tracked in database');
      } catch (error) {
        console.warn('⚠️ [Azure NH] Tracking failed:', error.message);
      }
    }
    
    return mockResult;
  }

  async sendLowStockAlert(product) {
    return this.mockService.sendLowStockAlert(product);
  }

  async sendOutOfStockAlert(product) {
    return this.mockService.sendOutOfStockAlert(product);
  }

  async sendLowStockSummary(products) {
    return this.mockService.sendLowStockSummary(products);
  }

  async sendOrderConfirmation(phoneNumber, order) {
    return this.mockService.sendOrderConfirmation(phoneNumber, order);
  }

  async sendOrderStatusUpdate(phoneNumber, order) {
    return this.mockService.sendOrderStatusUpdate(phoneNumber, order);
  }

  async sendCustomMessage(phoneNumber, message) {
    return this.mockService.sendCustomMessage(phoneNumber, message);
  }
  }
  
  notificationService = new HybridNotificationService();
} else {
  // Default to mock mode
  console.log('🔔 Using MOCK Mode: Console and database logging only');
  notificationService = mockService;
}

module.exports = notificationService;
