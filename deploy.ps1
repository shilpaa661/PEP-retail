# PEP Retail Azure Deployment Script
# Simple deployment to Azure App Service

Write-Host "========================================"
Write-Host "PEP Retail - Azure Deployment"
Write-Host "========================================"

$RESOURCE_GROUP = "pep-retail-rg"
$LOCATION = "eastus"
$APP_NAME = "pep-retail-app-" + (Get-Random -Maximum 9999)
$PLAN_NAME = "pep-retail-plan"

Write-Host ""
Write-Host "Configuration:"
Write-Host "  Resource Group: $RESOURCE_GROUP"
Write-Host "  Location: $LOCATION"
Write-Host "  App Name: $APP_NAME"
Write-Host ""

# Check Azure CLI
Write-Host "Checking Azure CLI..."
$azCheck = Get-Command az -ErrorAction SilentlyContinue
if (-not $azCheck) {
    Write-Host "ERROR: Azure CLI not found"
    exit 1
}
Write-Host "OK - Azure CLI found"
Write-Host ""

# Login check
Write-Host "Checking Azure login..."
az account show 2>$null | Out-Null
if ($LASTEXITCODE -ne 0) {
    Write-Host "Please login..."
    az login
}
Write-Host "OK - Logged in"
Write-Host ""

# Get user email for Owner tag
$ownerEmail = Read-Host "Enter your Neudesic.com email address for Owner tag"

# Create Resource Group
Write-Host "Creating Resource Group..."
az group create --name $RESOURCE_GROUP --location $LOCATION --tags Owner=$ownerEmail --output json | Out-Null
if ($LASTEXITCODE -eq 0) {
    Write-Host "OK - Resource Group created"
} else {
    Write-Host "OK - Resource Group already exists"
}
Write-Host ""

# Create App Service Plan
Write-Host "Creating App Service Plan..."
az appservice plan create --name $PLAN_NAME --resource-group $RESOURCE_GROUP --location $LOCATION --sku F1 --output json | Out-Null
if ($LASTEXITCODE -eq 0) {
    Write-Host "OK - App Service Plan created (Free tier)"
} else {
    Write-Host "OK - App Service Plan already exists"
}
Write-Host ""

# Wait a moment for plan to be ready
Start-Sleep -Seconds 3

# Create Web App
Write-Host "Creating Web App..."
az webapp create --name $APP_NAME --resource-group $RESOURCE_GROUP --plan $PLAN_NAME --runtime "NODE:18-lts" --output none
if ($LASTEXITCODE -ne 0) {
    Write-Host "ERROR: Failed to create Web App"
    exit 1
}
Write-Host "OK - Web App created"
Write-Host ""

# Configure Settings
Write-Host "Configuring App Settings..."
$JWT_SECRET = -join ((65..90) + (97..122) + (48..57) | Get-Random -Count 64 | ForEach-Object {[char]$_})

az webapp config appsettings set --name $APP_NAME --resource-group $RESOURCE_GROUP --settings PORT=8080 NODE_ENV=production MONGODB_URI="mongodb://localhost:27017/pep-retail" JWT_SECRET=$JWT_SECRET SESSION_SECRET=$JWT_SECRET ADMIN_EMAIL="admin@pepretail.com" ADMIN_PASSWORD="Admin@123" ENABLE_SEEDING=true WEBSITES_PORT=8080 --output none

Write-Host "OK - Settings configured"
Write-Host ""

# Configure Startup
Write-Host "Configuring Startup..."
az webapp config set --name $APP_NAME --resource-group $RESOURCE_GROUP --startup-file "npm start" --output none
Write-Host "OK - Startup configured"
Write-Host ""

# Enable Logging
Write-Host "Enabling Logging..."
az webapp log config --name $APP_NAME --resource-group $RESOURCE_GROUP --application-logging filesystem --detailed-error-messages true --web-server-logging filesystem --output none
Write-Host "OK - Logging enabled"
Write-Host ""

# Get Git URL
Write-Host "Getting deployment URL..."
$gitUrl = az webapp deployment source config-local-git --name $APP_NAME --resource-group $RESOURCE_GROUP --query url -o tsv
Write-Host "OK - Deployment configured"
Write-Host ""

# Summary
Write-Host "========================================"
Write-Host "SUCCESS - Deployment Complete!"
Write-Host "========================================"
Write-Host ""
Write-Host "App URL: https://$APP_NAME.azurewebsites.net"
Write-Host ""
Write-Host "To deploy your code:"
Write-Host "  git remote add azure $gitUrl"
Write-Host "  git add ."
Write-Host '  git commit -m "Deploy to Azure"'
Write-Host "  git push azure main"
Write-Host ""
Write-Host "View logs:"
Write-Host "  az webapp log tail --name $APP_NAME --resource-group $RESOURCE_GROUP"
Write-Host ""
Write-Host "IMPORTANT: Configure MongoDB in Azure Portal"
Write-Host "  Go to: $APP_NAME -> Configuration -> MONGODB_URI"
Write-Host ""
