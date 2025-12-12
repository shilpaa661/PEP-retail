# Twilio WhatsApp Setup Guide

## Send Real WhatsApp Messages with Twilio

Follow these steps to send actual WhatsApp messages to **+918978018084**:

---

## Step 1: Create Twilio Account

1. Go to: **https://www.twilio.com/try-twilio**
2. Click **"Sign up for free"**
3. Fill in your details:
   - Email
   - Password
   - Phone number for verification
4. Verify your email and phone number

---

## Step 2: Get Twilio Credentials

1. **Login to Twilio Console**: https://console.twilio.com
2. You'll see your dashboard with:
   - **Account SID** (looks like: `ACxxxxxxxxxxxxxxxxxxxxxxxxxx`)
   - **Auth Token** (click to reveal)
3. **Copy both values** - you'll need them

---

## Step 3: Enable WhatsApp Sandbox

Since you're testing, use Twilio's WhatsApp Sandbox:

1. In Twilio Console, go to: **Messaging → Try it Out → Send a WhatsApp message**
2. Or visit: https://console.twilio.com/us1/develop/sms/try-it-out/whatsapp-learn
3. You'll see:
   - **Twilio Sandbox Number**: `+1 415 523 8886`
   - **Join Code**: Something like `join <word>-<word>`
4. **From your WhatsApp** (number: **+918978018084**):
   - Send a WhatsApp message to: **+1 415 523 8886**
   - Message content: `join <word>-<word>` (use the exact code shown in console)
   - Example: `join butter-tree`
5. You'll receive a confirmation message from Twilio

---

## Step 4: Update Your .env File

Open `c:\Users\Shilpa.Akula\PEP-retail\.env` and update:

```env
# WhatsApp Configuration
WHATSAPP_MODE=twilio

# Twilio WhatsApp Configuration
TWILIO_ACCOUNT_SID=ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
TWILIO_AUTH_TOKEN=your_auth_token_here
TWILIO_WHATSAPP_NUMBER=whatsapp:+14155238886

# Admin phone (already set)
ADMIN_PHONE_NUMBERS=+918978018084
```

**Replace:**
- `ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx` → Your Account SID from Step 2
- `your_auth_token_here` → Your Auth Token from Step 2

---

## Step 5: Restart Server

```powershell
# Stop current server
Get-Process | Where-Object {$_.ProcessName -eq "node"} | Stop-Process -Force

# Start server
npm start
```

---

## Step 6: Test WhatsApp Messages

The server will automatically send a test message on startup to **+918978018084**.

**You should receive:**
```
🎉 PEP Retail System Started!

Server is running on port 5000
Time: [current time]
Mode: twilio
Environment: development

✅ All systems operational!
```

**Additional tests:**
1. Go to: http://localhost:5000/admin.html
2. Login: `admin@pepretail.com` / `Admin@123`
3. Click **"Send Low Stock Alerts"** button
4. You'll receive inventory alerts on WhatsApp

---

## Important Notes

### Twilio Sandbox Limitations
- **Free trial**: Limited messages, sandbox only
- **Must join sandbox**: Each recipient must send the join code first
- **Expires after 3 days**: Recipients need to rejoin if inactive

### For Production Use
1. **Apply for WhatsApp Business Account**:
   - Go to: Twilio Console → Messaging → WhatsApp senders
   - Click "Request Access to WhatsApp"
   - Fill business details and submit
   - Wait for Meta/WhatsApp approval (1-2 weeks)

2. **Get Your Own WhatsApp Number**:
   - After approval, you'll get a dedicated WhatsApp Business number
   - Update `TWILIO_WHATSAPP_NUMBER` in .env
   - No sandbox join required for recipients

3. **Pricing**:
   - Check: https://www.twilio.com/whatsapp/pricing
   - Approximately $0.005 - $0.02 per message (varies by country)

---

## Troubleshooting

### Error: "Twilio credentials not configured"
- Make sure `TWILIO_ACCOUNT_SID` and `TWILIO_AUTH_TOKEN` are set in .env
- Restart server after updating .env

### Error: "Unable to create record"
- Make sure you've joined the Twilio sandbox first
- Send `join <code>` to +1 415 523 8886 from +918978018084

### Not receiving messages
1. Check your WhatsApp is connected to **+918978018084**
2. Verify you joined the sandbox (check for confirmation message)
3. Check server logs for error messages
4. Verify `ADMIN_PHONE_NUMBERS=+918978018084` in .env

---

## Alternative Services

If Twilio doesn't work, you can use:

1. **Vonage (Nexmo)**: https://vonage.com/communications-apis/messages/
2. **MessageBird**: https://messagebird.com/whatsapp-business
3. **Infobip**: https://www.infobip.com/whatsapp-business-messaging

---

## Current Status

- ✅ Twilio SDK installed
- ✅ Service code created
- ✅ Phone number configured: +918978018084
- ⏳ **Next**: Get Twilio credentials and update .env
- ⏳ **Then**: Join WhatsApp sandbox
- ⏳ **Finally**: Restart server and receive messages!

---

## Quick Start Commands

```powershell
# 1. Update .env with Twilio credentials
notepad .env

# 2. Join WhatsApp sandbox (from your phone)
# Send WhatsApp to: +1 415 523 8886
# Message: join <your-code>

# 3. Restart server
npm start

# 4. Watch for messages on your phone!
```

---

**Need help?** Check Twilio docs: https://www.twilio.com/docs/whatsapp
