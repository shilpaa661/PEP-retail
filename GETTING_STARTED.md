# PEP Retail - Getting Started Guide

Welcome to PEP Retail! This guide will help you get up and running quickly.

## ⚡ Quick Start (5 minutes)

### Step 1: Install Dependencies
```powershell
npm install
```

### Step 2: Setup Environment
```powershell
# Copy the environment template
Copy-Item .env.example .env

# Edit .env if needed (default settings work for local development)
```

### Step 3: Start MongoDB
Make sure MongoDB is running on your system:
```powershell
# If MongoDB is a service
Start-Service MongoDB

# Or check if it's already running
Get-Service MongoDB
```

### Step 4: Start the Server
```powershell
npm run dev
```

You should see:
```
Server is running on port 5000
MongoDB Connected: localhost
Database seeding completed
```

### Step 5: Open the Client
Option 1 - Direct File Access:
- Navigate to `client` folder
- Open `index.html` in your browser

Option 2 - Local Server (Recommended):
```powershell
# In a new terminal window
cd client
python -m http.server 8000
```
Then visit: http://localhost:8000

### Step 6: Test the System

**Customer Experience:**
1. Browse products on homepage
2. Click "Products" to see full catalog
3. Add items to cart
4. Register a new account
5. Complete checkout
6. View your order in "My Orders"

**Admin Experience:**
1. Navigate to: http://localhost:8000/admin.html
2. Login with:
   - Email: `admin@pepretail.com`
   - Password: `Admin@123`
3. Explore the dashboard
4. Try adding/editing products
5. View and update order status

## 📋 Checklist

- [ ] Node.js installed (v14+)
- [ ] MongoDB installed and running
- [ ] Dependencies installed (`npm install`)
- [ ] Environment file created (`.env`)
- [ ] Server started (`npm run dev`)
- [ ] Client accessible in browser
- [ ] Can login as customer
- [ ] Can login as admin

## 🎯 What's Included?

### Pre-loaded Data
- **1 Admin User**: admin@pepretail.com / Admin@123
- **10 Sample Products**: Various categories
- **Multiple Categories**: Electronics, Clothing, Books, etc.

### Working Features
✅ Product browsing with filters  
✅ Shopping cart functionality  
✅ User registration and login  
✅ Order placement  
✅ Order tracking  
✅ Admin dashboard  
✅ Product management  
✅ Order management  
✅ Inventory tracking  

## 🔍 Troubleshooting

### Problem: "Cannot connect to MongoDB"
**Solution:**
1. Check if MongoDB is installed
2. Verify MongoDB service is running
3. Check MONGODB_URI in `.env` file

### Problem: "Port 5000 already in use"
**Solution:**
1. Change PORT in `.env` file to another port (e.g., 5001)
2. Update API_BASE_URL in `client/js/api.js` accordingly

### Problem: "Cannot find module"
**Solution:**
```powershell
# Delete node_modules and reinstall
Remove-Item -Recurse -Force node_modules
npm install
```

### Problem: "Admin login not working"
**Solution:**
1. Check server console for "Database seeding completed"
2. If not, restart server to trigger seeding
3. Verify credentials match `.env` file

### Problem: "Products not showing"
**Solution:**
1. Check browser console for errors
2. Verify server is running
3. Check API_BASE_URL in `client/js/api.js`
4. Test API directly: http://localhost:5000/api/products

## 📚 Next Steps

### For Learning
1. Read `ARCHITECTURE.md` for system design
2. Check `API_EXAMPLES.md` for API usage
3. Review `QUICK_REFERENCE.md` for common tasks

### For Development
1. Modify sample products in `server/config/seed.js`
2. Customize styling in `client/css/style.css`
3. Add new features using existing patterns
4. Test API with Postman or curl

### For Production
1. Review deployment checklist in `QUICK_REFERENCE.md`
2. Update security settings
3. Configure production database
4. Set up HTTPS
5. Implement monitoring

## 💡 Tips

**Development Tips:**
- Use `npm run dev` for auto-reload during development
- Keep browser DevTools open to catch errors
- Check server console for backend errors
- Use MongoDB Compass to view database directly

**Best Practices:**
- Always test as both customer and admin
- Clear cart between tests (localStorage)
- Monitor stock levels when placing orders
- Keep .env file secure (never commit)

## 🆘 Getting Help

1. **Check Documentation:**
   - README.md - Full documentation
   - QUICK_REFERENCE.md - Common tasks
   - ARCHITECTURE.md - System design
   - API_EXAMPLES.md - API usage

2. **Debug:**
   - Browser Console (F12)
   - Server logs in terminal
   - MongoDB logs

3. **Common Issues:**
   - MongoDB not running
   - Port conflicts
   - Missing dependencies
   - Incorrect API URL

## 🚀 You're Ready!

Your PEP Retail system is now running. Enjoy exploring the features!

### Quick Links
- Customer Store: http://localhost:8000
- Admin Dashboard: http://localhost:8000/admin.html
- API Health: http://localhost:5000/api/health
- API Docs: See API_EXAMPLES.md

---

**Happy Retailing! 🛍️**
