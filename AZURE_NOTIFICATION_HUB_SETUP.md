# Azure Notification Hub Setup Guide

This guide will help you configure Azure Notification Hub for push notifications in the PEP Retail System.

## Overview

Azure Notification Hub provides a scalable push notification engine that allows you to send notifications to any platform (iOS, Android, Windows, etc.) from any backend. This replaces the previous Twilio WhatsApp integration.

## Features

- **Multi-platform Support**: Send notifications to iOS, Android, Windows, and web browsers
- **Scalable**: Handle millions of devices
- **Targeted Notifications**: Send to specific users, groups, or broadcast to all
- **Rich Notifications**: Support for badges, sounds, and custom data
- **Analytics**: Track delivery and engagement

## Prerequisites

- Azure account (free tier available)
- Azure CLI or Azure Portal access

## Step 1: Create Azure Notification Hub

### Using Azure Portal

1. **Sign in to Azure Portal**
   - Go to https://portal.azure.com
   - Sign in with your Microsoft account

2. **Create a Notification Hub**
   - Click "Create a resource"
   - Search for "Notification Hubs"
   - Click "Create"

3. **Configure Notification Hub**
   - **Subscription**: Select your subscription
   - **Resource Group**: Create new or select existing
   - **Namespace Name**: `pep-retail-notifications` (must be globally unique)
   - **Notification Hub Name**: `pep-retail-hub`
   - **Location**: Choose nearest region (e.g., Central US)
   - **Pricing Tier**: Free (10M pushes/month) or Basic ($10/month)
   - Click "Review + Create"
   - Click "Create"

4. **Get Connection String**
   - After deployment, go to your Notification Hub
   - Navigate to "Settings" > "Access Policies"
   - Click on "DefaultFullSharedAccessSignature"
   - Copy the **Connection String**

### Using Azure CLI

```bash
# Login to Azure
az login

# Create resource group
az group create --name pep-retail-rg --location centralus

# Create notification hub namespace
az notification-hub namespace create \
  --resource-group pep-retail-rg \
  --name pep-retail-notifications \
  --location centralus \
  --sku Free

# Create notification hub
az notification-hub create \
  --resource-group pep-retail-rg \
  --namespace-name pep-retail-notifications \
  --name pep-retail-hub \
  --location centralus

# Get connection string
az notification-hub authorization-rule list-keys \
  --resource-group pep-retail-rg \
  --namespace-name pep-retail-notifications \
  --notification-hub-name pep-retail-hub \
  --name DefaultFullSharedAccessSignature \
  --query primaryConnectionString \
  --output tsv
```

## Step 2: Configure Environment Variables

Update your `.env` file with the Azure Notification Hub credentials:

```env
# Azure Notification Hub Configuration
AZURE_NOTIFICATION_HUB_CONNECTION_STRING=Endpoint=sb://pep-retail-notifications.servicebus.windows.net/;SharedAccessKeyName=DefaultFullSharedAccessSignature;SharedAccessKey=YOUR_KEY_HERE
AZURE_NOTIFICATION_HUB_NAME=pep-retail-hub

# Admin Configuration
ADMIN_PHONE_NUMBERS=+919876543210,+911234567890
STOCK_THRESHOLD=10
```

**Important Notes:**
- Replace `YOUR_KEY_HERE` with your actual connection string
- You can add multiple admin phone numbers separated by commas
- Stock threshold determines when low stock alerts are sent

## Step 3: Configure Platform Notification Services (PNS)

To send notifications to specific platforms, configure their credentials in Azure Notification Hub:

### For Android (Firebase Cloud Messaging)

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Create a new project or select existing
3. Go to Project Settings > Cloud Messaging
4. Copy the **Server Key**
5. In Azure Portal, go to your Notification Hub
6. Navigate to "Settings" > "Google (GCM/FCM)"
7. Paste the Server Key
8. Click "Save"

### For iOS (Apple Push Notification Service)

1. Generate APNs certificate or authentication key in Apple Developer Portal
2. In Azure Portal, go to your Notification Hub
3. Navigate to "Settings" > "Apple (APNS)"
4. Upload certificate or configure token authentication
5. Click "Save"

### For Windows (Windows Notification Service)

1. Register your app in Microsoft Store Developer Center
2. Get Package SID and Application Secret
3. In Azure Portal, go to your Notification Hub
4. Navigate to "Settings" > "Windows (WNS)"
5. Enter credentials
6. Click "Save"

