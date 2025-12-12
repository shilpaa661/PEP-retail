# WhatsApp Notification Setup Guide

## Current Status
❌ **WhatsApp notifications are disabled** - Azure Notification Hub not configured

## Why You're Not Receiving Messages

The `.env` file shows:
```
AZURE_NOTIFICATION_HUB_CONNECTION_STRING=
AZURE_NOTIFICATION_HUB_NAME=
```

These are empty, so the notification service cannot send WhatsApp messages.

## Solution Options

### Option 1: Set Up Azure Notification Hub (Production)

#### Prerequisites
- Azure subscription
- WhatsApp Business API access (through Azure Communication Services)

#### Steps:

1. **Create Azure Notification Hub**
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
     --sku Standard
   
   # Create notification hub
   az notification-hub create \
     --resource-group pep-retail-rg \
     --namespace-name pep-retail-notifications \
     --name pep-retail-hub
   
   # Get connection string
   az notification-hub authorization-rule list-keys \
     --resource-group pep-retail-rg \
     --namespace-name pep-retail-notifications \
     --notification-hub-name pep-retail-hub \
     --name DefaultFullSharedAccessSignature
   ```

2. **Configure WhatsApp Business API**
   - Go to Azure Communication Services
   - Enable WhatsApp Business API
   - Verify your business
   - Connect WhatsApp to Notification Hub

3. **Update .env file**
   ```env
   AZURE_NOTIFICATION_HUB_CONNECTION_STRING=Endpoint=sb://pep-retail-notifications.servicebus.windows.net/;SharedAccessKeyName=DefaultFullSharedAccessSignature;SharedAccessKey=YOUR_KEY_HERE
   AZURE_NOTIFICATION_HUB_NAME=pep-retail-hub
   ADMIN_PHONE_NUMBERS=+919876543210,+919988776655
   ```

4. **Restart the server**
   ```bash
   npm start
   ```

#### Cost Estimate
- **Azure Notification Hub Standard**: ~$10/month
- **WhatsApp Business API**: Usage-based pricing
  - First 1,000 conversations/month: Free
  - Additional conversations: ~$0.005-$0.01 per conversation

---

### Option 2: Use Alternative SMS/WhatsApp Service (Simpler)

#### Twilio WhatsApp
Replace Azure Notification Hub with Twilio:

1. **Sign up for Twilio**
   - Go to https://www.twilio.com/
   - Create account and get WhatsApp sandbox access
   - Get Account SID and Auth Token

2. **Install Twilio SDK**
   ```bash
   npm install twilio
   ```

3. **Create new service file**: `server/services/twilioWhatsapp.js`

4. **Update .env**
   ```env
   TWILIO_ACCOUNT_SID=your_account_sid
   TWILIO_AUTH_TOKEN=your_auth_token
   TWILIO_WHATSAPP_NUMBER=whatsapp:+14155238886
   ```

---

### Option 3: Mock/Simulation Mode (Development Only)

For testing without real WhatsApp integration, create a mock service:

**Benefits:**
- No Azure/Twilio setup needed
- Logs messages to console
- Saves to database for review
- Perfect for development/testing

**Implementation:**
- Messages logged to console
- Stored in mock notification collection
- View in admin dashboard

---

## Current Setup Status

```javascript
// server/services/whatsapp.js (line 21)
console.log('Notification service disabled - Azure Notification Hub not configured');
```

When you try to send messages, you'll see:
```
[Notification] Service not configured. Message: <your message>
{ success: false, message: 'Notification service not configured' }
```

---

## Quick Test (After Configuration)

### Test WhatsApp Notification
```bash
curl -X POST http://localhost:5000/api/admin/notifications/whatsapp \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN" \
  -d '{
    "phoneNumber": "+919876543210",
    "message": "Test WhatsApp message from PEP Retail"
  }'
```

### Expected Response (Configured)
```json
{
  "success": true,
  "trackingId": "abc123...",
  "state": "Enqueued"
}
```

### Current Response (Not Configured)
```json
{
  "success": false,
  "message": "Notification service not configured"
}
```

---

## Recommended Approach

### For Production
→ **Use Azure Notification Hub** (Option 1)
- Enterprise-grade reliability
- Scales automatically
- Integrated with Azure ecosystem

### For Quick Testing
→ **Use Twilio** (Option 2)
- Easy setup (15 minutes)
- Free sandbox for testing
- Production-ready API

### For Development
→ **Use Mock Service** (Option 3)
- No external dependencies
- Instant setup
- Free

---

## Next Steps

**Choose your option and let me know. I can help you:**

1. ✅ Set up Azure Notification Hub (provide Azure credentials)
2. ✅ Implement Twilio integration (quick alternative)
3. ✅ Create mock service for development testing

**What would you like to do?**
