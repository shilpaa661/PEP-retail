# 🚀 PEP Retail - Installation & Running Guide

## ⚠️ Prerequisites Not Found

Node.js and npm are required to run this application but are not currently installed on your system.

## 📋 Step-by-Step Installation Guide

### Step 1: Install Node.js

1. **Download Node.js:**
   - Visit: https://nodejs.org/
   - Download the **LTS (Long Term Support)** version for Windows
   - Recommended: Node.js 18.x or 20.x LTS

2. **Install Node.js:**
   - Run the downloaded installer
   - Follow the installation wizard
   - ✅ Check "Automatically install necessary tools" if prompted
   - Click "Install" and wait for completion

3. **Verify Installation:**
   ```powershell
   node --version
   npm --version
   ```
   You should see version numbers (e.g., v18.17.0 and 9.8.1)

### Step 2: Install MongoDB

1. **Download MongoDB:**
   - Visit: https://www.mongodb.com/try/download/community
   - Select "Windows" platform
   - Download MongoDB Community Server

2. **Install MongoDB:**
   - Run the installer
   - Choose "Complete" installation
   - ✅ Install MongoDB as a Service
   - ✅ Install MongoDB Compass (GUI tool)
   - Complete the installation

3. **Verify MongoDB:**
   ```powershell
   # Check if MongoDB service is running
   Get-Service MongoDB
   ```

### Step 3: Setup PEP Retail Application

Once Node.js and MongoDB are installed, run these commands:

```powershell
# Navigate to project directory
cd "C:\Users\Shilpa.Akula\PEP-retail"

# Install dependencies
npm install

# Create environment file
Copy-Item .env.example .env

# Start the server
npm run dev
```

### Step 4: Access the Application

**Backend API:**
- Server will start on: http://localhost:5000
- Health check: http://localhost:5000/api/health

**Frontend - Option 1 (Simple):**
1. Open File Explorer
2. Navigate to: `C:\Users\Shilpa.Akula\PEP-retail\client`
3. Double-click `index.html`

**Frontend - Option 2 (Recommended):**
```powershell
# In a NEW terminal window
cd "C:\Users\Shilpa.Akula\PEP-retail\client"

# Option A: Using Python (if installed)
python -m http.server 8000

# Option B: Using Node.js http-server (after npm install -g http-server)
http-server -p 8000

# Option C: Using PHP (if installed)
php -S localhost:8000
```

Then visit: http://localhost:8000

### Step 5: Login and Test

**Customer Access:**
- Visit: http://localhost:8000
- Register a new account or browse as guest

**Admin Access:**
- Visit: http://localhost:8000/admin.html
- Email: `admin@pepretail.com`
- Password: `Admin@123`

## 🔄 Quick Installation Script

After Node.js is installed, you can use this PowerShell script:

```powershell
# Run this in PowerShell (as Administrator if needed)
cd "C:\Users\Shilpa.Akula\PEP-retail"

# Install dependencies
npm install

# Create .env file
if (-Not (Test-Path ".env")) {
    Copy-Item ".env.example" ".env"
    Write-Host "✅ .env file created" -ForegroundColor Green
}

# Start MongoDB service if not running
$mongoService = Get-Service -Name MongoDB -ErrorAction SilentlyContinue
if ($mongoService -and $mongoService.Status -ne 'Running') {
    Start-Service MongoDB
    Write-Host "✅ MongoDB started" -ForegroundColor Green
}

# Start the server
Write-Host "🚀 Starting PEP Retail Server..." -ForegroundColor Cyan
npm run dev
```

## ⚡ Alternative: Quick Demo Without Installation

If you want to explore the code without installing Node.js/MongoDB:

1. **View the Frontend:**
   - Open `client/index.html` directly in your browser
   - You can see the UI design (API calls will fail without backend)

2. **Review the Code:**
   - Backend: Explore `server/` folder
   - Frontend: Explore `client/` folder
   - Models: Check `server/models/` for data structures

3. **Read Documentation:**
   - `README.md` - Complete documentation
   - `ARCHITECTURE.md` - System design
   - `API_EXAMPLES.md` - API endpoints

## 🐛 Troubleshooting

### "npm is not recognized"
- Node.js is not installed or not in PATH
- Restart your terminal after installing Node.js
- Or restart your computer

### "MongoDB service not found"
- MongoDB is not installed
- Install MongoDB Community Server
- Or use MongoDB Atlas (cloud) - update MONGODB_URI in .env

### Port 5000 already in use
- Change PORT in `.env` file to 5001 or another port
- Update `API_BASE_URL` in `client/js/api.js`

### Cannot connect to database
- Ensure MongoDB service is running:
  ```powershell
  Start-Service MongoDB
  ```
- Or check with:
  ```powershell
  Get-Service MongoDB
  ```

## 📚 What You Get

Once running, you'll have:
- ✅ Full e-commerce storefront
- ✅ Admin dashboard with analytics
- ✅ Product management system
- ✅ Order processing workflow
- ✅ Inventory tracking
- ✅ User authentication
- ✅ 10 sample products pre-loaded
- ✅ Admin user ready to use

## 🎯 Next Steps

1. **Install Node.js** (Required)
2. **Install MongoDB** (Required)
3. **Run Setup Commands** (5 minutes)
4. **Explore the System** (Have fun!)

## 📞 Need Help?

Check these files:
- `GETTING_STARTED.md` - Detailed setup guide
- `QUICK_REFERENCE.md` - Common tasks
- `README.md` - Full documentation

---

**Download Links:**
- Node.js: https://nodejs.org/
- MongoDB: https://www.mongodb.com/try/download/community

**Estimated Setup Time:** 15-20 minutes (including downloads)

Good luck! 🚀
