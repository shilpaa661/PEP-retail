/**
 * Application Configuration Module
 * Centralizes all app configuration and settings
 */

require('dotenv').config();

module.exports = {
  // Server Configuration
  server: {
    port: process.env.PORT || 5000,
    nodeEnv: process.env.NODE_ENV || 'development',
    isDevelopment: process.env.NODE_ENV !== 'production',
    isTest: process.env.NODE_ENV === 'test'
  },

  // Database Configuration
  database: {
    uri: process.env.MONGODB_URI || 'mongodb://localhost:27017/pep-retail',
    options: {
      useNewUrlParser: true,
      useUnifiedTopology: true
    }
  },

  // Authentication Configuration
  auth: {
    jwtSecret: process.env.JWT_SECRET || 'pep-retail-jwt-secret-key-2025',
    jwtExpiresIn: '7d',
    bcryptSaltRounds: 10
  },

  // Payment Configuration
  payment: {
    stripeSecretKey: process.env.STRIPE_SECRET_KEY,
    stripePublishableKey: process.env.STRIPE_PUBLISHABLE_KEY,
    supportedMethods: ['credit_card', 'debit_card', 'paypal', 'cash_on_delivery']
  },

  // Azure Configuration
  azure: {
    appInsightsConnectionString: process.env.APPINSIGHTS_CONNECTION_STRING,
    notificationHubConnectionString: process.env.AZURE_NOTIFICATION_HUB_CONNECTION_STRING,
    notificationHubName: process.env.AZURE_NOTIFICATION_HUB_NAME
  },

  // Business Rules
  business: {
    taxRate: 0.10, // 10%
    freeShippingThreshold: 100,
    shippingCost: 10,
    stockThreshold: parseInt(process.env.STOCK_THRESHOLD) || 10,
    adminPhoneNumbers: process.env.ADMIN_PHONE_NUMBERS?.split(',') || []
  },

  // Admin Configuration
  admin: {
    email: process.env.ADMIN_EMAIL || 'admin@pepretail.com',
    password: process.env.ADMIN_PASSWORD || 'Admin@123'
  },

  // Feature Flags
  features: {
    enableNotifications: !!process.env.AZURE_NOTIFICATION_HUB_CONNECTION_STRING,
    enableAppInsights: !!process.env.APPINSIGHTS_CONNECTION_STRING,
    enableStripe: !!process.env.STRIPE_SECRET_KEY
  }
};
