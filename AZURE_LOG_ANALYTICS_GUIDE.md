# 📊 Azure Application Insights - Log Analytics Guide

## ✅ Current Status

Azure Application Insights is **ACTIVE** and collecting logs:

```
✅ Azure Application Insights initialized
✅ Live metrics enabled
✅ Auto-collection: Requests, Performance, Exceptions, Dependencies
✅ Distributed tracing enabled
```

---

## 📍 Where to Find Your Logs

### 1. **Azure Portal** (Full Features)
The best place to view and query logs:

**URL**: https://portal.azure.com

**Steps**:
1. Login to Azure Portal
2. Search for "Application Insights" 
3. Select your application (ID: `b147c937-f06f-4de4-adc6-bb8b487f025b`)
4. Available sections:
   - 📊 **Overview** - Dashboard with key metrics
   - 🔍 **Logs** - Write KQL queries
   - ⚡ **Live Metrics** - Real-time monitoring
   - 📈 **Performance** - Request/response times
   - ❌ **Failures** - Errors and exceptions
   - 🗺️ **Application Map** - Dependency visualization

### 2. **Admin Analytics Dashboard** (Local)
Built-in dashboard in your application:

**URL**: http://localhost:5000/admin-analytics.html

**Features**:
- 📊 Dashboard metrics (requests, errors, response time, success rate)
- 📋 Preset queries (errors, slow requests, API calls, events, notifications)
- 🔍 Custom KQL query editor
- 📡 Live application logs
- 💾 Export results

**Login**: `admin@pepretail.com` / `Admin@123`

### 3. **MongoDB Database** (Notification Logs)
WhatsApp notification logs stored locally:

**URL**: http://localhost:5000/admin-notifications.html

**Database**: `mongodb://localhost:27017/pep-retail`  
**Collection**: `notificationlogs`

---

## 🔑 What's Being Logged

### Automatic Collection:
1. **Requests**
   - All HTTP requests (GET, POST, PUT, DELETE)
   - URL, method, response time, status code
   - User agent, IP address

2. **Exceptions**
   - All errors and exceptions
   - Stack traces
   - Error messages and types

3. **Dependencies**
   - Database queries (MongoDB)
   - External API calls
   - Response times

4. **Performance**
   - Request duration
   - Response times
   - Server CPU/memory usage

5. **Custom Events**
   - Order created
   - Customer registered
   - WhatsApp sent
   - Low stock alerts
   - Payment processed

### Custom Logging Examples:
```javascript
// Already implemented in your code:
logger.event('OrderCreated', { orderId, total, customerId });
logger.event('CustomerRegistered', { customerId, email });
logger.event('MockWhatsAppSent', { to, trackingId });
logger.error('PaymentFailed', error, { orderId, amount });
```

---

## 📝 Sample KQL Queries

### 1. Recent Errors (Last Hour)
```kql
exceptions
| where timestamp > ago(1h)
| project timestamp, type, outerMessage, operation_Name
| order by timestamp desc
| take 50
```

### 2. Slow Requests (> 1 second)
```kql
requests
| where timestamp > ago(1h)
| where duration > 1000
| project timestamp, name, url, duration, resultCode
| order by duration desc
| take 50
```

### 3. API Endpoint Usage
```kql
requests
| where timestamp > ago(24h)
| summarize count() by name, resultCode
| order by count_ desc
```

### 4. Custom Events (Orders, Notifications)
```kql
customEvents
| where timestamp > ago(24h)
| where name contains "Order" or name contains "WhatsApp"
| project timestamp, name, customDimensions
| order by timestamp desc
| take 100
```

### 5. Database Query Performance
```kql
dependencies
| where timestamp > ago(1h)
| where type == "MongoDB"
| project timestamp, name, duration, resultCode
| order by duration desc
| take 50
```

### 6. Error Rate by Hour
```kql
exceptions
| where timestamp > ago(24h)
| summarize count() by bin(timestamp, 1h)
| order by timestamp desc
```

