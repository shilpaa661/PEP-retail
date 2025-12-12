# PEP Retail - Azure Deployment Guide

Complete guide to deploy the PEP Retail application to Microsoft Azure.

## Prerequisites

1. **Azure Account**
   - Active Azure subscription
   - Sign up at: https://azure.microsoft.com/free/

2. **Azure CLI**
   - Download: https://aka.ms/installazurecliwindows
   - Verify: `az --version`

3. **Git** (for Git deployment)
   - Download: https://git-scm.com/download/win

4. **Node.js 18+** (local testing)
   - Download: https://nodejs.org/

## Quick Start - Automated Deployment

Run the PowerShell deployment script:

```powershell
cd C:\Users\Shilpa.Akula\PEP-retail
.\deploy-to-azure.ps1
```

The script will:
- ✅ Create Azure resources
- ✅ Configure MongoDB (Cosmos DB or existing)
- ✅ Set up application settings
- ✅ Deploy the application
- ✅ Optional: Deploy WhatsApp microservice

## Manual Deployment Steps

### Step 1: Login to Azure

```powershell
az login
```

### Step 2: Create Resource Group

```powershell
az group create --name pep-retail-rg --location eastus
```

### Step 3: Create Azure Cosmos DB (MongoDB API)

```powershell
# Create Cosmos DB account
az cosmosdb create `
  --name pep-retail-cosmos `
  --resource-group pep-retail-rg `
  --kind MongoDB `
  --server-version 4.2 `
  --default-consistency-level Session

# Get connection string
az cosmosdb keys list `
  --name pep-retail-cosmos `
  --resource-group pep-retail-rg `
  --type connection-strings `
  --query "connectionStrings[0].connectionString" -o tsv
```

### Step 4: Create App Service Plan

```powershell
az appservice plan create `
  --name pep-retail-plan `
  --resource-group pep-retail-rg `
  --location eastus `
  --sku B1 `
  --is-linux
```

### Step 5: Create Web App

```powershell
az webapp create `
  --name pep-retail-app `
  --resource-group pep-retail-rg `
  --plan pep-retail-plan `
  --runtime "NODE:18-lts"
```

### Step 6: Configure Application Settings

```powershell
az webapp config appsettings set `
  --name pep-retail-app `
  --resource-group pep-retail-rg `
  --settings `
    PORT=8080 `
    NODE_ENV=production `
    MONGODB_URI="<your-cosmos-connection-string>" `
    JWT_SECRET="<generate-secure-random-string>" `
    SESSION_SECRET="<generate-secure-random-string>" `
    ADMIN_EMAIL="admin@pepretail.com" `
    ADMIN_PASSWORD="Admin@123" `
    ENABLE_SEEDING=true `
    WEBSITES_PORT=8080
```

### Step 7: Configure Startup Command

```powershell
az webapp config set `
  --name pep-retail-app `
  --resource-group pep-retail-rg `
  --startup-file "npm start"
```

### Step 8: Enable Logging

```powershell
az webapp log config `
  --name pep-retail-app `
  --resource-group pep-retail-rg `
  --application-logging filesystem `
  --detailed-error-messages true `
  --failed-request-tracing true `
  --web-server-logging filesystem
```

## Deployment Methods

### Option 1: Local Git Deployment (Recommended)

```powershell
# Configure local git
az webapp deployment source config-local-git `
  --name pep-retail-app `
  --resource-group pep-retail-rg

# Get git URL
$gitUrl = az webapp deployment source config-local-git `
  --name pep-retail-app `
  --resource-group pep-retail-rg `
  --query url -o tsv

# Add Azure remote and push
git remote add azure $gitUrl
git add .
git commit -m "Deploy to Azure"
git push azure main
```

**Get Deployment Credentials:**
- Azure Portal → App Service → Deployment Center → Local Git/FTPS credentials

### Option 2: ZIP Deployment

```powershell
# Create ZIP package
Compress-Archive -Path * -DestinationPath deploy.zip -Force

# Deploy ZIP
az webapp deployment source config-zip `
  --name pep-retail-app `
  --resource-group pep-retail-rg `
  --src deploy.zip

# Clean up
Remove-Item deploy.zip
```

### Option 3: GitHub Actions

1. Push code to GitHub repository
2. Azure Portal → App Service → Deployment Center
3. Select "GitHub" and authorize
4. Choose repository and branch
5. Azure creates workflow automatically

Sample `.github/workflows/azure-deploy.yml`:

```yaml
name: Deploy to Azure

on:
  push:
    branches: [ main ]

