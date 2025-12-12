// Jasmine Test Setup Helper
require('dotenv').config();

// Set test environment
process.env.NODE_ENV = 'test';
process.env.PORT = 5001; // Use different port for tests
process.env.JWT_SECRET = 'test-jwt-secret';

// Disable Azure Application Insights during testing
process.env.APPINSIGHTS_CONNECTION_STRING = '';

// Suppress console logs during tests (optional)
const originalLog = console.log;
const originalInfo = console.info;
const originalDebug = console.debug;
const originalWarn = console.warn;

global.console = {
  ...console,
  log: () => {},
  debug: () => {},
  info: () => {},
  warn: () => {},
  error: console.error // Keep errors visible
};
