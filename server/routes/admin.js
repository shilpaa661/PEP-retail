const express = require('express');
const router = express.Router();
const Customer = require('../models/Customer');
const Order = require('../models/Order');
const Product = require('../models/Product');
const NotificationLog = require('../models/NotificationLog');
const { authMiddleware, adminMiddleware } = require('../middleware/auth');
const notificationService = require('../services/notificationService'); // Auto-selects Azure or Mock
const logger = require('../utils/logger');
const logAnalytics = require('../services/logAnalytics');

// Admin Dashboard Stats
router.get('/stats', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const totalCustomers = await Customer.countDocuments({ role: 'customer' });
    const totalOrders = await Order.countDocuments();
    const totalProducts = await Product.countDocuments();
    const activeProducts = await Product.countDocuments({ isActive: true });
    
    const pendingOrders = await Order.countDocuments({ orderStatus: 'pending' });
    const processingOrders = await Order.countDocuments({ orderStatus: 'processing' });
    const shippedOrders = await Order.countDocuments({ orderStatus: 'shipped' });
    const deliveredOrders = await Order.countDocuments({ orderStatus: 'delivered' });

    // Calculate revenue
    const revenueData = await Order.aggregate([
      { $match: { paymentStatus: 'paid' } },
      { $group: { _id: null, totalRevenue: { $sum: '$total' } } }
    ]);
    const totalRevenue = revenueData.length > 0 ? revenueData[0].totalRevenue : 0;

    // Low stock products
    const lowStockProducts = await Product.find({ stock: { $lt: 10 }, isActive: true })
      .select('name sku stock')
      .limit(10);

    // Recent orders
    const recentOrders = await Order.find()
      .populate('customer', 'firstName lastName email')
      .sort({ createdAt: -1 })
      .limit(5);

    res.json({
      stats: {
        customers: totalCustomers,
        orders: totalOrders,
        products: totalProducts,
        activeProducts,
        revenue: totalRevenue.toFixed(2)
      },
      ordersByStatus: {
        pending: pendingOrders,
        processing: processingOrders,
        shipped: shippedOrders,
        delivered: deliveredOrders
      },
      lowStockProducts,
      recentOrders
    });
  } catch (error) {
    console.error('Admin stats error:', error);
    res.status(500).json({ error: 'Error fetching admin stats' });
  }
});

// Get all customers (Admin only)
router.get('/customers', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const skip = (page - 1) * limit;

    const customers = await Customer.find({ role: 'customer' })
      .select('-password')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Customer.countDocuments({ role: 'customer' });

    res.json({
      customers,
      pagination: {
        total,
        page: parseInt(page),
        pages: Math.ceil(total / limit),
        limit: parseInt(limit)
      }
    });
  } catch (error) {
    console.error('Get customers error:', error);
    res.status(500).json({ error: 'Error fetching customers' });
  }
});

// Update customer phone number (Admin only)
router.put('/customers/:customerId/phone', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const { phone } = req.body;
    const { customerId } = req.params;

    // Validate and format phone number if provided
    let formattedPhone = '';
    if (phone) {
      const phoneValidation = notificationService.validatePhoneNumber(phone);
      if (!phoneValidation.valid) {
        return res.status(400).json({ error: phoneValidation.error });
      }
      formattedPhone = phoneValidation.formatted;
    }

    const customer = await Customer.findByIdAndUpdate(
      customerId,
      { phone: formattedPhone },
      { new: true, runValidators: true }
    ).select('-password');

    if (!customer) {
      return res.status(404).json({ error: 'Customer not found' });
    }

    logger.info(`Admin ${req.user.email} updated phone for customer ${customer.email}`);
    res.json({ message: 'Phone number updated successfully', customer });
  } catch (error) {
    console.error('Update customer phone error:', error);
    res.status(500).json({ error: 'Error updating phone number' });
  }
});

// Get WhatsApp configuration status
router.get('/whatsapp/status', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const mode = process.env.WHATSAPP_MODE || 'mock';
    const recipient = process.env.ADMIN_PHONE_NUMBERS || '+918978018084';
    
    let configured = false;
    if (mode === 'twilio') {
      configured = !!(process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN);
    } else if (mode === 'azure') {
      configured = !!(process.env.AZURE_NOTIFICATION_HUB_CONNECTION_STRING && process.env.AZURE_NOTIFICATION_HUB_NAME);
    } else {
      configured = true; // mock mode always works
    }
    
    res.json({
      mode,
      recipient,
      configured,
      twilioNumber: process.env.TWILIO_WHATSAPP_NUMBER || 'whatsapp:+14155238886'
    });
  } catch (error) {
    console.error('Get WhatsApp status error:', error);
    res.status(500).json({ error: 'Error fetching WhatsApp status' });
  }
});

