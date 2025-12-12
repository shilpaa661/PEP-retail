const appInsights = require('applicationinsights');

class Logger {
  constructor() {
    // Get client dynamically to ensure it's initialized
  }

  getClient() {
    return process.env.APPINSIGHTS_CONNECTION_STRING && appInsights.defaultClient 
      ? appInsights.defaultClient 
      : null;
  }

  getSeverityLevel(level) {
    // Safely get severity level, fallback to numbers if Contracts is not available
    if (appInsights.Contracts && appInsights.Contracts.SeverityLevel) {
      return appInsights.Contracts.SeverityLevel[level];
    }
    // Fallback severity levels
    const levels = { Verbose: 0, Information: 1, Warning: 2, Error: 3, Critical: 4 };
    return levels[level] || 1;
  }

  // Log informational messages
  info(message, properties = {}) {
    console.log(`[INFO] ${message}`, properties);
    const client = this.getClient();
    if (client) {
      client.trackTrace({
        message,
        severity: this.getSeverityLevel('Information'),
        properties
      });
    }
  }

  // Log warnings
  warn(message, properties = {}) {
    console.warn(`[WARN] ${message}`, properties);
    const client = this.getClient();
    if (client) {
      client.trackTrace({
        message,
        severity: this.getSeverityLevel('Warning'),
        properties
      });
    }
  }

  // Log errors
  error(message, error = null, properties = {}) {
    console.error(`[ERROR] ${message}`, error, properties);
    const client = this.getClient();
    if (client) {
      if (error instanceof Error) {
        client.trackException({
          exception: error,
          properties: { ...properties, message }
        });
      } else {
        client.trackTrace({
          message,
          severity: this.getSeverityLevel('Error'),
          properties
        });
      }
    }
  }

  // Log custom events
  event(name, properties = {}, measurements = {}) {
    console.log(`[EVENT] ${name}`, properties, measurements);
    const client = this.getClient();
    if (client) {
      client.trackEvent({
        name,
        properties,
        measurements
      });
    }
  }

  // Log custom metrics
  metric(name, value, properties = {}) {
    console.log(`[METRIC] ${name}: ${value}`, properties);
    const client = this.getClient();
    if (client) {
      client.trackMetric({
        name,
        value,
        properties
      });
    }
  }

  // Log dependencies (external API calls, database queries)
  dependency(name, commandName, duration, success, properties = {}) {
    const client = this.getClient();
    if (client) {
      client.trackDependency({
        name,
        commandName,
        duration,
        success,
        dependencyTypeName: 'DATABASE',
        properties
      });
    }
  }

  // Flush all logs (useful before shutdown)
  flush() {
    const client = this.getClient();
    if (client) {
      client.flush();
    }
  }
}

module.exports = new Logger();