### 7. Success Rate
```kql
requests
| where timestamp > ago(24h)
| summarize 
    total = count(),
    success = countif(success == true),
    errors = countif(success == false)
| extend successRate = (success * 100.0) / total
```

---

## 🚀 Enable Live Querying (Optional)

To query Application Insights from the admin dashboard:

### Step 1: Create API Key in Azure Portal

1. Go to Azure Portal: https://portal.azure.com
2. Open your Application Insights resource
3. Navigate to **API Access** (left menu)
4. Click **Create API Key**
5. Set permissions:
   - ✅ Read telemetry
   - ✅ Read annotations (optional)
6. Copy the generated API key

### Step 2: Add to .env File

```env
AZURE_INSIGHTS_API_KEY=your-api-key-here
```

### Step 3: Restart Server

```bash
npm start
```

Now you can run live queries from http://localhost:5000/admin-analytics.html

---

## 📊 Dashboard Metrics Explained

### Total Requests
- All HTTP requests in last 24 hours
- Includes: GET, POST, PUT, DELETE
- All endpoints counted

### Errors
- Count of exceptions/errors
- HTTP 4xx and 5xx responses
- Application crashes

### Avg Response Time
- Average request duration
- Measured in milliseconds
- Lower is better (< 200ms excellent)

### Success Rate
- Percentage of successful requests
- 2xx and 3xx status codes
- > 99% is excellent

---

## 🔍 Common Use Cases

### Debug Production Issues
1. Go to Azure Portal → Logs
2. Query recent errors:
   ```kql
   exceptions | where timestamp > ago(1h)
   ```
3. Check stack trace and error message
4. Identify affected operations

### Monitor Performance
1. Check slow requests:
   ```kql
   requests | where duration > 1000
   ```
2. Identify bottlenecks
3. Optimize slow queries

### Track User Activity
1. View custom events:
   ```kql
   customEvents | where name == "OrderCreated"
   ```
2. Analyze patterns
3. Track conversions

### Monitor WhatsApp Notifications
1. Check notification events:
   ```kql
   customEvents 
   | where name contains "WhatsApp"
   | where timestamp > ago(24h)
   ```
2. Verify delivery status
3. Track notification volume

---

## 📈 Retention Period

- **Azure Application Insights**: 90 days (default)
- **MongoDB Notification Logs**: Unlimited (manual cleanup required)
- **Live Metrics**: Real-time (not stored)

---

## 💰 Cost

### Current Usage (Free Tier):
- **First 5 GB/month**: FREE
- **After 5 GB**: ~$2.30/GB

### Typical PEP Retail Usage:
- Development: < 100 MB/month (FREE)
- Small production: < 1 GB/month (FREE)
- Medium production: 2-5 GB/month (FREE or ~$5)

---

## 🎯 Quick Access

| Resource | URL |
|----------|-----|
| Azure Portal | https://portal.azure.com |
| Admin Analytics | http://localhost:5000/admin-analytics.html |
| Notification Logs | http://localhost:5000/admin-notifications.html |
| Application Insights Docs | https://docs.microsoft.com/en-us/azure/azure-monitor/app/app-insights-overview |
| KQL Reference | https://docs.microsoft.com/en-us/azure/data-explorer/kusto/query/ |

---

## ✅ Verification

Check that logging is working:

1. **Create an order** on http://localhost:5000
2. **Wait 2-5 minutes** for logs to appear in Azure
3. **Go to Azure Portal** → Application Insights → Logs
4. **Run query**:
   ```kql
   customEvents
   | where timestamp > ago(10m)
   | where name == "OrderCreated"
   ```
5. **You should see** your order event!

---

## 🎉 Summary

✅ **Azure Application Insights is ACTIVE**  
✅ **All requests, errors, and events are being logged**  
✅ **View in Azure Portal for full analysis**  
✅ **Use admin dashboard for quick overview**  
✅ **Notification logs stored in MongoDB**

**Your logs are being collected automatically!**

View them at:
- **Azure Portal**: https://portal.azure.com
- **Admin Dashboard**: http://localhost:5000/admin-analytics.html