// Get notifications with stats
router.get('/notifications', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 10;
    
    // Get recent notifications
    const notifications = await NotificationLog.find()
      .sort({ createdAt: -1 })
      .limit(limit)
      .select('type recipient title message status trackingId createdAt platform metadata');
    
    // Get stats
    const totalCount = await NotificationLog.countDocuments();
    const sentCount = await NotificationLog.countDocuments({ status: { $in: ['sent', 'delivered', 'mock'] } });
    const pendingCount = await NotificationLog.countDocuments({ status: 'pending' });
    const failedCount = await NotificationLog.countDocuments({ status: 'failed' });
    
    res.json({
      notifications,
      stats: {
        total: totalCount,
        sent: sentCount,
        pending: pendingCount,
        failed: failedCount
      }
    });
  } catch (error) {
    console.error('Get notifications error:', error);
    res.status(500).json({ error: 'Error fetching notifications' });
  }
});

// Inventory Management - Get low stock products
router.get('/inventory/low-stock', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const threshold = parseInt(req.query.threshold) || 10;
    
    const products = await Product.find({ 
      stock: { $lt: threshold },
      isActive: true 
    }).sort({ stock: 1 });

    res.json(products);
  } catch (error) {
    console.error('Get low stock error:', error);
    res.status(500).json({ error: 'Error fetching low stock products' });
  }
});

// Inventory Management - Update stock
router.patch('/inventory/:productId', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const { stock } = req.body;

    if (stock === undefined || stock < 0) {
      return res.status(400).json({ error: 'Invalid stock value' });
    }

    const product = await Product.findByIdAndUpdate(
      req.params.productId,
      { stock },
      { new: true }
    );

    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }

    res.json(product);
  } catch (error) {
    console.error('Update stock error:', error);
    res.status(500).json({ error: 'Error updating stock' });
  }
});

// Check and send low stock alerts via WhatsApp
router.post('/notifications/low-stock', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const stockThreshold = parseInt(process.env.STOCK_THRESHOLD) || 10;
    
    const lowStockProducts = await Product.find({ 
      stock: { $lte: stockThreshold, $gt: 0 },
      isActive: true 
    });

    const outOfStockProducts = await Product.find({ 
      stock: 0,
      isActive: true 
    });

    if (lowStockProducts.length === 0 && outOfStockProducts.length === 0) {
      return res.json({ 
        message: 'All products have adequate stock',
        lowStock: 0,
        outOfStock: 0
      });
    }

    // Send WhatsApp notifications
    const results = [];

    // Send individual out of stock alerts
    for (const product of outOfStockProducts) {
      const result = await notificationService.sendOutOfStockAlert(product);
      results.push({ product: product.name, type: 'out_of_stock', ...result });
    }

    // Send low stock summary if there are multiple items
    if (lowStockProducts.length > 0) {
      const result = await notificationService.sendLowStockSummary(lowStockProducts);
      results.push({ type: 'low_stock_summary', count: lowStockProducts.length, ...result });
    }

    logger.event('LowStockNotificationsSent', {
      lowStockCount: lowStockProducts.length,
      outOfStockCount: outOfStockProducts.length
    });

    // Log each alert to Azure Log Analytics
    for (const product of [...lowStockProducts, ...outOfStockProducts]) {
      const alertType = product.stock === 0 ? 'OutOfStock' : 'LowStock';
      logAnalytics.logInventoryAlert(product, alertType).catch(err => 
        console.error('Log Analytics error:', err.message)
      );
    }

    res.json({
      message: 'Stock notifications sent',
      lowStock: lowStockProducts.length,
      outOfStock: outOfStockProducts.length,
      mode: process.env.WHATSAPP_MODE || 'mock',
      recipient: process.env.ADMIN_PHONE_NUMBERS || '+918978018084',
      results
    });
  } catch (error) {
    console.error('Send notifications error:', error);
    logger.error('Low stock notifications failed', error);
    res.status(500).json({ error: 'Error sending notifications' });
  }
});

