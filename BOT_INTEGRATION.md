# Azure Bot Service Integration Guide

## Overview
Your PEP Retail application now has a chatbot that can:
- Check product availability and stock
- Search products by category
- Provide pricing information
- Help with order tracking
- Answer customer questions

## What Was Added

### 1. Bot API Endpoint
**File**: `server/routes/bot.js`
- Handles bot messages and conversations
- Natural language processing for common queries
- Integration with product and order databases
- Returns intelligent responses

### 2. Web Chat Interface
**File**: `client/chatbot.html`
- Beautiful, responsive chat interface
- Real-time message exchange
- Quick action buttons
- Typing indicators
- Mobile-friendly design

### 3. Navigation Link
Updated `client/index.html` to include "💬 Chat" in the navigation menu

## Testing the Bot Locally

1. **Start the server**:
   ```powershell
   npm start
   ```

2. **Open the chat interface**:
   - Navigate to: `http://localhost:5000/client/chatbot.html`
   - Or click "💬 Chat" in the navigation menu

3. **Try these sample queries**:
   - "Is iPhone in stock?"
   - "Show me electronics"
   - "What's the price of MacBook?"
   - "Track my order"
   - "Help"

## Integrating with Azure Bot Service (Free Tier)

### Step 1: Create Azure Bot Resource

1. **Sign in to Azure Portal**: https://portal.azure.com

2. **Create Bot Service**:
   - Click "Create a resource"
   - Search for "Azure Bot"
   - Select "Azure Bot" (Free tier available)
   - Fill in details:
     - **Bot handle**: `pepretail-bot` (unique name)
     - **Subscription**: Your subscription
     - **Resource group**: Use existing or create new
     - **Pricing tier**: **F0 (Free)** - 10,000 messages/month
     - **App type**: Multi-tenant
     - **Microsoft App ID**: Create new

3. **Configure Bot**:
   - After creation, go to "Configuration"
   - Set **Messaging endpoint**: `https://your-server.com/api/bot/messages`
   - Note the **Microsoft App ID** and **App Password**

### Step 2: Update Your Application

Update `.env` file:
```env
# Bot Configuration
MICROSOFT_APP_ID=your-app-id-from-azure
MICROSOFT_APP_PASSWORD=your-app-password-from-azure
```

### Step 3: Enable Channels

In Azure Portal, go to your Bot → "Channels":

**Free Channels Available**:
- ✅ **Web Chat** (already enabled)
- ✅ **Microsoft Teams**
- ✅ **Direct Line** (for custom clients)
- ✅ **Email**
- ✅ **Slack**
- ✅ **Facebook Messenger**
- ✅ **Telegram**

Enable channels you want to use.

### Step 4: Embed Web Chat (Optional)

Get embed code from Azure Portal:
1. Go to Bot → Channels → Web Chat
2. Copy the iframe or JavaScript embed code
3. Add to your website

## Bot Capabilities

### Product Inquiries
```
User: "Is iPhone 13 Pro in stock?"
Bot: "iPhone 13 Pro is in stock. Available quantity: 50. Price: $999.99"
```

### Category Browse
```
User: "Show me electronics"
Bot: "Here are some electronics products:
• iPhone 13 Pro - $999.99
• Samsung Galaxy S21 - $899.99
• MacBook Pro 14" - $1999.99"
```

### Price Checks
```
User: "How much is the MacBook?"
Bot: "MacBook Pro 14": $1999.99 (was $2299.99)"
```

### Order Tracking
```
User: "Track my order"
Bot: "To check your order status, please visit our website and log in..."
```

### Help & Greetings
```
User: "Help"
Bot: "I can assist you with:
• 'Is [product name] in stock?'
• 'Show me electronics products'
• 'What's the price of [product name]?'
• 'Check my order status'"
```

## Enhancing the Bot

### Add Authentication for Order Tracking

Update `server/routes/bot.js` to handle authenticated requests:

```javascript
const jwt = require('jsonwebtoken');

// Verify user token from bot conversation
const verifyUserToken = (token) => {
  try {
    return jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    return null;
  }
};
```

### Add More Intents

Extend the bot to handle:
- Product recommendations
- Add to cart directly from chat
- Check out assistance
- Return/refund queries
- Store hours and location
- Shipping information

### Natural Language Understanding

For advanced NLP, integrate:
- **Azure LUIS** (Language Understanding)
- **Azure Cognitive Services**
- **OpenAI GPT** for conversational AI

Example LUIS integration:
```javascript
const { LuisRecognizer } = require('botbuilder-ai');

const recognizer = new LuisRecognizer({
  applicationId: process.env.LUIS_APP_ID,
  endpointKey: process.env.LUIS_KEY,
  endpoint: process.env.LUIS_ENDPOINT
});
```

## Cost Breakdown (Azure Free Tier)

### Azure Bot Service - F0 (Free)
- ✅ 10,000 messages per month
- ✅ Multiple channels
- ✅ No time limit
- ✅ Perfect for testing and small deployments

### Optional Add-ons (If Needed)
- **LUIS**: 10,000 transactions/month free
- **QnA Maker**: 3 managed documents free
- **Speech Services**: 5 audio hours/month free

## Deployment Options

### 1. Deploy to Azure App Service
```bash
az webapp up --name pepretail-bot --resource-group pepretail-rg
```

### 2. Deploy to Heroku
```bash
heroku create pepretail-bot
git push heroku main
```

### 3. Deploy to Railway
- Connect your GitHub repo
- Auto-deploy on push
- Free tier available

### 4. Use ngrok for Testing
```bash
ngrok http 5000
# Use the https URL as your bot endpoint
```

## Security Best Practices

1. **Validate Bot Framework Messages**:
   - Verify JWT tokens from Azure Bot Framework
   - Use Microsoft App ID/Password authentication

2. **Rate Limiting**:
   - Implement rate limits to prevent abuse
   - Use express-rate-limit package

3. **Input Validation**:
   - Sanitize user inputs
   - Prevent SQL injection in queries

4. **Secure Environment Variables**:
   - Never commit .env files
   - Use Azure Key Vault for production

## Monitoring & Analytics

Track bot usage:
- Message count
- Popular queries
- Response times
- User satisfaction

Add analytics to `bot.js`:
```javascript
const logBotInteraction = async (message, response) => {
  // Log to database or analytics service
  console.log('Bot interaction:', { message, response, timestamp: new Date() });
};
```

## Next Steps

1. ✅ Test locally with the chat interface
2. ⬜ Create Azure Bot Service resource (Free tier)
3. ⬜ Configure messaging endpoint
4. ⬜ Enable desired channels (Teams, Slack, etc.)
5. ⬜ Add authentication for personalized responses
6. ⬜ Integrate LUIS for better NLP (optional)
7. ⬜ Deploy to production
8. ⬜ Monitor and improve based on user feedback

## Support Queries the Bot Can Handle

✅ Product availability
✅ Stock checking
✅ Price inquiries
✅ Category browsing
✅ General help
⚠️ Order tracking (requires login)
❌ Payment processing (security)
❌ Account management (security)

For sensitive operations, always direct users to the authenticated web interface.

---

Your bot is now ready to assist customers 24/7! 🤖
