/**
 * Custom Log Analytics Service
 * Sends custom logs to Azure Log Analytics workspace using Application Insights connection string
 */

const axios = require('axios');
const crypto = require('crypto');

class LogAnalyticsService {
  constructor() {
    // Parse Application Insights connection string to extract workspace credentials
    const connectionString = process.env.APPINSIGHTS_CONNECTION_STRING || '';
    this.workspaceId = '';
    this.sharedKey = '';
    
    // Extract workspace ID from connection string if available
    const workspaceMatch = connectionString.match(/WorkspaceId=([^;]+)/);
    if (workspaceMatch) {
      this.workspaceId = workspaceMatch[1];
    }
    
    // Use environment variables as fallback
    if (!this.workspaceId) {
      this.workspaceId = process.env.LOG_ANALYTICS_WORKSPACE_ID || '';
      this.sharedKey = process.env.LOG_ANALYTICS_SHARED_KEY || '';
    }
    
    this.logType = 'PEPRetail'; // Custom table name (will be PEPRetail_CL in Azure)
    this.enabled = false;
    
    if (!this.workspaceId || !this.sharedKey) {
      console.log('⚠️ Log Analytics custom table disabled (credentials not configured)');
      console.log('   Logs will be sent to Application Insights only');
    } else {
      this.enabled = true;
      console.log('✅ Log Analytics custom table configured: PEPRetail_CL');
    }
  }

  /**
   * Build authorization signature for Log Analytics API
   */
  buildSignature(date, contentLength) {
    const stringToHash = `POST\n${contentLength}\napplication/json\nx-ms-date:${date}\n/api/logs`;
    const bytesToHash = Buffer.from(stringToHash, 'utf8');
    const keyBytes = Buffer.from(this.sharedKey, 'base64');
    const sha256 = crypto.createHmac('sha256', keyBytes);
    const calculatedHash = sha256.update(bytesToHash).digest('base64');
    return `SharedKey ${this.workspaceId}:${calculatedHash}`;
  }

  /**
   * Send log data to Azure Log Analytics
   */
  async sendLog(logData) {
    if (!this.enabled) {
      // Silently skip if not configured (no console spam)
      return { success: false, message: 'Log Analytics not configured' };
    }

    try {
      const body = JSON.stringify([logData]);
      const contentLength = Buffer.byteLength(body, 'utf8');
      const date = new Date().toUTCString();
      const signature = this.buildSignature(date, contentLength);

      const url = `https://${this.workspaceId}.ods.opinsights.azure.com/api/logs?api-version=2016-04-01`;

      await axios.post(url, body, {
        headers: {
          'Content-Type': 'application/json',
          'Log-Type': this.logType,
          'Authorization': signature,
          'x-ms-date': date,
          'time-generated-field': 'Timestamp'
        }
      });

      return { success: true, message: 'Log sent to Azure Log Analytics' };
    } catch (error) {
      // Silently fail - logs still go to Application Insights
      return { success: false, error: error.message };
    }
  }

  /**
   * Log application event
   */
  async logEvent(eventType, message, data = {}) {
    const logEntry = {
      Timestamp: new Date().toISOString(),
      EventType: eventType,
      Message: message,
      Level: 'Information',
      Application: 'PEP-Retail',
      Environment: process.env.NODE_ENV || 'development',
      TableName: 'PEPRetail_CL',
      Source: 'PEP-Retail-Application',
      ...data
    };

    return await this.sendLog(logEntry);
  }

  /**
   * Log error
   */
  async logError(errorMessage, errorDetails = {}, context = {}) {
    const logEntry = {
      Timestamp: new Date().toISOString(),
      EventType: 'Error',
      Message: errorMessage,
      Level: 'Error',
      Application: 'PEP-Retail',
      Environment: process.env.NODE_ENV || 'development',
      TableName: 'PEPRetail_CL',
      Source: 'PEP-Retail-Application',
      ErrorType: errorDetails.name || 'Error',
      ErrorMessage: errorDetails.message || errorMessage,
      StackTrace: errorDetails.stack || '',
      ...context
    };

    return await this.sendLog(logEntry);
  }

  /**
   * Log order created
   */
  async logOrderCreated(order) {
    return await this.logEvent('OrderCreated', `New order created: ${order.orderNumber}`, {
      Category: 'Orders',
      TrackingSource: 'PEPRetail_CL',
      OrderId: order._id?.toString(),
      OrderNumber: order.orderNumber,
      CustomerId: order.customer?.toString(),
      TotalAmount: order.total,
      ItemCount: order.items?.length || 0,
      PaymentMethod: order.paymentMethod,
      PaymentStatus: order.paymentStatus,
      OrderStatus: order.orderStatus
    });
  }

  /**
   * Log customer registration
   */
  async logCustomerRegistration(customer) {
    return await this.logEvent('CustomerRegistered', `New customer registered: ${customer.email}`, {
      Category: 'Customers',
      TrackingSource: 'PEPRetail_CL',
      CustomerId: customer._id?.toString(),
      Email: customer.email,
      FirstName: customer.firstName,
      LastName: customer.lastName,
      Role: customer.role,
      HasPhone: !!customer.phone
    });
  }