// Send custom WhatsApp message from admin
router.post('/notifications/custom', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const { phoneNumber, message } = req.body;

    if (!phoneNumber || !message) {
      return res.status(400).json({ error: 'Phone number and message are required' });
    }

    const result = await notificationService.sendCustomMessage(phoneNumber, message);

    logger.event('AdminCustomWhatsApp', {
      to: phoneNumber,
      admin: req.user.email,
      success: result.success
    });

    // Log to Azure Log Analytics
    logAnalytics.logNotificationEvent('CustomWhatsApp', {
      AdminEmail: req.user.email,
      Recipient: phoneNumber,
      Success: result.success,
      Mode: process.env.WHATSAPP_MODE || 'mock'
    }).catch(err => console.error('Log Analytics error:', err.message));

    if (result.success) {
      res.json({
        message: 'WhatsApp message sent successfully',
        status: 'sent',
        mode: process.env.WHATSAPP_MODE || 'mock',
        trackingId: result.trackingId,
        recipient: phoneNumber
      });
    } else {
      res.status(500).json({ 
        error: result.error || 'Failed to send WhatsApp message',
        mode: process.env.WHATSAPP_MODE || 'mock'
      });
    }
  } catch (error) {
    console.error('Custom WhatsApp error:', error);
    logger.error('Custom WhatsApp failed', error);
    res.status(500).json({ error: 'Error sending WhatsApp message' });
  }
});

// Send custom WhatsApp message
router.post('/notifications/whatsapp', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const { phoneNumber, message } = req.body;

    if (!phoneNumber || !message) {
      return res.status(400).json({ error: 'Phone number and message are required' });
    }

    const result = await notificationService.sendCustomMessage(phoneNumber, message);

    logger.event('CustomWhatsAppSent', {
      to: phoneNumber,
      success: result.success
    });

    // Log to Azure Log Analytics
    if (result.success) {
      logAnalytics.logWhatsAppNotification({
        type: 'custom_admin_message',
        recipient: phoneNumber,
        title: 'Custom Admin Message',
        status: 'sent',
        trackingId: result.trackingId || 'N/A',
        mode: result.mode || 'mock',
        metadata: { sentBy: 'admin' }
      }).catch(err => console.error('Log Analytics error:', err.message));
    }

    res.json(result);
  } catch (error) {
    console.error('Send WhatsApp error:', error);
    logger.error('Custom WhatsApp message failed', error);
    res.status(500).json({ error: 'Error sending WhatsApp message' });
  }
});

// Get sent WhatsApp messages (Mock mode only - for testing)
router.get('/notifications/whatsapp/history', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    if (typeof notificationService.getSentMessages === 'function') {
      const messages = notificationService.getSentMessages();
      res.json({
        mode: 'mock',
        total: messages.length,
        messages: messages
      });
    } else {
      res.json({
        mode: 'production',
        message: 'Message history not available in production mode. Check Azure Notification Hub portal for delivery status.'
      });
    }
  } catch (error) {
    console.error('Get WhatsApp history error:', error);
    res.status(500).json({ error: 'Error retrieving WhatsApp history' });
  }
});

// Get notification logs from database
router.get('/notifications/logs', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const NotificationLog = require('../models/NotificationLog');
    
    const { 
      type, 
      status, 
      recipient, 
      page = 1, 
      limit = 50,
      startDate,
      endDate
    } = req.query;

    const query = {};
    
    if (type) query.type = type;
    if (status) query.status = status;
    if (recipient) query.recipient = { $regex: recipient, $options: 'i' };
    if (startDate || endDate) {
      query.createdAt = {};
      if (startDate) query.createdAt.$gte = new Date(startDate);
      if (endDate) query.createdAt.$lte = new Date(endDate);
    }

    const total = await NotificationLog.countDocuments(query);
    const logs = await NotificationLog.find(query)
      .sort({ createdAt: -1 })
      .limit(parseInt(limit))
      .skip((parseInt(page) - 1) * parseInt(limit));

    // Get statistics
    const stats = await NotificationLog.aggregate([
      { $group: {
          _id: '$status',
          count: { $sum: 1 }
        }
      }
    ]);

    const statusCounts = stats.reduce((acc, stat) => {
      acc[stat._id] = stat.count;
      return acc;
    }, {});

    res.json({
      total,
      page: parseInt(page),
      limit: parseInt(limit),
      totalPages: Math.ceil(total / parseInt(limit)),
      logs,
      statistics: statusCounts
    });
  } catch (error) {
    console.error('Get notification logs error:', error);
    res.status(500).json({ error: 'Error retrieving notification logs' });
  }
});

// Get single notification log by tracking ID
router.get('/notifications/logs/:trackingId', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const NotificationLog = require('../models/NotificationLog');
    const log = await NotificationLog.findOne({ trackingId: req.params.trackingId });
    
    if (!log) {
      return res.status(404).json({ error: 'Notification log not found' });
    }

    res.json(log);
  } catch (error) {
    console.error('Get notification log error:', error);
    res.status(500).json({ error: 'Error retrieving notification log' });
  }
});

