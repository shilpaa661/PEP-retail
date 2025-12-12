const mongoose = require('mongoose');

const notificationLogSchema = new mongoose.Schema({
  type: {
    type: String,
    required: true,
    default: 'general'
  },
  recipient: {
    type: String,
    required: true
  },
  title: {
    type: String,
    required: true
  },
  message: {
    type: String,
    required: true
  },
  data: {
    type: mongoose.Schema.Types.Mixed,
    default: {}
  },
  status: {
    type: String,
    enum: ['pending', 'sent', 'delivered', 'failed', 'mock'],
    default: 'pending'
  },
  platform: {
    type: String,
    enum: ['whatsapp', 'email', 'sms', 'push', 'azure-notification-hub', 'mock'],
    default: 'mock'
  },
  trackingId: {
    type: String
  },
  errorMessage: {
    type: String
  },
  sentAt: {
    type: Date,
    default: Date.now
  },
  deliveredAt: {
    type: Date
  },
  mode: {
    type: String,
    enum: ['production', 'mock'],
    default: 'mock'
  },
  metadata: {
    orderId: String,
    orderNumber: String,
    customerId: String,
    productId: String,
    source: String,
    azureTracking: Boolean,
    hubName: String
  }
}, {
  timestamps: true
});

// Index for faster queries
notificationLogSchema.index({ recipient: 1, createdAt: -1 });
notificationLogSchema.index({ type: 1, status: 1 });
notificationLogSchema.index({ 'metadata.orderId': 1 });
notificationLogSchema.index({ trackingId: 1 });

module.exports = mongoose.model('NotificationLog', notificationLogSchema);
