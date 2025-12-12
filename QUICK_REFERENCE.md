# PEP Retail System - Quick Reference Guide

## 📁 File Structure Overview

### Backend Files
```
server/
├── index.js              # Main server file - Express app setup
├── config/
│   ├── database.js       # MongoDB connection configuration
│   └── seed.js          # Initial data seeding (admin user + sample products)
├── middleware/
│   └── auth.js          # JWT authentication & admin authorization
├── models/
│   ├── Customer.js      # User/Customer database model
│   ├── Order.js         # Order database model with auto-generated order numbers
│   └── Product.js       # Product database model with text search index
└── routes/
    ├── auth.js          # Registration & login endpoints
    ├── products.js      # Product CRUD operations
    ├── orders.js        # Order creation & management
    └── admin.js         # Admin dashboard & inventory management
```

### Angular Frontend (Modern SPA)
```
client-angular/
├── src/
│   ├── app/
│   │   ├── pages/
│   │   │   ├── home/          # Homepage with featured products & chatbot
│   │   │   │   └── home.ts      # Component with car icon graphics
│   │   │   ├── products/      # Product catalog with filters
│   │   │   │   └── products.ts  # Sidebar filters, pagination, sorting
│   │   │   ├── cart/          # Shopping cart management
│   │   │   ├── checkout/      # Order placement with validation
│   │   │   ├── orders/        # Order history with details
│   │   │   ├── login/         # JWT authentication
│   │   │   ├── register/      # Customer registration
│   │   │   ├── chatbot/       # AI chatbot widget
│   │   │   └── admin/         # Admin dashboard pages
│   │   ├── services/
│   │   │   ├── api.service.ts    # HTTP API calls
│   │   │   ├── auth.service.ts   # Authentication state (BehaviorSubject)
│   │   │   └── cart.service.ts   # Cart state management
│   │   ├── guards/
│   │   │   ├── auth.guard.ts     # Route protection
│   │   │   └── admin.guard.ts    # Admin-only routes
│   │   ├── app.component.ts   # Root component
│   │   └── app.routes.ts      # Route configuration
│   └── main.ts              # Bootstrap application
├── angular.json           # Angular configuration
├── package.json           # Dependencies
└── tsconfig.json          # TypeScript config
```

### Vanilla Frontend (Legacy)
```
client/
├── index.html           # Homepage with featured products
├── products.html        # Product listing with filters
├── cart.html            # Shopping cart & checkout
├── orders.html          # Customer order history
├── login.html           # Login page
├── register.html        # Customer registration
├── admin.html           # Admin dashboard
├── admin-products.html  # Product management interface
├── admin-orders.html    # Order management interface
├── admin-customers.html # Customer list interface
├── css/
│   ├── style.css        # Main styling with .no-image class
│   └── admin.css        # Admin-specific styling
└── js/
    ├── api.js           # API communication layer
    ├── auth.js          # Authentication helpers
    ├── cart.js          # Shopping cart functionality
    ├── home.js          # Homepage with car icon SVG
    ├── products.js      # Product filtering with car icon
    ├── checkout.js      # Checkout process
    ├── admin.js         # Admin dashboard logic
    ├── admin-products.js # Product management logic
    └── admin-orders.js  # Order management logic
```

## 🔑 Key Concepts

### Authentication Flow
1. User registers/logs in → Receives JWT token
2. Token stored in localStorage
3. Token sent in Authorization header for protected routes
4. Server validates token and extracts user info
5. Role-based access: customers vs admins

### Shopping Cart
- Stored in browser localStorage
- Persists across page refreshes
- Automatically calculates totals
- Syncs across components

### Order Workflow
```
Cart → Checkout Form → API Call → Stock Check → Order Created → Stock Reduced
```

### Admin Operations
- Protected by role-based middleware
- Full CRUD on products
- Order status management
- Real-time dashboard stats

## 🎯 Common Tasks

### Add a New Product Category
1. Edit `server/models/Product.js` - add to enum array
2. Edit `client/admin-products.html` - add option to dropdown
3. Restart server

