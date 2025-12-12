const express = require('express');
const router = express.Router();

// Health check endpoint
router.get('/', (req, res) => {
  res.json({
    success: true,
    service: 'WhatsApp Notification Service',
    status: 'healthy',
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});

// Readiness check
router.get('/ready', (req, res) => {
  // Check if Azure services are configured
  const isReady = !!(
    process.env.AZURE_COMMUNICATION_CONNECTION_STRING &&
    process.env.AZURE_WHATSAPP_CHANNEL_ID
  );

  if (isReady) {
    res.json({
      success: true,
      ready: true,
      message: 'Service is ready to process notifications'
    });
  } else {
    res.status(503).json({
      success: false,
      ready: false,
      message: 'Service not properly configured'
    });
  }
});

module.exports = router;