jobs:
  build-and-deploy:
    runs-on: ubuntu-latest
    steps:
    - uses: actions/checkout@v3
    
    - name: Set up Node.js
      uses: actions/setup-node@v3
      with:
        node-version: '18'
        
    - name: Install dependencies
      run: npm ci
      
    - name: Deploy to Azure
      uses: azure/webapps-deploy@v2
      with:
        app-name: pep-retail-app
        publish-profile: ${{ secrets.AZURE_WEBAPP_PUBLISH_PROFILE }}
```

### Option 4: Azure DevOps

1. Create Azure DevOps project
2. Set up CI/CD pipeline
3. Connect to Azure subscription
4. Configure build and release pipelines

## Deploy WhatsApp Microservice

```powershell
# Create web app for microservice
az webapp create `
  --name pep-whatsapp-service `
  --resource-group pep-retail-rg `
  --plan pep-retail-plan `
  --runtime "NODE:18-lts"

# Configure settings
az webapp config appsettings set `
  --name pep-whatsapp-service `
  --resource-group pep-retail-rg `
  --settings `
    PORT=3001 `
    NODE_ENV=production `
    WEBSITES_PORT=3001 `
    API_KEY="<generate-secure-api-key>" `
    AZURE_COMMUNICATION_CONNECTION_STRING="<your-connection-string>" `
    AZURE_WHATSAPP_CHANNEL_ID="<your-channel-id>"

# Deploy code from microservices directory
cd microservices\whatsapp-notification-service
Compress-Archive -Path * -DestinationPath whatsapp-deploy.zip -Force

az webapp deployment source config-zip `
  --name pep-whatsapp-service `
  --resource-group pep-retail-rg `
  --src whatsapp-deploy.zip
```

## Post-Deployment Configuration

### 1. Custom Domain Setup

```powershell
# Add custom domain
az webapp config hostname add `
  --webapp-name pep-retail-app `
  --resource-group pep-retail-rg `
  --hostname www.yourcompany.com

# Bind SSL certificate
az webapp config ssl bind `
  --name pep-retail-app `
  --resource-group pep-retail-rg `
  --certificate-thumbprint <thumbprint> `
  --ssl-type SNI
```

### 2. Configure Scaling

```powershell
# Auto-scale rules
az monitor autoscale create `
  --resource-group pep-retail-rg `
  --resource pep-retail-app `
  --resource-type Microsoft.Web/serverfarms `
  --name autoscale-rules `
  --min-count 1 `
  --max-count 5 `
  --count 1

# Scale based on CPU
az monitor autoscale rule create `
  --resource-group pep-retail-rg `
  --autoscale-name autoscale-rules `
  --condition "Percentage CPU > 70 avg 5m" `
  --scale out 1
```

### 3. Set Up Application Insights

```powershell
# Create Application Insights
az monitor app-insights component create `
  --app pep-retail-insights `
  --location eastus `
  --resource-group pep-retail-rg `
  --application-type web

# Get instrumentation key
$insightsKey = az monitor app-insights component show `
  --app pep-retail-insights `
  --resource-group pep-retail-rg `
  --query instrumentationKey -o tsv

# Add to app settings
az webapp config appsettings set `
  --name pep-retail-app `
  --resource-group pep-retail-rg `
  --settings APPINSIGHTS_INSTRUMENTATIONKEY=$insightsKey
```

### 4. Configure Backup

```powershell
# Create storage account for backups
az storage account create `
  --name pepretailbackups `
  --resource-group pep-retail-rg `
  --location eastus `
  --sku Standard_LRS

# Configure backup
az webapp config backup create `
  --resource-group pep-retail-rg `
  --webapp-name pep-retail-app `
  --backup-name initial-backup `
  --container-url "<storage-container-url-with-sas>"
```

## Monitoring and Troubleshooting

### View Live Logs

```powershell
# Stream logs
az webapp log tail `
  --name pep-retail-app `
  --resource-group pep-retail-rg

# Download logs
az webapp log download `
  --name pep-retail-app `
  --resource-group pep-retail-rg `
  --log-file logs.zip
```

### SSH into Container

```powershell
az webapp ssh `
  --name pep-retail-app `
  --resource-group pep-retail-rg
```

### Check Application Status

```powershell
az webapp show `
  --name pep-retail-app `
  --resource-group pep-retail-rg `
  --query "{name:name, state:state, defaultHostName:defaultHostName}"
```

### Restart Application

```powershell
az webapp restart `
  --name pep-retail-app `
  --resource-group pep-retail-rg