  /**
   * Log WhatsApp notification
   */
  async logWhatsAppNotification(notification) {
    return await this.logEvent('WhatsAppNotification', `WhatsApp message sent to ${notification.recipient}`, {
      Category: 'Notifications',
      TrackingSource: 'PEPRetail_CL',
      NotificationType: notification.type || 'custom',
      Recipient: notification.recipient,
      Title: notification.title,
      Status: notification.status,
      TrackingId: notification.trackingId,
      Mode: notification.mode || 'mock',
      OrderId: notification.metadata?.orderId,
      OrderNumber: notification.metadata?.orderNumber
    });
  }

  /**
   * Log inventory alert
   */
  async logInventoryAlert(product, alertType) {
    return await this.logEvent('InventoryAlert', `${alertType} alert for ${product.name}`, {
      Category: 'Inventory',
      TrackingSource: 'PEPRetail_CL',
      AlertType: alertType,
      ProductId: product._id?.toString(),
      ProductName: product.name,
      SKU: product.sku,
      CurrentStock: product.stock,
      Threshold: process.env.STOCK_THRESHOLD || 10,
      ProductCategory: product.category
    });
  }

  /**
   * Log payment transaction
   */
  async logPaymentTransaction(transaction) {
    return await this.logEvent('PaymentTransaction', `Payment ${transaction.status}: ${transaction.amount}`, {
      Category: 'Payments',
      TrackingSource: 'PEPRetail_CL',
      TransactionId: transaction.transactionId,
      OrderId: transaction.orderId,
      Amount: transaction.amount,
      PaymentMethod: transaction.paymentMethod,
      PaymentProvider: transaction.provider || 'mock',
      Status: transaction.status,
      CardType: transaction.cardType,
      CardLast4: transaction.cardLast4
    });
  }

  /**
   * Log API request
   */
  async logApiRequest(req, res, duration) {
    return await this.logEvent('ApiRequest', `${req.method} ${req.path}`, {
      Category: 'API',
      TrackingSource: 'PEPRetail_CL',
      Method: req.method,
      Path: req.path,
      StatusCode: res.statusCode,
      Duration: duration,
      UserAgent: req.headers['user-agent'],
      IP: req.ip || req.connection?.remoteAddress,
      UserId: req.userId || null,
      UserRole: req.user?.role || null
    });
  }

  /**
   * Log database operation
   */
  async logDatabaseOperation(operation, collection, duration, success = true) {
    return await this.logEvent('DatabaseOperation', `${operation} on ${collection}`, {
      Category: 'Database',
      TrackingSource: 'PEPRetail_CL',
      Operation: operation,
      Collection: collection,
      Duration: duration,
      Success: success,
      Database: 'pep-retail'
    });
  }

  /**
   * Check if service is configured
   */
  isConfigured() {
    return !!(this.workspaceId && this.sharedKey);
  }

  /**
   * Get sample KQL queries for custom table
   */
  getSampleQueries() {
    return {
      allLogs: `PEPRetail_CL
| where TimeGenerated > ago(24h)
| where TrackingSource_s == "PEPRetail_CL"
| order by TimeGenerated desc
| take 100`,

      errors: `PEPRetail_CL
| where TimeGenerated > ago(24h)
| where TrackingSource_s == "PEPRetail_CL"
| where Level_s == "Error"
| project TimeGenerated, EventType_s, Message_s, ErrorMessage_s, Category_s
| order by TimeGenerated desc`,

      orders: `PEPRetail_CL
| where TimeGenerated > ago(24h)
| where TrackingSource_s == "PEPRetail_CL"
| where Category_s == "Orders"
| where EventType_s == "OrderCreated"
| project TimeGenerated, OrderNumber_s, TotalAmount_d, PaymentMethod_s, OrderStatus_s
| order by TimeGenerated desc`,

      notifications: `PEPRetail_CL
| where TimeGenerated > ago(24h)
| where TrackingSource_s == "PEPRetail_CL"
| where Category_s == "Notifications"
| where EventType_s == "WhatsAppNotification"
| project TimeGenerated, Recipient_s, Title_s, Status_s, Mode_s
| order by TimeGenerated desc`,

      inventoryAlerts: `PEPRetail_CL
| where TimeGenerated > ago(24h)
| where TrackingSource_s == "PEPRetail_CL"
| where Category_s == "Inventory"
| where EventType_s == "InventoryAlert"
| project TimeGenerated, AlertType_s, ProductName_s, CurrentStock_d, SKU_s
| order by TimeGenerated desc`,

      payments: `PEPRetail_CL
| where TimeGenerated > ago(24h)
| where TrackingSource_s == "PEPRetail_CL"
| where Category_s == "Payments"
| where EventType_s == "PaymentTransaction"
| project TimeGenerated, Amount_d, PaymentMethod_s, Status_s, CardType_s
| summarize sum(Amount_d), count() by Status_s`,

      apiPerformance: `PEPRetail_CL
| where TimeGenerated > ago(1h)
| where TrackingSource_s == "PEPRetail_CL"
| where Category_s == "API"
| where EventType_s == "ApiRequest"
| summarize avg(Duration_d), count() by Method_s, Path_s
| order by avg_Duration_d desc`
    };
  }
}

module.exports = new LogAnalyticsService();
