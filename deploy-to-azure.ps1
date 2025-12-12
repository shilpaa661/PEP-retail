# PEP Retail - Azure Deployment Script
# Run this script to deploy the entire application to Azure

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "PEP Retail - Azure Deployment Script" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Configuration Variables
$RESOURCE_GROUP = "pep-retail-rg"
$LOCATION = "eastus"
$APP_NAME = "pep-retail-app"
$APP_SERVICE_PLAN = "pep-retail-plan"
$MONGODB_CONNECTION = ""  # Will be set from user input or Azure Cosmos DB
$WHATSAPP_SERVICE_NAME = "pep-whatsapp-service"

# Check if Azure CLI is installed
Write-Host "Checking Azure CLI installation..." -ForegroundColor Yellow
try {
    $azVersion = az --version 2>$null
    if ($LASTEXITCODE -ne 0) {
        throw "Azure CLI not found"
    }
    Write-Host "✓ Azure CLI is installed" -ForegroundColor Green
} catch {
    Write-Host "✗ Azure CLI is not installed" -ForegroundColor Red
    Write-Host "Please install Azure CLI from: https://aka.ms/installazurecliwindows" -ForegroundColor Yellow
    exit 1
}

# Login to Azure
Write-Host "`nLogging in to Azure..." -ForegroundColor Yellow
az account show 2>$null
if ($LASTEXITCODE -ne 0) {
    Write-Host "Not logged in. Opening browser for authentication..." -ForegroundColor Yellow
    az login
    if ($LASTEXITCODE -ne 0) {
        Write-Host "✗ Login failed" -ForegroundColor Red
        exit 1
    }
}
Write-Host "✓ Logged in to Azure" -ForegroundColor Green

# Display current subscription
$subscription = az account show --query "{name:name, id:id}" -o json | ConvertFrom-Json
Write-Host "`nCurrent Subscription:" -ForegroundColor Cyan
Write-Host "  Name: $($subscription.name)"
Write-Host "  ID: $($subscription.id)"

$confirm = Read-Host "`nDo you want to continue with this subscription? (Y/n)"
if ($confirm -eq 'n' -or $confirm -eq 'N') {
    Write-Host "Listing available subscriptions..." -ForegroundColor Yellow
    az account list --output table
    $subId = Read-Host "`nEnter subscription ID to use"
    az account set --subscription $subId
    Write-Host "✓ Subscription changed" -ForegroundColor Green
}

# Create Resource Group
Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "Step 1: Creating Resource Group" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan

$rgExists = az group exists --name $RESOURCE_GROUP
if ($rgExists -eq "true") {
    Write-Host "✓ Resource group '$RESOURCE_GROUP' already exists" -ForegroundColor Green
} else {
    Write-Host "Creating resource group '$RESOURCE_GROUP' in '$LOCATION'..." -ForegroundColor Yellow
    az group create --name $RESOURCE_GROUP --location $LOCATION --output none
    if ($LASTEXITCODE -eq 0) {
        Write-Host "✓ Resource group created successfully" -ForegroundColor Green
    } else {
        Write-Host "✗ Failed to create resource group" -ForegroundColor Red
        exit 1
    }
}

# MongoDB Setup
Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "Step 2: MongoDB Configuration" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan

Write-Host "`nChoose MongoDB option:" -ForegroundColor Yellow
Write-Host "1. Use existing MongoDB connection string"
Write-Host "2. Create new Azure Cosmos DB for MongoDB (Recommended)"
Write-Host "3. Skip (configure later in Azure Portal)"

$mongoChoice = Read-Host "`nEnter choice (1-3)"