// Azure Application Insights endpoints
const azureInsights = require('../services/azureInsights');

// Get dashboard metrics from Application Insights
router.get('/analytics/metrics', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const metrics = await azureInsights.getDashboardMetrics();
    res.json({
      success: true,
      metrics,
      configured: azureInsights.isConfigured(),
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('Get analytics metrics error:', error);
    res.status(500).json({ 
      success: false,
      error: 'Error retrieving analytics metrics',
      configured: azureInsights.isConfigured()
    });
  }
});

// Execute custom KQL query
router.post('/analytics/query', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const { query } = req.body;
    
    if (!query) {
      return res.status(400).json({ error: 'Query is required' });
    }

    if (!azureInsights.isConfigured()) {
      return res.status(503).json({ 
        error: 'Azure Application Insights API key not configured',
        configured: false,
        message: 'Add AZURE_INSIGHTS_API_KEY to .env file to enable live querying'
      });
    }

    const results = await azureInsights.executeQuery(query);
    
    res.json({
      success: true,
      results,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('Execute query error:', error);
    res.status(500).json({ 
      success: false,
      error: 'Error executing query',
      message: error.message
    });
  }
});

// Get recent errors
router.get('/analytics/errors', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const hours = parseInt(req.query.hours) || 1;
    const errors = await azureInsights.getRecentErrors(hours);
    
    res.json({
      success: true,
      errors,
      hours,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('Get errors error:', error);
    res.status(500).json({ 
      success: false,
      error: 'Error retrieving errors'
    });
  }
});

// Get slow requests
router.get('/analytics/slow-requests', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const hours = parseInt(req.query.hours) || 1;
    const threshold = parseInt(req.query.threshold) || 1000;
    const slowRequests = await azureInsights.getSlowRequests(hours, threshold);
    
    res.json({
      success: true,
      slowRequests,
      hours,
      threshold,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('Get slow requests error:', error);
    res.status(500).json({ 
      success: false,
      error: 'Error retrieving slow requests'
    });
  }
});

// Get custom events
router.get('/analytics/events', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const hours = parseInt(req.query.hours) || 24;
    const eventName = req.query.name || null;
    const events = await azureInsights.getCustomEvents(hours, eventName);
    
    res.json({
      success: true,
      events,
      hours,
      eventName,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('Get custom events error:', error);
    res.status(500).json({ 
      success: false,
      error: 'Error retrieving custom events'
    });
  }
});

// Get API usage statistics
router.get('/analytics/api-usage', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const hours = parseInt(req.query.hours) || 24;
    const usage = await azureInsights.getApiUsageStats(hours);
    
    res.json({
      success: true,
      usage,
      hours,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('Get API usage error:', error);
    res.status(500).json({ 
      success: false,
      error: 'Error retrieving API usage statistics'
    });
  }
});

// Get sample KQL queries for custom PEPRetail_CL table
router.get('/analytics/sample-queries', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const queries = logAnalytics.getSampleQueries();
    res.json({
      success: true,
      tableName: 'PEPRetail_CL',
      configured: logAnalytics.isConfigured(),
      queries,
      description: 'KQL queries for custom PEPRetail_CL table in Log Analytics'
    });
  } catch (error) {
    console.error('Get sample queries error:', error);
    res.status(500).json({ 
      success: false,
      error: 'Error retrieving sample queries'
    });
  }
});

// Get Log Analytics configuration status
router.get('/analytics/status', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    res.json({
      success: true,
      applicationInsights: {
        configured: true,
        collecting: true,
        appId: 'b147c937-f06f-4de4-adc6-bb8b487f025b',
        features: ['requests', 'exceptions', 'dependencies', 'performance', 'custom events']
      },
      logAnalytics: {
        configured: logAnalytics.isConfigured(),
        customTable: 'PEPRetail_CL',
        eventTypes: ['OrderCreated', 'CustomerRegistered', 'WhatsAppNotification', 'InventoryAlert', 'PaymentTransaction', 'ApiRequest', 'DatabaseOperation', 'Error']
      },
      azureInsights: {
        configured: azureInsights.isConfigured(),
        queryEnabled: azureInsights.isConfigured()
      }
    });
  } catch (error) {
    console.error('Get analytics status error:', error);
    res.status(500).json({ 
      success: false,
      error: 'Error retrieving analytics status'
    });
  }
});

module.exports = router;

