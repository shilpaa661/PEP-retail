# Quick Start: Stock Threshold & WhatsApp Notifications

## Overview
The system automatically monitors stock levels and sends WhatsApp alerts when inventory falls below the configured threshold.

## Features

### 1. **Stock Threshold Setting**
- Default threshold: **10 units**
- Configurable through Admin Dashboard → Settings
- Stored in `localStorage` for persistence

### 2. **WhatsApp Notification Icon**
- Green WhatsApp icon visible in Admin Dashboard
- Located next to "Low Stock Alert" section
- Indicates notification system is active

### 3. **Send Stock Alerts Button**
- Green WhatsApp button in dashboard header
- One-click to send all low stock notifications
- Shows count of alerts sent

## How to Use

### Step 1: Configure Stock Threshold

1. Login to **Admin Dashboard** (http://localhost:5000/admin.html)
2. Click **⚙️ Settings** button (top right)
3. Set **Low Stock Threshold** (e.g., 10)
4. Enter **Admin WhatsApp Number** (format: `+919876543210`)
5. Enable **automatic WhatsApp notifications** (optional)
6. Click **Save Settings**

### Step 2: Configure Twilio WhatsApp

Update `.env` file:

```env
# Twilio WhatsApp Configuration
TWILIO_ACCOUNT_SID=ACxxxxxxxxxxxxxxxxxx
TWILIO_AUTH_TOKEN=your_auth_token_here
TWILIO_WHATSAPP_NUMBER=whatsapp:+14155238886
ADMIN_WHATSAPP_NUMBER=whatsapp:+919876543210
STOCK_THRESHOLD=10
```

### Step 3: Join Twilio Sandbox

1. Open WhatsApp on your phone
2. Send message to: `+1 415 523 8886`
3. Send the join code: `join <your-code>`
4. Wait for confirmation

### Step 4: Test Notifications

**Manual Test:**
1. Go to Admin Dashboard
2. Click **Send Stock Alerts** button (green WhatsApp button)
3. Check your WhatsApp for notifications

**Automatic Test:**
1. Place an order that reduces stock below threshold
2. WhatsApp alert sent automatically
3. Check admin WhatsApp for notification

## Notification Types

### 🚨 Low Stock Alert
Triggered when stock falls below threshold:
```
🚨 *Low Stock Alert*

Product: *2024 Toyota Camry*
SKU: TOY-CAM-2024-BLK
Current Stock: 8
Threshold: 10

⚠️ Please reorder inventory immediately!
```

### ❌ Out of Stock Alert
Triggered when stock reaches 0:
```
❌ *OUT OF STOCK ALERT*

Product: *Michelin Pilot Sport 4S Tires*
SKU: MICH-PS4S-SET4
Stock: 0

🛑 This item is now unavailable for purchase!
```

### 📊 Low Stock Summary
Manual summary of all low stock items:
```
📊 *Daily Low Stock Summary*

3 product(s) below threshold:

1. 2024 Toyota Camry
   Stock: 8
   SKU: TOY-CAM-2024-BLK

2. Bose Car Audio System
   Stock: 5
   SKU: BOSE-9SPK-SYS

Please review inventory levels.
```

## API Endpoints

### Send Low Stock Alerts
```
POST http://localhost:5000/api/admin/notifications/low-stock
Authorization: Bearer <admin_jwt_token>

Response:
{
  "message": "Stock notifications sent",
  "lowStock": 3,
  "outOfStock": 1
}
```

### Send Custom WhatsApp Message
```
POST http://localhost:5000/api/admin/notifications/whatsapp
Authorization: Bearer <admin_jwt_token>
Content-Type: application/json

{
  "phoneNumber": "+919876543210",
  "message": "Test message"
}
```

## Visual Indicators

### WhatsApp Icon (Dashboard)
- **Location**: Next to "Low Stock Alert" heading
- **Color**: Green (#25D366)
- **Meaning**: Notifications are enabled
- **Animation**: Pulsing effect

### Send Alerts Button
- **Style**: Green gradient background
- **Icon**: WhatsApp logo
- **Text**: "Send Stock Alerts"
- **Location**: Dashboard header (top right)

## Troubleshooting

### Button Shows "Sending..." Forever
- Check server is running
- Verify Twilio credentials in `.env`
- Check browser console for errors

### No WhatsApp Received
1. Verify phone number format: `whatsapp:+[country_code][number]`
2. Ensure you've joined Twilio sandbox
3. Check phone number is verified (trial account)
4. Review server logs for errors

### Settings Not Saving
- Settings stored in `localStorage`
- Check browser console
- Clear cache and try again

## Configuration Files

### Environment Variables (.env)
```env
STOCK_THRESHOLD=10                              # Threshold for alerts
ADMIN_WHATSAPP_NUMBER=whatsapp:+919876543210   # Admin's WhatsApp
TWILIO_ACCOUNT_SID=ACxxxxxxxx                  # Your Twilio SID
TWILIO_AUTH_TOKEN=xxxxxxxx                     # Your Auth Token
```

### Admin Settings (localStorage)
```javascript
{
  "stockThreshold": 10,
  "adminPhone": "+919876543210",
  "autoNotifications": true
}
```

## Testing Checklist

- [ ] Twilio credentials configured
- [ ] Joined WhatsApp sandbox
- [ ] Stock threshold set in settings
- [ ] Admin phone number saved
- [ ] Manual alert test successful
- [ ] Automatic alert triggers on order
- [ ] WhatsApp icon visible in dashboard
- [ ] Send button works correctly

## Production Setup

For production use:
1. Upgrade Twilio account
2. Get WhatsApp Business API access
3. Create message templates
4. Update to business WhatsApp number
5. Remove sandbox number

## Support Documentation

- Full Setup: `WHATSAPP_SETUP.md`
- Azure Logging: `AZURE_LOGGING_SETUP.md`
- API Documentation: See route files in `server/routes/`

## Cost Estimate

- **Sandbox**: FREE
- **Production**: ~$0.005 per message
- **Monthly** (100 alerts): ~$0.50

## Security

- Admin authentication required
- JWT token validation
- Environment variables for sensitive data
- No credentials in code