### Change Tax Rate
- Edit `server/routes/orders.js` line ~35
- Edit `client/js/cart.js` getTax() method

### Modify Shipping Rules
- Edit `server/routes/orders.js` line ~36
- Edit `client/js/cart.js` getShipping() method

### Add New Admin User
Run in MongoDB:
```javascript
db.customers.insertOne({
  email: "newadmin@example.com",
  password: "$2a$10$hashedpassword", // Use bcrypt to hash
  firstName: "Admin",
  lastName: "Name",
  role: "admin",
  isActive: true
})
```

### Reset Admin Password
1. Hash new password using bcryptjs
2. Update in MongoDB or regenerate seed

## 📊 Database Collections

### customers
- Stores user accounts (customers & admins)
- Passwords are hashed
- Role field determines access level

### products
- Product catalog
- Text search index on name, description, tags
- Stock levels tracked here

### orders
- Complete order records
- References customers and products
- Immutable product details (price at time of order)
- Status history tracking

## 🔒 Security Notes

### JWT Token
- Expires in 7 days
- Contains userId and role
- Verify secret key is secure in production

### Password Security
- Hashed with bcryptjs (10 salt rounds)
- Never sent in responses
- Minimum 6 characters enforced

### API Security
- Public: Product listing, categories
- Authenticated: Orders, cart operations
- Admin: Product CRUD, order management, stats

## 🎨 UI Components

### Product Card
- Shows image, name, price, discount
- Stock status indicators
- Add to cart button

### Cart Management
- Quantity controls
- Remove items
- Running total display

### Admin Tables
- Sortable columns
- Pagination
- Status badges
- Action buttons

## 📱 Responsive Breakpoints

- Desktop: > 768px (full layout)
- Tablet: 768px (adjusted grid)
- Mobile: < 768px (single column)

## 🔧 Configuration Options

### Environment Variables
```
PORT - Server port (default: 5000)
MONGODB_URI - Database connection string
JWT_SECRET - Token signing secret
ADMIN_EMAIL - Default admin email
ADMIN_PASSWORD - Default admin password
```

### API Base URL
Change in `client/js/api.js`:
```javascript
const API_BASE_URL = 'http://localhost:5000/api';
```

## 🐛 Debugging Tips

### Backend Issues
1. Check server console for errors
2. Verify MongoDB is running
3. Test API endpoints with Postman/curl
4. Check JWT token validity

### Frontend Issues
1. Open browser DevTools Console
2. Check Network tab for failed requests
3. Verify localStorage has token
4. Check API_BASE_URL is correct

### Database Issues
1. Connect to MongoDB shell
2. Check collection contents
3. Verify indexes are created
4. Run seed script if data is missing

## 📈 Performance Optimization

### Current Implementation
- Database indexes on frequently queried fields
- Pagination for large datasets (20 items/page)
- Minimal API calls (batch operations where possible)
- localStorage for cart (no DB calls)

### Future Improvements
- Add caching layer (Redis)
- Implement lazy loading for images
- Add service workers for offline support
- Optimize bundle size with build tools

## 🚀 Deployment Checklist

- [ ] Change JWT_SECRET to secure random string
- [ ] Update MONGODB_URI to production database
- [ ] Set NODE_ENV to 'production'
- [ ] Enable HTTPS
- [ ] Configure CORS for production domain
- [ ] Set up MongoDB backups
- [ ] Configure environment-specific logging
- [ ] Update API_BASE_URL in frontend
- [ ] Minify CSS/JS files
- [ ] Set up monitoring/analytics

## 📚 Learning Resources

### Express.js
- Routes and middleware
- Error handling
- Request/response cycle

### MongoDB & Mongoose
- Schema design
- Relationships (populate)
- Indexes and queries

### JWT Authentication
- Token generation/verification
- Middleware implementation
- Role-based access

### Frontend JavaScript
- DOM manipulation
- Fetch API
- LocalStorage
- Event handling

---

**Need Help?** Check README.md for detailed documentation
