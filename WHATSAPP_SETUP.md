# WhatsApp Stock Notification Setup Guide

This guide explains how to set up WhatsApp notifications for stock alerts using Twilio.

## Prerequisites

- Twilio Account (Free Trial available)
- Admin WhatsApp number for receiving alerts
- Active phone number

## Setup Steps

### 1. Create Twilio Account

1. Go to [Twilio](https://www.twilio.com/try-twilio)
2. Sign up for a free account
3. Verify your email and phone number
4. You'll receive **$15 trial credit**

### 2. Get Twilio Credentials

1. Log in to [Twilio Console](https://console.twilio.com/)
2. Go to **Dashboard**
3. Copy the following:
   - **Account SID** (starts with AC...)
   - **Auth Token** (click to reveal)

### 3. Set Up WhatsApp Sandbox (For Testing)

1. In Twilio Console, go to **Messaging** → **Try it out** → **Send a WhatsApp message**
2. You'll see the **Twilio Sandbox Number**: `whatsapp:+14155238886`
3. **Join the Sandbox**:
   - Open WhatsApp on your phone
   - Send a message to: `+1 415 523 8886`
   - Send the exact code shown (e.g., "join <your-code>")
   - You'll receive confirmation

### 4. Configure Environment Variables

Add the following to your `.env` file:

```env
# Twilio WhatsApp Configuration
TWILIO_ACCOUNT_SID=ACxxxxxxxxxxxxxxxxxxxxxxxxxx
TWILIO_AUTH_TOKEN=your_auth_token_here
TWILIO_WHATSAPP_NUMBER=whatsapp:+14155238886
ADMIN_WHATSAPP_NUMBER=whatsapp:+919876543210
STOCK_THRESHOLD=10
```

**Important**: 
- Replace `TWILIO_ACCOUNT_SID` with your actual Account SID
- Replace `TWILIO_AUTH_TOKEN` with your actual Auth Token
- Replace `ADMIN_WHATSAPP_NUMBER` with your actual WhatsApp number (format: `whatsapp:+[country_code][phone_number]`)
- For India: `whatsapp:+91XXXXXXXXXX`
- For US: `whatsapp:+1XXXXXXXXXX`

### 5. Verify Your Phone Number (Trial Account)

For trial accounts, you can only send messages to **verified numbers**:

1. Go to **Phone Numbers** → **Verified Caller IDs**
2. Click **Add a new Caller ID**
3. Enter your WhatsApp number (without whatsapp: prefix)
4. Verify via SMS/Call

### 6. Test the Integration

#### Method 1: API Endpoint (Manual Trigger)

Send a POST request to test:

```bash
POST http://localhost:5000/api/admin/notifications/low-stock
Authorization: Bearer <admin_jwt_token>
```

#### Method 2: Place an Order

1. Login as customer
2. Add products to cart
3. Place an order that reduces stock below threshold
4. Admin will receive WhatsApp notification automatically

#### Method 3: Custom Message

Send custom WhatsApp message:

```bash
POST http://localhost:5000/api/admin/notifications/whatsapp
Authorization: Bearer <admin_jwt_token>
Content-Type: application/json

{
  "phoneNumber": "+919876543210",
  "message": "This is a test message from PEP Auto Retail!"
}
```

## Notification Types

### 1. Low Stock Alert (Automatic)

Triggered when product stock falls below threshold after order placement:

```
🚨 *Low Stock Alert*

Product: *2024 Toyota Camry*
SKU: TOY-CAM-2024-BLK
Current Stock: 8
Threshold: 10

⚠️ Please reorder inventory immediately!
```

### 2. Out of Stock Alert (Automatic)

Triggered when product stock reaches 0:

```
❌ *OUT OF STOCK ALERT*

Product: *Michelin Pilot Sport 4S Tires*
SKU: MICH-PS4S-SET4
Stock: 0

🛑 This item is now unavailable for purchase!
```

### 3. Low Stock Summary (Manual)

Admin can manually trigger a summary of all low stock items:

```
📊 *Daily Low Stock Summary*

3 product(s) below threshold:

1. 2024 Toyota Camry
   Stock: 8
   SKU: TOY-CAM-2024-BLK

2. Bose Car Audio System
   Stock: 5
   SKU: BOSE-9SPK-SYS

3. Premium Leather Seat Covers
   Stock: 9
   SKU: SEAT-CVR-LEATH-BLK

Please review inventory levels.
```

## API Endpoints

### 1. Check and Send Low Stock Alerts

**Endpoint**: `POST /api/admin/notifications/low-stock`

**Headers**:
```
Authorization: Bearer <admin_jwt_token>
```

**Response**:
```json
{
  "message": "Stock notifications sent",
  "lowStock": 3,
  "outOfStock": 1,
  "results": [
    {
      "product": "Product Name",
      "type": "out_of_stock",
      "success": true,
      "messageSid": "SM..."
    }
  ]
}
```

### 2. Send Custom WhatsApp Message

**Endpoint**: `POST /api/admin/notifications/whatsapp`

**Headers**:
```
Authorization: Bearer <admin_jwt_token>
Content-Type: application/json
```

**Body**:
```json
{
  "phoneNumber": "+919876543210",
  "message": "Your custom message here"
}
```

**Response**:
```json
{
  "success": true,
  "messageSid": "SM..."
}
```

## Production Setup (Beyond Trial)

### 1. Upgrade Twilio Account

- Add payment method to Twilio account
- Purchase a dedicated WhatsApp Business number

### 2. WhatsApp Business API

For production use:

1. Apply for **WhatsApp Business API** access
2. Get your business verified
3. Create message templates (required for customer notifications)
4. Update `TWILIO_WHATSAPP_NUMBER` to your business number

### 3. Message Templates

For customer notifications (order confirmations, updates):

1. Go to Twilio Console → **Messaging** → **WhatsApp** → **Senders**
2. Create approved message templates
3. Templates must follow WhatsApp policies
4. Wait for approval (24-48 hours)

## Advanced Features

### Send Order Confirmations to Customers

Update orders route to send customer notifications:

```javascript
// After order is created
const customer = await Customer.findById(req.userId);
if (customer.phone) {
  await whatsappService.sendOrderConfirmation(customer.phone, order);
}
```

### Send Order Status Updates

When updating order status:

```javascript
const customer = await Customer.findById(order.customer);
if (customer.phone) {
  await whatsappService.sendOrderStatusUpdate(customer.phone, order);
}
```

## Troubleshooting

### Messages Not Sending

1. **Check credentials**: Verify Account SID and Auth Token
2. **Sandbox joined**: Ensure you've joined the Twilio sandbox
3. **Phone format**: Use `whatsapp:+[country_code][number]` format
4. **Trial limits**: Verify destination number is verified
5. **Check logs**: Look for error messages in console

### "Not a WhatsApp User" Error

- Ensure the phone number has WhatsApp installed
- Verify the number is correct
- For sandbox, ensure you've sent the join code

### Trial Account Limitations

- Can only send to verified numbers
- Limited to 10-20 verified numbers
- Cannot send to unverified international numbers
- $15 credit included

### Rate Limits

- Sandbox: 100 messages per hour
- Production: Higher limits based on account tier

## Cost Estimate (Production)

- **WhatsApp messages**: ~$0.005 per message
- **Monthly estimate** for 1000 notifications: ~$5
- No inbound message charges for notifications

## Phone Number Format Examples

- **India**: `whatsapp:+919876543210`
- **USA**: `whatsapp:+14155551234`
- **UK**: `whatsapp:+447700123456`
- **UAE**: `whatsapp:+971501234567`

## Security Best Practices

1. **Never commit credentials**: Keep `.env` in `.gitignore`
2. **Use environment variables**: Don't hardcode tokens
3. **Rotate tokens**: Change Auth Token periodically
4. **Monitor usage**: Set up Twilio usage alerts
5. **Verify admin**: Only authenticated admins can trigger notifications

## Monitoring

Check Twilio Console for:
- Message delivery status
- Failed messages
- Usage statistics
- Cost tracking

## Support

- [Twilio WhatsApp Docs](https://www.twilio.com/docs/whatsapp)
- [Twilio Support](https://support.twilio.com)
- [WhatsApp Business Policy](https://www.whatsapp.com/legal/business-policy)

## Additional Resources

- [Twilio Node.js SDK](https://www.twilio.com/docs/libraries/node)
- [WhatsApp Sandbox Guide](https://www.twilio.com/docs/whatsapp/sandbox)
- [Message Templates](https://www.twilio.com/docs/whatsapp/tutorial/send-whatsapp-notification-messages-templates)
