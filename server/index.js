require('dotenv').config();

// Initialize Azure Application Insights (must be first)
if (process.env.APPINSIGHTS_CONNECTION_STRING) {
  const appInsights = require('applicationinsights');
  appInsights.setup(process.env.APPINSIGHTS_CONNECTION_STRING)
    .setAutoDependencyCorrelation(true)
    .setAutoCollectRequests(true)
    .setAutoCollectPerformance(true, true)
    .setAutoCollectExceptions(true)
    .setAutoCollectDependencies(true)
    .setAutoCollectConsole(true)
    .setUseDiskRetryCaching(true)
    .setSendLiveMetrics(true)
    .setDistributedTracingMode(appInsights.DistributedTracingModes.AI_AND_W3C)
    .start();
  console.log('Azure Application Insights initialized');
}

const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const connectDB = require('./config/database');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(morgan('dev'));

// Serve static files from client directory
app.use(express.static('client'));

// Custom logging middleware for Azure
if (process.env.APPINSIGHTS_CONNECTION_STRING) {
  const appInsights = require('applicationinsights');
  app.use((req, res, next) => {
    const client = appInsights.defaultClient;
    if (client && client.trackRequest) {
      // Modern API - track request
      const startTime = Date.now();
      res.on('finish', () => {
        const duration = Date.now() - startTime;
        client.trackRequest({
          name: `${req.method} ${req.path}`,
          url: req.url,
          duration: duration,
          resultCode: res.statusCode,
          success: res.statusCode < 400,
          properties: {
            method: req.method,
            path: req.path,
            userAgent: req.headers['user-agent']
          }
        });
      });
    }
    next();
  });
}

// Connect to Database
connectDB();

// Seed database with initial data after connection (only in development)
if (process.env.NODE_ENV !== 'test') {
  setTimeout(async () => {
    const seedDatabase = require('./config/seed');
    await seedDatabase();
    
    // Send test WhatsApp notification after seeding
    setTimeout(async () => {
      try {
        const notificationService = require('./services/notificationService');
        const adminPhone = process.env.ADMIN_PHONE_NUMBERS || '+919876543210';
        
        console.log('\n' + '='.repeat(80));
        console.log('📱 SENDING TEST WHATSAPP NOTIFICATION');
        console.log('='.repeat(80));
        
        const result = await notificationService.sendCustomMessage(
          adminPhone,
          `🎉 PEP Retail System Started!\n\n` +
          `Server is running on port ${PORT}\n` +
          `Time: ${new Date().toLocaleString()}\n` +
          `Mode: ${process.env.WHATSAPP_MODE || 'mock'}\n` +
          `Environment: ${process.env.NODE_ENV || 'development'}\n\n` +
          `✅ All systems operational!`
        );
        
        console.log('📱 Notification Result:', result);
        console.log('='.repeat(80) + '\n');
      } catch (error) {
        console.error('❌ Failed to send startup notification:', error.message);
      }
    }, 1000);
  }, 2000);
}

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/products', require('./routes/products'));
app.use('/api/cart', require('./routes/cart'));
app.use('/api/orders', require('./routes/orders'));
app.use('/api/admin', require('./routes/admin'));
app.use('/api/bot', require('./routes/bot'));

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'PEP Retail API is running' });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  
  // Log to Azure Application Insights
  if (process.env.APPINSIGHTS_CONNECTION_STRING) {
    const appInsights = require('applicationinsights');
    appInsights.defaultClient.trackException({ exception: err });
  }
  
  res.status(500).json({ 
    error: 'Something went wrong!',
    message: process.env.NODE_ENV === 'development' ? err.message : undefined
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

const PORT = process.env.PORT || 5000;

// Don't start server during tests
if (process.env.NODE_ENV !== 'test') {
  app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
    console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
  });
}

// Export app for testing
module.exports = app;