```

## Environment Variables Reference

| Variable | Description | Example |
|----------|-------------|---------|
| `PORT` | Application port | `8080` |
| `NODE_ENV` | Environment | `production` |
| `MONGODB_URI` | MongoDB connection | `mongodb://...` |
| `JWT_SECRET` | JWT signing key | Random 64-char string |
| `SESSION_SECRET` | Session encryption | Random 64-char string |
| `ADMIN_EMAIL` | Default admin email | `admin@pepretail.com` |
| `ADMIN_PASSWORD` | Default admin password | `Admin@123` |
| `ENABLE_SEEDING` | Seed database | `true` |
| `WEBSITES_PORT` | Azure internal port | `8080` |
| `APPINSIGHTS_INSTRUMENTATIONKEY` | App Insights | From Azure portal |

## Security Best Practices

1. **Change Default Credentials**
   ```powershell
   # Update admin password after first login
   az webapp config appsettings set `
     --name pep-retail-app `
     --resource-group pep-retail-rg `
     --settings ADMIN_PASSWORD="<new-secure-password>"
   ```

2. **Use Azure Key Vault**
   ```powershell
   # Create Key Vault
   az keyvault create `
     --name pep-retail-vault `
     --resource-group pep-retail-rg `
     --location eastus
   
   # Store secrets
   az keyvault secret set `
     --vault-name pep-retail-vault `
     --name jwt-secret `
     --value "<your-secret>"
   
   # Reference in app settings
   az webapp config appsettings set `
     --name pep-retail-app `
     --resource-group pep-retail-rg `
     --settings JWT_SECRET="@Microsoft.KeyVault(SecretUri=https://pep-retail-vault.vault.azure.net/secrets/jwt-secret/)"
   ```

3. **Enable HTTPS Only**
   ```powershell
   az webapp update `
     --name pep-retail-app `
     --resource-group pep-retail-rg `
     --https-only true
   ```

4. **Configure CORS**
   ```powershell
   az webapp cors add `
     --name pep-retail-app `
     --resource-group pep-retail-rg `
     --allowed-origins https://yourcompany.com
   ```

## Cost Optimization

### Choose Right Tier

- **Free/Shared**: Development/testing only
- **Basic (B1)**: Small production apps (~$13/month)
- **Standard (S1)**: Production apps with auto-scale (~$70/month)
- **Premium**: High-traffic apps (~$150/month)

### Monitor Costs

```powershell
# View cost analysis
az consumption usage list `
  --start-date 2025-12-01 `
  --end-date 2025-12-31
```

### Set Budget Alerts

Azure Portal → Cost Management → Budgets → Create

## Common Issues and Solutions

### Issue: App won't start

**Check logs:**
```powershell
az webapp log tail --name pep-retail-app --resource-group pep-retail-rg
```

**Common causes:**
- Missing `MONGODB_URI` setting
- Wrong `WEBSITES_PORT` (should be 8080)
- Missing dependencies in `package.json`

### Issue: Database connection fails

**Verify connection string:**
```powershell
az webapp config appsettings list `
  --name pep-retail-app `
  --resource-group pep-retail-rg `
  --query "[?name=='MONGODB_URI'].value" -o tsv
```

**Test Cosmos DB:**
```powershell
az cosmosdb check-name-exists --name pep-retail-cosmos
```

### Issue: Static files not loading

**Check startup command:**
- Should be: `npm start`
- Verify in: App Service → Configuration → General settings

### Issue: Deployment timeout

**Increase timeout:**
```powershell
az webapp config set `
  --name pep-retail-app `
  --resource-group pep-retail-rg `
  --startup-file "npm start" `
  --timeout 600
```

## Clean Up Resources

**Delete everything:**
```powershell
az group delete --name pep-retail-rg --yes --no-wait
```

**Stop app (keep resources):**
```powershell
az webapp stop --name pep-retail-app --resource-group pep-retail-rg
```

## Support and Documentation

- Azure Documentation: https://docs.microsoft.com/azure/
- App Service: https://docs.microsoft.com/azure/app-service/
- Cosmos DB: https://docs.microsoft.com/azure/cosmos-db/
- Azure CLI: https://docs.microsoft.com/cli/azure/

## Next Steps

1. ✅ Deploy application
2. ✅ Configure custom domain
3. ✅ Set up SSL certificate
4. ✅ Enable Application Insights
5. ✅ Configure auto-scaling
6. ✅ Set up backup schedule
7. ✅ Configure alerts
8. ✅ Test application thoroughly
9. ✅ Update DNS records
10. ✅ Go live!

---

For questions or issues, refer to the Azure documentation or contact Azure support.