## Step 4: Client-Side Integration

### For Web (Progressive Web App)

```javascript
// Request notification permission
Notification.requestPermission().then(permission => {
  if (permission === 'granted') {
    console.log('Notification permission granted');
    
    // Register with Azure Notification Hub
    registerDevice();
  }
});

// Register device with Azure NH
async function registerDevice() {
  const response = await fetch('/api/notifications/register', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    },
    body: JSON.stringify({
      platform: 'web',
      deviceToken: await getDeviceToken(),
      tags: [`phone:${userPhone}`, `userId:${userId}`]
    })
  });
}
```

### For Mobile Apps

#### Android (Kotlin)

```kotlin
// Add dependencies in build.gradle
implementation 'com.microsoft.azure:notification-hubs-android-sdk:1.1.4'
implementation 'com.google.firebase:firebase-messaging:23.0.0'

// Register device
NotificationHub.start(
    this.application,
    "pep-retail-hub",
    "YOUR_CONNECTION_STRING"
)
NotificationHub.setTags(setOf("phone:+919876543210", "userId:123"))
```

#### iOS (Swift)

```swift
// Add pod in Podfile
pod 'AzureNotificationHubs-iOS'

// Register device
let connectionString = "YOUR_CONNECTION_STRING"
let hubName = "pep-retail-hub"

MSNotificationHub.start(
    connectionString: connectionString,
    hubName: hubName
)
MSNotificationHub.addTags(["phone:+919876543210", "userId:123"])
```

## Step 5: Test Notifications

### Using the Admin Dashboard

1. Login to admin dashboard
2. Click the notification button (bell icon)
3. Click "Send Stock Alerts"
4. You should see a success message with notification count

### Using API Directly

```bash
# Test low stock notification
curl -X POST http://localhost:5000/api/admin/notifications/low-stock \
  -H "Authorization: Bearer YOUR_ADMIN_JWT_TOKEN" \
  -H "Content-Type: application/json"

# Test custom notification
curl -X POST http://localhost:5000/api/admin/notifications/custom \
  -H "Authorization: Bearer YOUR_ADMIN_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "phoneNumber": "+919876543210",
    "message": "Test notification from PEP Retail"
  }'
```

### Using Azure Portal Test Send

1. Go to your Notification Hub in Azure Portal
2. Navigate to "Support + troubleshooting" > "Test Send"
3. Select platform (Generic)
4. Enter JSON payload:
```json
{
  "body": "Test notification",
  "title": "PEP Retail Test"
}
```
5. Click "Send"

## Notification Types

### 1. Low Stock Alert
Sent when product stock falls below threshold:
```json
{
  "title": "🚨 Low Stock Alert",
  "body": "2024 Toyota Camry - Stock: 5",
  "data": {
    "type": "low_stock",
    "productId": "12345",
    "productName": "2024 Toyota Camry",
    "sku": "TOY-CAM-2024-BLK",
    "currentStock": 5,
    "threshold": 10
  }
}
```

### 2. Out of Stock Alert
Sent when product becomes unavailable:
```json
{
  "title": "❌ OUT OF STOCK ALERT",
  "body": "2024 Honda CR-V is now unavailable!",
  "data": {
    "type": "out_of_stock",
    "productId": "12345",
    "productName": "2024 Honda CR-V",
    "sku": "HON-CRV-2024-SLV",
    "currentStock": 0
  }
}
```

### 3. Order Confirmation
Sent to customer after placing order:
```json
{
  "title": "✅ Order Confirmed",
  "body": "Order ORD-1733266382123 - Total: ₹2,406,999",
  "data": {
    "type": "order_confirmation",
    "orderId": "12345",
    "orderNumber": "ORD-1733266382123",
    "total": 2406999,
    "itemCount": 1,
    "status": "pending"
  }
}
```

### 4. Order Status Update
Sent when order status changes:
```json
{
  "title": "🚚 Order Status Update",
  "body": "Order ORD-1733266382123 is now SHIPPED",
  "data": {
    "type": "order_status_update",
    "orderId": "12345",
    "orderNumber": "ORD-1733266382123",
    "status": "shipped",
    "trackingNumber": "TRK-123456789"
  }
}
```

## Monitoring and Analytics

### View Metrics in Azure Portal

