# PEP Retail .NET Core - Quick Start Guide

## 🚀 Quick Start (5 Minutes)

### Step 1: Install .NET SDK (if not installed)

**Option A: Download Installer**
```
Visit: https://dotnet.microsoft.com/download/dotnet/8.0
Download and install: .NET 8.0 SDK
```

**Option B: Windows Package Manager**
```powershell
winget install Microsoft.DotNet.SDK.8
```

**Option C: Chocolatey**
```powershell
choco install dotnet-sdk
```

### Step 2: Verify Installation

```powershell
dotnet --version
# Should show: 8.0.x
```

### Step 3: Navigate to Project

```powershell
cd c:\Users\Shilpa.Akula\PEP-retail\PepRetail.API
```

### Step 4: Restore Dependencies

```powershell
dotnet restore
```

This downloads all NuGet packages (MongoDB driver, Twilio, JWT, etc.)

### Step 5: Update Configuration (Optional)

Edit `appsettings.json`:

```json
{
  "ConnectionStrings": {
    "MongoDB": "mongodb://localhost:27017/pep-retail"
  },
  "JwtSettings": {
    "Secret": "your-secret-key-must-be-at-least-32-characters-long-for-security"
  }
}
```

### Step 6: Build

```powershell
dotnet build
```

### Step 7: Run

```powershell
dotnet run
```

**Output:**
```
=================================================================================
🚀 PEP Retail API (.NET Core) Starting...
=================================================================================
📍 Environment: Development
🔧 Configuration loaded from: appsettings.json
🌐 Server will run on: http://localhost:5001
📚 Swagger UI: http://localhost:5001/swagger
🗄️  MongoDB: mongodb://localhost:27017/pep-retail
📱 WhatsApp Mode: MOCK
=================================================================================
```

### Step 8: Test the API

**Open Swagger UI:**
```
http://localhost:5001/swagger
```

**Or test with curl:**
```powershell
# Health check
curl http://localhost:5001/api/health

# Get products
curl http://localhost:5001/api/products

# Register user
curl -X POST http://localhost:5001/api/auth/register `
  -H "Content-Type: application/json" `
  -d '{"name":"Test User","email":"test@test.com","password":"Test123"}'
```

---

## 🎯 Common Commands

### Development with Hot Reload
```powershell
dotnet watch run
```

### Build for Release
```powershell
dotnet build -c Release
```

### Publish for Deployment
```powershell
dotnet publish -c Release -o ./publish
```

### Clean Build Artifacts
```powershell
dotnet clean
```

### Run with Specific Port
```powershell
dotnet run --urls "http://localhost:8080"
```

---

## 🔄 Running Both Node.js and .NET

### Terminal 1: Start Node.js (Port 5000)
```powershell
cd c:\Users\Shilpa.Akula\PEP-retail
npm start
```

### Terminal 2: Start .NET (Port 5001)
```powershell
cd c:\Users\Shilpa.Akula\PEP-retail\PepRetail.API
dotnet run
```

Both APIs will access the same MongoDB database!

---

## 🐛 Troubleshooting

### Error: "dotnet: command not found"
**Solution:** Install .NET SDK (see Step 1)

### Error: "MongoDB connection failed"
**Solution:** Start MongoDB:
```powershell
# If using MongoDB service
net start MongoDB

# Or run mongod manually
mongod --dbpath C:\data\db
```

### Error: "Port 5001 already in use"
**Solution:** Change port in launchSettings.json or:
```powershell
dotnet run --urls "http://localhost:5002"
```

### Error: "Unable to restore packages"
**Solution:** Clear NuGet cache:
```powershell
dotnet nuget locals all --clear
dotnet restore
```

### Build Errors
**Solution:** Clean and rebuild:
```powershell
dotnet clean
dotnet build
```

---

## 📚 IDE Options

### Visual Studio 2022 (Recommended)
1. Open `PepRetail.API.csproj`
2. Press F5 to run with debugger
3. Set breakpoints and step through code

### Visual Studio Code
1. Install "C# Dev Kit" extension
2. Open folder: `PepRetail.API`
3. Press F5 to debug

### JetBrains Rider
1. Open `PepRetail.API.csproj`
2. Run/Debug with built-in tools

---

## 🎓 Learning Resources

### Official Documentation
- [ASP.NET Core Docs](https://docs.microsoft.com/aspnet/core)
- [C# Guide](https://docs.microsoft.com/dotnet/csharp)
- [MongoDB .NET Driver](https://mongodb.github.io/mongo-csharp-driver/)

### Video Tutorials
- [.NET for Beginners](https://www.youtube.com/playlist?list=PLdo4fOcmZ0oVjOKgzsWqdFVvzGL2_d1k7)
- [ASP.NET Core REST API](https://www.youtube.com/watch?v=C5cnZ-gZy2I)

---

## ✅ Success Checklist

- [ ] .NET SDK installed (`dotnet --version` works)
- [ ] MongoDB running (port 27017)
- [ ] Project builds successfully (`dotnet build`)
- [ ] API starts without errors (`dotnet run`)
- [ ] Swagger UI loads (`http://localhost:5001/swagger`)
- [ ] Health endpoint returns 200 (`http://localhost:5001/api/health`)
- [ ] Can register a user via API
- [ ] Can login and get JWT token

---

## 🚀 Next Steps

1. ✅ API is running!
2. 📖 Read `README.md` for full documentation
3. 📋 Check `DOTNET_MIGRATION_GUIDE.md` for Express.js comparison
4. 🧪 Test all endpoints in Swagger
5. 🎨 Update frontend to use port 5001
6. 🔧 Configure Azure Application Insights
7. 📱 Set up Twilio for WhatsApp
8. 🚀 Deploy to Azure/IIS

---

**Congratulations! Your .NET Core API is ready! 🎉**

For detailed information, see:
- `README.md` - Full project documentation
- `DOTNET_MIGRATION_GUIDE.md` - Migration details
- `/swagger` - Interactive API documentation
