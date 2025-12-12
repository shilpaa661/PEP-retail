# PEP Retail - Quick Start Script for Windows PowerShell

Write-Host "🚀 PEP Retail Setup Script" -ForegroundColor Cyan
Write-Host "================================" -ForegroundColor Cyan
Write-Host ""

# Check if .env exists
if (-Not (Test-Path ".env")) {
    Write-Host "📝 Creating .env file from template..." -ForegroundColor Yellow
    Copy-Item ".env.example" ".env"
    Write-Host "✅ .env file created. Please update it with your configuration." -ForegroundColor Green
} else {
    Write-Host "✅ .env file already exists" -ForegroundColor Green
}

Write-Host ""
Write-Host "📦 Installing dependencies..." -ForegroundColor Yellow
npm install

Write-Host ""
Write-Host "✅ Setup complete!" -ForegroundColor Green
Write-Host ""
Write-Host "📋 Next Steps:" -ForegroundColor Cyan
Write-Host "1. Make sure MongoDB is running" -ForegroundColor White
Write-Host "2. Update .env file with your configuration" -ForegroundColor White
Write-Host "3. Run 'npm run dev' to start the server" -ForegroundColor White
Write-Host "4. Open client/index.html in your browser" -ForegroundColor White
Write-Host ""
Write-Host "🔐 Default Admin Credentials:" -ForegroundColor Cyan
Write-Host "Email: admin@pepretail.com" -ForegroundColor White
Write-Host "Password: Admin@123" -ForegroundColor White
Write-Host ""
Write-Host "📚 See README.md for more information" -ForegroundColor Yellow
