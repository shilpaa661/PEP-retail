const express = require('express');
const router = express.Router();
const whatsappService = require('../services/whatsappService');

// Send single notification
router.post('/send', async (req, res) => {
  try {
    const { phone, message, templateName, templateParams } = req.body;

    if (!phone || (!message && !templateName)) {
      return res.status(400).json({
        success: false,
        error: 'Phone number and either message or templateName is required'
      });
    }

    const result = await whatsappService.sendNotification({
      phone,
      message,
      templateName,
      templateParams
    });

    res.json({
      success: true,
      data: result,
      message: 'Notification sent successfully'
    });
  } catch (error) {
    console.error('Send notification error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Send bulk notifications
router.post('/send-bulk', async (req, res) => {
  try {
    const { notifications } = req.body;

    if (!Array.isArray(notifications) || notifications.length === 0) {
      return res.status(400).json({
        success: false,
        error: 'Notifications array is required'
      });
    }

    const results = await whatsappService.sendBulkNotifications(notifications);

    res.json({
      success: true,
      data: results,
      message: `Processed ${results.length} notifications`
    });
  } catch (error) {
    console.error('Send bulk notifications error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Send order notification
router.post('/order-update', async (req, res) => {
  try {
    const { phone, orderNumber, status, trackingNumber } = req.body;

    if (!phone || !orderNumber || !status) {
      return res.status(400).json({
        success: false,
        error: 'Phone, order number, and status are required'
      });
    }

    const result = await whatsappService.sendOrderUpdate({
      phone,
      orderNumber,
      status,
      trackingNumber
    });

    res.json({
      success: true,
      data: result,
      message: 'Order notification sent successfully'
    });
  } catch (error) {
    console.error('Send order notification error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Send low stock alert
router.post('/low-stock', async (req, res) => {
  try {
    const { phone, products } = req.body;

    if (!phone || !Array.isArray(products)) {
      return res.status(400).json({
        success: false,
        error: 'Phone and products array are required'
      });
    }

    const result = await whatsappService.sendLowStockAlert({
      phone,
      products
    });

    res.json({
      success: true,
      data: result,
      message: 'Low stock alert sent successfully'
    });
  } catch (error) {
    console.error('Send low stock alert error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Get notification status
router.get('/status/:messageId', async (req, res) => {
  try {
    const { messageId } = req.params;

    const status = await whatsappService.getMessageStatus(messageId);

    res.json({
      success: true,
      data: status
    });
  } catch (error) {
    console.error('Get status error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

module.exports = router;
