# Azure Application Insights Integration

This application is integrated with Azure Application Insights for comprehensive logging, monitoring, and performance tracking.

## Setup Instructions

### 1. Create Application Insights Resource

1. Go to [Azure Portal](https://portal.azure.com)
2. Click "Create a resource"
3. Search for "Application Insights"
4. Click "Create"
5. Fill in the required information:
   - **Subscription**: Select your Azure subscription
   - **Resource Group**: Create new or use existing
   - **Name**: `pep-auto-retail-insights` (or your preferred name)
   - **Region**: Select nearest region
   - **Resource Mode**: Workspace-based (recommended)

### 2. Get Connection String

1. Once created, navigate to your Application Insights resource
2. Go to **Overview** page
3. Copy the **Connection String** (starts with `InstrumentationKey=...`)
4. Add it to your `.env` file:

```env
APPINSIGHTS_CONNECTION_STRING=InstrumentationKey=xxxx-xxxx-xxxx;IngestionEndpoint=https://...;LiveEndpoint=https://...
```

### 3. Features Enabled

The application automatically logs the following:

#### **Performance Monitoring**
- HTTP request/response times
- Dependency tracking (MongoDB queries)
- Server performance metrics
- Live metrics stream

#### **Custom Events**
- `CustomerRegistered` - When a new customer signs up
- `CustomerLogin` - When a customer logs in
- `OrderCreated` - When a new order is placed

#### **Custom Metrics**
- `OrderValue` - Tracks order amounts in INR

#### **Error Tracking**
- All exceptions and errors
- Failed login attempts
- Registration errors
- Order creation failures

#### **Logging Levels**
- **Info**: General informational messages
- **Warning**: Failed login attempts, validation errors
- **Error**: Server errors, database errors

### 4. Using the Logger

The custom logger is available at `server/utils/logger.js`. Import and use it in any route:

```javascript
const logger = require('../utils/logger');

// Log information
logger.info('User viewed products page', { userId, category });

// Log warnings
logger.warn('Unusual activity detected', { userId, action });

// Log errors
logger.error('Payment processing failed', error, { orderId, amount });

// Log custom events
logger.event('ProductAddedToCart', { productId, userId });

// Log metrics
logger.metric('CartValue', totalAmount, { currency: 'INR' });

// Log dependencies (e.g., external API calls)
logger.dependency('ExternalAPI', 'GET /api/data', duration, success);
```

### 5. Viewing Logs in Azure Portal

1. Navigate to your Application Insights resource
2. Use the following sections:

#### **Live Metrics**
- Real-time server performance
- Live request/response data
- Active user sessions

#### **Application Map**
- Visual dependency map
- Performance bottlenecks
- Failure rates

#### **Transaction Search**
- Search specific events
- Filter by type, time, properties
- View detailed traces

#### **Failures**
- Exception details
- Failed requests
- Error stack traces

#### **Performance**
- Request duration distribution
- Slow requests analysis
- Operation performance

#### **Metrics Explorer**
- Custom metrics visualization
- Order values over time
- User activity patterns

#### **Logs (Kusto Query)**
Query your logs using KQL:

```kql
// View all custom events
customEvents
| where timestamp > ago(24h)
| project timestamp, name, customDimensions

// View login events
customEvents
| where name == "CustomerLogin"
| project timestamp, tostring(customDimensions.email)

// View errors
exceptions
| where timestamp > ago(1h)
| project timestamp, type, outerMessage, customDimensions
```

### 6. Alerts (Optional)

Set up alerts for critical issues:

1. Go to **Alerts** in your Application Insights resource
2. Click "New alert rule"
3. Set conditions:
   - Failed requests > 10 in 5 minutes
   - Response time > 3 seconds
   - Exception count > 5 in 10 minutes
4. Add action groups (email, SMS, webhook)

### 7. Cost Management

- **Free tier**: 5GB/month included
- Monitor data ingestion in **Usage and estimated costs**
- Set daily cap to control costs
- Configure sampling if needed

### 8. Local Development

When running locally **without** the connection string:
- Application runs normally
- Logs only go to console
- No data sent to Azure
- Perfect for development

When **with** connection string:
- Full Azure logging enabled
- All telemetry sent to Azure
- Useful for staging/production testing

### 9. Production Deployment

For production environments:

1. Set `NODE_ENV=production` in environment variables
2. Ensure connection string is configured
3. Monitor live metrics during deployment
4. Set up alerts for critical issues
5. Review logs regularly

### 10. Troubleshooting

**No data appearing in Azure:**
- Verify connection string is correct
- Check network connectivity to Azure
- Wait 2-3 minutes for initial data to appear
- Check console for "Azure Application Insights initialized"

**Too much data:**
- Enable adaptive sampling
- Filter noisy events
- Adjust sampling percentage

**High latency:**
- Check dependency performance
- Review slow database queries
- Analyze request distribution

## Additional Resources

- [Application Insights Documentation](https://docs.microsoft.com/azure/azure-monitor/app/app-insights-overview)
- [Node.js SDK Reference](https://docs.microsoft.com/azure/azure-monitor/app/nodejs)
- [KQL Query Language](https://docs.microsoft.com/azure/data-explorer/kusto/query/)