switch ($mongoChoice) {
    "1" {
        $MONGODB_CONNECTION = Read-Host "Enter MongoDB connection string"
        Write-Host "✓ MongoDB connection string configured" -ForegroundColor Green
    }
    "2" {
        $COSMOS_ACCOUNT = "pep-retail-cosmos-" + (Get-Random -Maximum 9999)
        Write-Host "`nCreating Azure Cosmos DB account (this may take 5-10 minutes)..." -ForegroundColor Yellow
        
        az cosmosdb create `
            --name $COSMOS_ACCOUNT `
            --resource-group $RESOURCE_GROUP `
            --kind MongoDB `
            --server-version 4.2 `
            --default-consistency-level Session `
            --locations regionName=$LOCATION failoverPriority=0 isZoneRedundant=False `
            --output none
        
        if ($LASTEXITCODE -eq 0) {
            Write-Host "✓ Cosmos DB account created" -ForegroundColor Green
            
            # Get connection string
            $MONGODB_CONNECTION = az cosmosdb keys list `
                --name $COSMOS_ACCOUNT `
                --resource-group $RESOURCE_GROUP `
                --type connection-strings `
                --query "connectionStrings[0].connectionString" -o tsv
            
            Write-Host "✓ MongoDB connection string retrieved" -ForegroundColor Green
        } else {
            Write-Host "✗ Failed to create Cosmos DB" -ForegroundColor Red
            Write-Host "You can configure MongoDB later in Azure Portal" -ForegroundColor Yellow
        }
    }
    "3" {
        Write-Host "⚠ Skipping MongoDB configuration - you'll need to configure this in Azure Portal" -ForegroundColor Yellow
        $MONGODB_CONNECTION = "mongodb://localhost:27017/pep-retail"
    }
    default {
        Write-Host "Invalid choice. Using default local MongoDB" -ForegroundColor Yellow
        $MONGODB_CONNECTION = "mongodb://localhost:27017/pep-retail"
    }
}

# Create App Service Plan
Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "Step 3: Creating App Service Plan" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan

$planExists = az appservice plan show --name $APP_SERVICE_PLAN --resource-group $RESOURCE_GROUP 2>$null
if ($LASTEXITCODE -eq 0) {
    Write-Host "✓ App Service Plan '$APP_SERVICE_PLAN' already exists" -ForegroundColor Green
} else {
    Write-Host "Creating App Service Plan '$APP_SERVICE_PLAN'..." -ForegroundColor Yellow
    az appservice plan create `
        --name $APP_SERVICE_PLAN `
        --resource-group $RESOURCE_GROUP `
        --location $LOCATION `
        --sku B1 `
        --is-linux `
        --output none
    
    if ($LASTEXITCODE -eq 0) {
        Write-Host "✓ App Service Plan created successfully" -ForegroundColor Green
    } else {
        Write-Host "✗ Failed to create App Service Plan" -ForegroundColor Red
        exit 1
    }
}

# Create Main Web App
Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "Step 4: Creating Main Web App" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan

$appExists = az webapp show --name $APP_NAME --resource-group $RESOURCE_GROUP 2>$null
if ($LASTEXITCODE -eq 0) {
    Write-Host "✓ Web App '$APP_NAME' already exists" -ForegroundColor Green
} else {
    Write-Host "Creating Web App '$APP_NAME'..." -ForegroundColor Yellow
    az webapp create `
        --name $APP_NAME `
        --resource-group $RESOURCE_GROUP `
        --plan $APP_SERVICE_PLAN `
        --runtime "NODE:18-lts" `
        --output none
    
    if ($LASTEXITCODE -eq 0) {
        Write-Host "✓ Web App created successfully" -ForegroundColor Green
    } else {
        Write-Host "✗ Failed to create Web App" -ForegroundColor Red
        exit 1
    }
}

# Configure App Settings
Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "Step 5: Configuring Application Settings" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan

Write-Host "Configuring environment variables..." -ForegroundColor Yellow

# Generate JWT secret
$JWT_SECRET = -join ((65..90) + (97..122) + (48..57) | Get-Random -Count 64 | ForEach-Object {[char]$_})

az webapp config appsettings set `
    --name $APP_NAME `
    --resource-group $RESOURCE_GROUP `
    --settings `
        PORT=8080 `
        NODE_ENV=production `
        MONGODB_URI="$MONGODB_CONNECTION" `
        JWT_SECRET="$JWT_SECRET" `
        SESSION_SECRET="$JWT_SECRET" `
        ADMIN_EMAIL="admin@pepretail.com" `
        ADMIN_PASSWORD="Admin@123" `
        ENABLE_SEEDING=true `
        WEBSITES_PORT=8080 `
    --output none

if ($LASTEXITCODE -eq 0) {
    Write-Host "✓ Application settings configured" -ForegroundColor Green
} else {
    Write-Host "✗ Failed to configure settings" -ForegroundColor Red
}

# Configure startup command
Write-Host "Setting startup command..." -ForegroundColor Yellow
az webapp config set `
    --name $APP_NAME `
    --resource-group $RESOURCE_GROUP `
    --startup-file "npm start" `
    --output none

# Enable logging
Write-Host "Enabling application logging..." -ForegroundColor Yellow
az webapp log config `
    --name $APP_NAME `
    --resource-group $RESOURCE_GROUP `
    --application-logging filesystem `
    --detailed-error-messages true `
    --failed-request-tracing true `
    --web-server-logging filesystem `
    --output none

Write-Host "✓ Logging enabled" -ForegroundColor Green

# Deploy WhatsApp Microservice (Optional)
Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "Step 6: WhatsApp Notification Service" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan

$deployWhatsApp = Read-Host "Do you want to deploy WhatsApp notification microservice? (y/N)"
if ($deployWhatsApp -eq 'y' -or $deployWhatsApp -eq 'Y') {
    Write-Host "Creating WhatsApp notification service..." -ForegroundColor Yellow
    
    az webapp create `
        --name $WHATSAPP_SERVICE_NAME `
        --resource-group $RESOURCE_GROUP `
        --plan $APP_SERVICE_PLAN `
        --runtime "NODE:18-lts" `
        --output none
    
    if ($LASTEXITCODE -eq 0) {
        Write-Host "✓ WhatsApp service created" -ForegroundColor Green
        
        # Configure WhatsApp service settings
        az webapp config appsettings set `
            --name $WHATSAPP_SERVICE_NAME `
            --resource-group $RESOURCE_GROUP `
            --settings `
                PORT=3001 `
                NODE_ENV=production `
                WEBSITES_PORT=3001 `
                API_KEY="whatsapp-api-key-change-this" `
            --output none
        
        Write-Host "⚠ Remember to configure Azure Communication Services in Azure Portal" -ForegroundColor Yellow
    }
} else {
    Write-Host "⊘ Skipping WhatsApp service deployment" -ForegroundColor Yellow
}

# Deploy Application Code
Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "Step 7: Deploying Application Code" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan

Write-Host "`nChoose deployment method:" -ForegroundColor Yellow
Write-Host "1. Local Git deployment (Recommended)"
Write-Host "2. ZIP deployment"
Write-Host "3. GitHub Actions (requires GitHub repository)"
Write-Host "4. Skip (deploy manually later)"

$deployChoice = Read-Host "`nEnter choice (1-4)"

switch ($deployChoice) {
    "1" {
        Write-Host "`nConfiguring Local Git deployment..." -ForegroundColor Yellow
        
        # Enable local git
        $gitUrl = az webapp deployment source config-local-git `
            --name $APP_NAME `
            --resource-group $RESOURCE_GROUP `
            --query url -o tsv
        
        if ($LASTEXITCODE -eq 0) {
            Write-Host "✓ Local Git configured" -ForegroundColor Green
            Write-Host "`nGit Remote URL: $gitUrl" -ForegroundColor Cyan
            
            # Get deployment credentials
            Write-Host "`nTo deploy, run these commands:" -ForegroundColor Yellow
            Write-Host "  git remote add azure $gitUrl" -ForegroundColor White
            Write-Host "  git add ." -ForegroundColor White
            Write-Host "  git commit -m 'Deploy to Azure'" -ForegroundColor White
            Write-Host "  git push azure main" -ForegroundColor White
            Write-Host "`nNote: You'll be prompted for deployment credentials" -ForegroundColor Yellow
            Write-Host "Get credentials from: Azure Portal > App Service > Deployment Center > Local Git/FTPS credentials" -ForegroundColor Yellow
        }
    }
    "2" {
        Write-Host "`nCreating ZIP package..." -ForegroundColor Yellow
        
        # Create temporary directory for ZIP
        $zipPath = ".\deploy-$(Get-Date -Format 'yyyyMMdd-HHmmss').zip"
        
        # Exclude unnecessary files
        $excludeFiles = @("node_modules", ".git", ".env", "*.log", "deploy-*.zip")
        
        Write-Host "Compressing files..." -ForegroundColor Yellow
        Compress-Archive -Path * -DestinationPath $zipPath -Force
        
        Write-Host "Deploying ZIP package..." -ForegroundColor Yellow
        az webapp deployment source config-zip `
            --name $APP_NAME `
            --resource-group $RESOURCE_GROUP `
            --src $zipPath
        
        if ($LASTEXITCODE -eq 0) {
            Write-Host "✓ Application deployed successfully" -ForegroundColor Green
            Remove-Item $zipPath -Force
        } else {
            Write-Host "✗ Deployment failed" -ForegroundColor Red
        }
    }
    "3" {
        Write-Host "`nGitHub Actions deployment requires:" -ForegroundColor Yellow
        Write-Host "1. Push your code to GitHub repository" -ForegroundColor White
        Write-Host "2. In Azure Portal, go to: App Service > Deployment Center" -ForegroundColor White
        Write-Host "3. Select 'GitHub' and authorize" -ForegroundColor White
        Write-Host "4. Select repository and branch" -ForegroundColor White
        Write-Host "5. Azure will create GitHub Actions workflow automatically" -ForegroundColor White
    }
    "4" {
        Write-Host "⊘ Skipping code deployment" -ForegroundColor Yellow
    }
}

# Display Summary
Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "Deployment Summary" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan

Write-Host "`n✓ Deployment completed!" -ForegroundColor Green
Write-Host "`nResource Details:" -ForegroundColor Yellow
Write-Host "  Resource Group: $RESOURCE_GROUP"
Write-Host "  Location: $LOCATION"
Write-Host "  App Service Plan: $APP_SERVICE_PLAN"
Write-Host "  Main App Name: $APP_NAME"
Write-Host "  App URL: https://$APP_NAME.azurewebsites.net"

if ($deployWhatsApp -eq 'y' -or $deployWhatsApp -eq 'Y') {
    Write-Host "  WhatsApp Service: $WHATSAPP_SERVICE_NAME"
    Write-Host "  WhatsApp URL: https://$WHATSAPP_SERVICE_NAME.azurewebsites.net"
}

Write-Host "`nNext Steps:" -ForegroundColor Yellow
Write-Host "1. Visit Azure Portal: https://portal.azure.com" -ForegroundColor White
Write-Host "2. Navigate to Resource Group: $RESOURCE_GROUP" -ForegroundColor White
Write-Host "3. Configure custom domain (optional)" -ForegroundColor White
Write-Host "4. Set up SSL certificate" -ForegroundColor White
Write-Host "5. Configure scaling rules" -ForegroundColor White
Write-Host "6. Set up monitoring and alerts" -ForegroundColor White

if ($mongoChoice -eq "3") {
    Write-Host "`n⚠ IMPORTANT: Configure MongoDB connection string in Azure Portal" -ForegroundColor Red
    Write-Host "   App Service > Configuration > Application Settings > MONGODB_URI" -ForegroundColor Yellow
}

Write-Host "`nView logs:" -ForegroundColor Yellow
Write-Host "  az webapp log tail --name $APP_NAME --resource-group $RESOURCE_GROUP" -ForegroundColor White

Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "Deployment script completed!" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Cyan