1. Go to your Notification Hub
2. Navigate to "Monitoring" > "Metrics"
3. View:
   - Total push notifications sent
   - Successful deliveries
   - Failed deliveries
   - Platform-specific metrics

### Enable Diagnostic Logging

1. Go to your Notification Hub
2. Navigate to "Monitoring" > "Diagnostic settings"
3. Click "Add diagnostic setting"
4. Select metrics to log:
   - OperationalLogs
   - Metrics
5. Choose destination (Log Analytics, Storage Account, or Event Hub)
6. Click "Save"

### Query Logs with KQL

```kusto
// View all notification sends in last 24 hours
AzureDiagnostics
| where ResourceProvider == "MICROSOFT.NOTIFICATIONHUBS"
| where TimeGenerated > ago(24h)
| summarize Count=count() by OperationName, ResultType

// View failed notifications
AzureDiagnostics
| where ResourceProvider == "MICROSOFT.NOTIFICATIONHUBS"
| where ResultType == "Failed"
| project TimeGenerated, OperationName, ResultDescription

// View notifications by tag
AzureDiagnostics
| where ResourceProvider == "MICROSOFT.NOTIFICATIONHUBS"
| where Properties contains "phone:"
| project TimeGenerated, Properties
```

## Troubleshooting

### Issue: "Notification service disabled"

**Solution**: Ensure environment variables are set correctly:
```bash
# Check if variables are loaded
echo $env:AZURE_NOTIFICATION_HUB_CONNECTION_STRING
echo $env:AZURE_NOTIFICATION_HUB_NAME
```

### Issue: "Failed to initialize Azure Notification Hub"

**Solution**: 
- Verify connection string format is correct
- Ensure hub name matches exactly
- Check network connectivity to Azure
- Verify Azure subscription is active

### Issue: Notifications not received on devices

**Solution**:
1. Verify Platform Notification Service (PNS) credentials are configured
2. Check device is registered with correct tags
3. Verify device token is valid
4. Test with Azure Portal "Test Send" feature
5. Check diagnostic logs for errors

### Issue: "The specified hub does not exist"

**Solution**:
- Verify hub name is correct (case-sensitive)
- Ensure hub is created in the same namespace as connection string
- Check Azure portal to confirm hub exists

## Cost Estimation

### Free Tier
- **Cost**: $0
- **Pushes**: 10 million/month
- **Devices**: Unlimited
- **Good for**: Development, small deployments

### Basic Tier
- **Cost**: $10/month
- **Pushes**: 10 million included (additional $1 per million)
- **Devices**: Unlimited
- **Features**: All free tier + telemetry
- **Good for**: Production deployments

### Standard Tier
- **Cost**: $200/month
- **Pushes**: 10 million included (additional $1 per million)
- **Devices**: Unlimited
- **Features**: All Basic + scheduled push, rich telemetry, multi-tenancy
- **Good for**: Enterprise deployments

## Security Best Practices

1. **Use Least Privilege Access**
   - Create separate connection strings for different environments
   - Use `DefaultListenSharedAccessSignature` for client apps
   - Use `DefaultFullSharedAccessSignature` only for backend

2. **Rotate Keys Regularly**
   - Generate new access keys every 90 days
   - Update application configuration
   - Revoke old keys after transition

3. **Secure Connection Strings**
   - Never commit connection strings to source control
   - Use Azure Key Vault for production
   - Use environment variables for local development

4. **Implement Rate Limiting**
   - Limit notification frequency per user
   - Implement throttling for broadcast messages
   - Monitor usage to detect abuse

5. **Validate Device Registrations**
   - Verify user identity before registering devices
   - Clean up expired device registrations
   - Implement device token refresh logic

## References

- [Azure Notification Hubs Documentation](https://docs.microsoft.com/en-us/azure/notification-hubs/)
- [Azure Notification Hubs SDK for Node.js](https://github.com/Azure/azure-sdk-for-js/tree/main/sdk/notificationhubs/notification-hubs)
- [Push Notification Best Practices](https://docs.microsoft.com/en-us/azure/notification-hubs/notification-hubs-push-notification-best-practices)
- [Azure Notification Hubs Pricing](https://azure.microsoft.com/en-us/pricing/details/notification-hubs/)

## Support

For issues or questions:
1. Check Azure Portal diagnostic logs
2. Review Azure Notification Hubs documentation
3. Contact Azure support
4. Open issue on GitHub repository
