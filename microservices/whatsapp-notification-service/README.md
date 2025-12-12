# WhatsApp Notification Microservice

A standalone microservice for sending WhatsApp notifications using Azure Communication Services.

## Features

- ✅ Send individual WhatsApp messages
- ✅ Bulk notification sending
- ✅ Order status notifications
- ✅ Low stock alerts
- ✅ Template message support
- ✅ API key authentication
- ✅ Health check endpoints
- ✅ Docker support
- ✅ Azure App Service ready

## Prerequisites

1. **Azure Communication Services Account**
   - Create an Azure Communication Services resource
   - Get your connection string
   - Set up WhatsApp Business Channel

2. **WhatsApp Business Account**
   - Register a WhatsApp Business account
   - Connect it to Azure Communication Services

## Local Development Setup

1. Install dependencies:
```bash
cd microservices/whatsapp-notification-service
npm install
```

2. Create `.env` file:
```bash
cp .env.example .env
```

3. Configure environment variables in `.env`:
```
PORT=3001
AZURE_COMMUNICATION_CONNECTION_STRING=your_connection_string
AZURE_WHATSAPP_CHANNEL_ID=your_channel_id
API_KEY=your_secure_api_key
WHATSAPP_SENDER_PHONE=+1234567890
```

4. Start the service:
```bash
npm start
# or for development
npm run dev
```

## API Endpoints

### Health Check
```
GET /api/health
GET /api/health/ready
```

### Send Notification
```
POST /api/notifications/send
Headers: x-api-key: YOUR_API_KEY
Body:
{
  "phone": "+1234567890",
  "message": "Your notification message"
}
```

### Send Order Update
```
POST /api/notifications/order-update
Headers: x-api-key: YOUR_API_KEY
Body:
{
  "phone": "+1234567890",
  "orderNumber": "ORD-123-456",
  "status": "shipped",
  "trackingNumber": "TRACK123"
}
```

### Send Low Stock Alert
```
POST /api/notifications/low-stock
Headers: x-api-key: YOUR_API_KEY
Body:
{
  "phone": "+1234567890",
  "products": [
    {
      "name": "Product Name",
      "stock": 5,
      "sku": "SKU-123"
    }
  ]
}
```

### Send Bulk Notifications
```
POST /api/notifications/send-bulk
Headers: x-api-key: YOUR_API_KEY
Body:
{
  "notifications": [
    {
      "phone": "+1234567890",
      "message": "Message 1"
    },
    {
      "phone": "+0987654321",
      "message": "Message 2"
    }
  ]
}
```

## Deploy to Azure App Service

### Method 1: Azure Portal

1. Create a new App Service in Azure Portal
2. Configure deployment:
   - Runtime: Node.js 18 LTS
   - Region: Choose your region
3. Configure Application Settings:
   - Add all environment variables from `.env`
4. Deploy code:
   - Use Git deployment
   - Or upload ZIP deployment package

### Method 2: Azure CLI

```bash
# Login to Azure
az login

# Create resource group
az group create --name whatsapp-service-rg --location eastus

# Create App Service plan
az appservice plan create \
  --name whatsapp-service-plan \
  --resource-group whatsapp-service-rg \
  --sku B1 \
  --is-linux

# Create web app
az webapp create \
  --name pep-whatsapp-service \
  --resource-group whatsapp-service-rg \
  --plan whatsapp-service-plan \
  --runtime "NODE:18-lts"

# Configure app settings
az webapp config appsettings set \
  --name pep-whatsapp-service \
  --resource-group whatsapp-service-rg \
  --settings \
    PORT=3001 \
    NODE_ENV=production \
    AZURE_COMMUNICATION_CONNECTION_STRING="your_connection_string" \
    AZURE_WHATSAPP_CHANNEL_ID="your_channel_id" \
    API_KEY="your_secure_api_key" \
    WHATSAPP_SENDER_PHONE="+1234567890"

# Deploy code
cd microservices/whatsapp-notification-service
zip -r deploy.zip .
az webapp deployment source config-zip \
  --name pep-whatsapp-service \
  --resource-group whatsapp-service-rg \
  --src deploy.zip
```

### Method 3: Docker Container

```bash
# Build Docker image
docker build -t whatsapp-notification-service .

# Run locally
docker run -p 3001:3001 \
  -e AZURE_COMMUNICATION_CONNECTION_STRING="your_string" \
  -e AZURE_WHATSAPP_CHANNEL_ID="your_id" \
  -e API_KEY="your_key" \
  whatsapp-notification-service

# Deploy to Azure Container Registry
az acr create --resource-group whatsapp-service-rg \
  --name pepwhatsappregistry --sku Basic

az acr login --name pepwhatsappregistry

docker tag whatsapp-notification-service \
  pepwhatsappregistry.azurecr.io/whatsapp-service:latest

docker push pepwhatsappregistry.azurecr.io/whatsapp-service:latest

# Create container app
az webapp create \
  --name pep-whatsapp-service \
  --resource-group whatsapp-service-rg \
  --plan whatsapp-service-plan \
  --deployment-container-image-name \
    pepwhatsappregistry.azurecr.io/whatsapp-service:latest
```

## Azure Setup Steps

### 1. Create Azure Communication Services

1. Go to Azure Portal
2. Search for "Communication Services"
3. Click "Create"
4. Fill in details:
   - Resource group: Create new or use existing
   - Name: pep-retail-communications
   - Region: Your preferred region
5. Click "Review + Create"
6. Copy the connection string from Keys section

### 2. Set Up WhatsApp Channel

1. In your Communication Services resource
2. Go to "Channels" → "WhatsApp"
3. Follow setup wizard:
   - Connect Facebook Business Manager
   - Register phone number
   - Complete verification
4. Copy Channel ID

### 3. Configure Environment Variables

Add these in Azure App Service Configuration:

- `AZURE_COMMUNICATION_CONNECTION_STRING`: From step 1
- `AZURE_WHATSAPP_CHANNEL_ID`: From step 2
- `API_KEY`: Generate secure random key
- `WHATSAPP_SENDER_PHONE`: Your WhatsApp Business number
- `PORT`: 3001
- `NODE_ENV`: production

## Integrate with Main Application

Update your main PEP-retail application to call this microservice:

```javascript
// In server/services/whatsapp.js
const axios = require('axios');

const WHATSAPP_SERVICE_URL = process.env.WHATSAPP_SERVICE_URL || 'http://localhost:3001';
const WHATSAPP_API_KEY = process.env.WHATSAPP_API_KEY;

async function sendOrderNotification(phone, orderNumber, status) {
  try {
    const response = await axios.post(
      `${WHATSAPP_SERVICE_URL}/api/notifications/order-update`,
      { phone, orderNumber, status },
      { headers: { 'x-api-key': WHATSAPP_API_KEY } }
    );
    return response.data;
  } catch (error) {
    console.error('WhatsApp notification error:', error.message);
    return null;
  }
}
```

## Monitoring

- View logs in Azure Portal: App Service → Log stream
- Set up Application Insights for detailed monitoring
- Configure alerts for failures

## Security

- API key authentication required for all notification endpoints
- HTTPS enforced in production
- Connection strings stored securely in Azure Key Vault (recommended)

## Cost Optimization

- Use Basic tier (B1) for development/testing
- Scale to Standard tier for production
- Monitor WhatsApp message costs in Azure Communication Services

## Support

For issues or questions, refer to:
- [Azure Communication Services Documentation](https://docs.microsoft.com/azure/communication-services/)
- [Azure App Service Documentation](https://docs.microsoft.com/azure/app-service/)
