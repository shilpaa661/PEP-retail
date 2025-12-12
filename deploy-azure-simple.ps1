# Simple Azure Deployment Script for PEP Retail

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "PEP Retail - Azure Deployment" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan

# Configuration
$RESOURCE_GROUP = "pep-retail-rg"
$LOCATION = "eastus"
$APP_NAME = "pep-retail-app-" + (Get-Random -Maximum 9999)
$APP_SERVICE_PLAN = "pep-retail-plan"

Write-Host "`nConfiguration:" -ForegroundColor Yellow
Write-Host "  Resource Group: $RESOURCE_GROUP"
Write-Host "  Location: $LOCATION"
Write-Host "  App Name: $APP_NAME"

# Check Azure CLI
Write-Host "`nStep 1: Checking Azure CLI..." -ForegroundColor Cyan
try {
    az --version | Out-Null
    Write-Host "✓ Azure CLI installed" -ForegroundColor Green
} catch {
    Write-Host "✗ Azure CLI not found" -ForegroundColor Red
    exit 1
}

# Login
Write-Host "`nStep 2: Azure Login..." -ForegroundColor Cyan
az account show 2>$null | Out-Null
if ($LASTEXITCODE -ne 0) {
    Write-Host "Please login to Azure..." -ForegroundColor Yellow
    az login
}

$accountJson = az account show --query "{name:name, id:id}"
$account = $accountJson | ConvertFrom-Json
Write-Host "✓ Logged in" -ForegroundColor Green

# Create Resource Group
Write-Host "`nStep 3: Creating Resource Group..." -ForegroundColor Cyan
az group create --name $RESOURCE_GROUP --location $LOCATION --output none
if ($LASTEXITCODE -eq 0) {
    Write-Host "✓ Resource group created" -ForegroundColor Green
} else {
    Write-Host "✓ Resource group already exists" -ForegroundColor Green
}

# Create App Service Plan
Write-Host "`nStep 4: Creating App Service Plan..." -ForegroundColor Cyan
az appservice plan create `
    --name $APP_SERVICE_PLAN `
    --resource-group $RESOURCE_GROUP `
    --location $LOCATION `
    --sku B1 `
    --is-linux `
    --output none 2>$null

if ($LASTEXITCODE -eq 0) {
    Write-Host "✓ App Service Plan created" -ForegroundColor Green
} else {
    Write-Host "✓ App Service Plan already exists" -ForegroundColor Green
}

# Create Web App
Write-Host "`nStep 5: Creating Web App..." -ForegroundColor Cyan
az webapp create `
    --name $APP_NAME `
    --resource-group $RESOURCE_GROUP `
    --plan $APP_SERVICE_PLAN `
    --runtime "NODE:18-lts" `
    --output none

if ($LASTEXITCODE -eq 0) {
    Write-Host "✓ Web App created: $APP_NAME" -ForegroundColor Green
} else {
    Write-Host "✗ Failed to create Web App" -ForegroundColor Red
    exit 1
}

# Configure App Settings
Write-Host "`nStep 6: Configuring App Settings..." -ForegroundColor Cyan
$JWT_SECRET = -join ((65..90) + (97..122) + (48..57) | Get-Random -Count 64 | ForEach-Object {[char]$_})

az webapp config appsettings set `
    --name $APP_NAME `
    --resource-group $RESOURCE_GROUP `
    --settings `
        PORT=8080 `
        NODE_ENV=production `
        MONGODB_URI="mongodb://localhost:27017/pep-retail" `
        JWT_SECRET=$JWT_SECRET `
        SESSION_SECRET=$JWT_SECRET `
        ADMIN_EMAIL="admin@pepretail.com" `
        ADMIN_PASSWORD="Admin@123" `
        ENABLE_SEEDING=true `
        WEBSITES_PORT=8080 `
    --output none

Write-Host "✓ App settings configured" -ForegroundColor Green

# Configure Startup
Write-Host "`nStep 7: Configuring Startup Command..." -ForegroundColor Cyan
az webapp config set `
    --name $APP_NAME `
    --resource-group $RESOURCE_GROUP `
    --startup-file "npm start" `
    --output none

Write-Host "✓ Startup command configured" -ForegroundColor Green

# Enable Logging
Write-Host "`nStep 8: Enabling Logging..." -ForegroundColor Cyan
az webapp log config `
    --name $APP_NAME `
    --resource-group $RESOURCE_GROUP `
    --application-logging filesystem `
    --detailed-error-messages true `
    --web-server-logging filesystem `
    --output none

Write-Host "✓ Logging enabled" -ForegroundColor Green

# Get Git URL
Write-Host "`nStep 9: Setting up Deployment..." -ForegroundColor Cyan
$gitUrl = az webapp deployment source config-local-git `
    --name $APP_NAME `
    --resource-group $RESOURCE_GROUP `
    --query url -o tsv

Write-Host "✓ Git deployment configured" -ForegroundColor Green

# Summary
Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "Deployment Complete!" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "`nApp Details:" -ForegroundColor Yellow
Write-Host "  Name: $APP_NAME"
Write-Host "  URL: https://$APP_NAME.azurewebsites.net"
Write-Host "  Resource Group: $RESOURCE_GROUP"
Write-Host "`nDeploy your code:" -ForegroundColor Yellow
Write-Host "  git remote add azure $gitUrl"
Write-Host "  git add ."
Write-Host "  git commit -m 'Deploy to Azure'"
Write-Host "  git push azure main"
Write-Host "`n⚠ IMPORTANT: Configure MongoDB connection in Azure Portal" -ForegroundColor Red
Write-Host "  Portal - Resource Group - $APP_NAME - Configuration - MONGODB_URI"
Write-Host "`nView logs:" -ForegroundColor Yellow
Write-Host "  az webapp log tail --name $APP_NAME --resource-group $RESOURCE_GROUP"
Write-Host ""
