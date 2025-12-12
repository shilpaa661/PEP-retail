# PEP Retail - Product Catalogue and Order Workflow System

A comprehensive full-stack retail management system with customer-facing storefront and backend admin components.

## 🌟 Features

### Customer-Facing Features
- **Product Catalogue**: Browse products by category with advanced filtering
  - Sidebar filters (category, price range, search)
  - Sorting options (price, name, newest)
  - Pagination with 12 products per page
  - Discount badges and compare at pricing
  - Stock level indicators (low stock, out of stock)
  - Custom car icons for product display
- **Shopping Cart**: Add/remove items, update quantities with visual feedback
- **Checkout Process**: Complete orders with shipping and payment information
  - Shipping address form
  - Payment method selection
  - Card details validation
  - Order confirmation
- **Order Tracking**: View detailed order history and status
- **User Authentication**: Secure JWT-based registration and login
- **AI Chatbot**: Interactive customer support with quick actions
  - Track orders
  - Browse products
  - View order history
  - Toggle open/close with floating button

### Admin Dashboard Features
- **Dashboard Overview**: Real-time statistics and insights
  - Total customers, orders, products, and revenue
  - Order status breakdown
  - Low stock alerts with quick alert button
  - Recent orders overview
  - Visual analytics cards
- **Product Management**: 
  - Create, edit, and delete products
  - Manage inventory and stock levels
  - Set featured products for homepage display
  - Category management
  - Brand and SKU tracking
  - Compare at pricing for discounts
- **Order Management**:
  - View all orders with filtering and search
  - Update order status (pending, processing, shipped, delivered)
  - Update payment status
  - Add tracking numbers
  - View detailed order information with items breakdown
  - Order status history
- **Customer Management**: View customer information and activity
- **Inventory Control**: 
  - Track stock levels in real-time
  - Low-stock alerts (< 10 items)
  - Out of stock indicators
  - Automated stock badges

## 🏗️ System Architecture

### Technology Stack

**Backend:**
- Node.js + Express.js
- MongoDB with Mongoose ODM
- JWT Authentication
- bcryptjs for password hashing

**Frontend:**
- **Angular 21** (Standalone Components) - Modern SPA
- **Vanilla HTML5, CSS3, JavaScript** - Legacy client
- Responsive design with mobile-first approach
- Real-time chatbot integration
- Custom car icon graphics for products
- Dynamic content rendering with RxJS

### Project Structure

```
PEP-retail/
├── server/
│   ├── config/
│   │   ├── database.js      # MongoDB connection
│   │   └── seed.js          # Database seeding
│   ├── middleware/
│   │   └── auth.js          # Authentication middleware
│   ├── models/
│   │   ├── Customer.js      # Customer schema
│   │   ├── Order.js         # Order schema
│   │   └── Product.js       # Product schema
│   ├── routes/
│   │   ├── admin.js         # Admin endpoints
│   │   ├── auth.js          # Authentication routes
│   │   ├── orders.js        # Order management
│   │   └── products.js      # Product catalog
│   └── index.js             # Server entry point
├── client-angular/          # Modern Angular 21 SPA
│   ├── src/
│   │   ├── app/
│   │   │   ├── pages/      # Feature pages (home, products, cart, etc.)
│   │   │   ├── services/   # API & state management
│   │   │   ├── guards/     # Route protection
│   │   │   └── app.routes.ts
│   │   └── main.ts
│   ├── angular.json
│   ├── package.json
│   └── tsconfig.json
├── client/
│   ├── css/
│   │   ├── style.css        # Main styles
│   │   └── admin.css        # Admin-specific styles
│   ├── js/
│   │   ├── api.js           # API client
│   │   ├── auth.js          # Auth helpers
│   │   ├── cart.js          # Shopping cart logic
│   │   ├── home.js          # Homepage logic
│   │   ├── products.js      # Product listing
│   │   ├── checkout.js      # Checkout process
│   │   ├── admin.js         # Admin dashboard
│   │   ├── admin-products.js # Product management
│   │   └── admin-orders.js  # Order management
│   ├── index.html           # Homepage
│   ├── products.html        # Product catalog
│   ├── cart.html            # Shopping cart
│   ├── orders.html          # Order history
│   ├── login.html           # Login page
│   ├── register.html        # Registration page
│   ├── admin.html           # Admin dashboard
│   ├── admin-products.html  # Product management
│   ├── admin-orders.html    # Order management
│   └── admin-customers.html # Customer management
├── package.json
├── .env.example
├── .gitignore
└── README.md
```

## 🚀 Installation & Setup

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (v4.4 or higher)
- npm or yarn

### Step 1: Install Dependencies

```powershell
# Install backend dependencies
npm install
```

### Step 2: Configure Environment Variables

Create a `.env` file in the root directory:

```powershell
Copy-Item .env.example .env
```

Edit the `.env` file with your configuration:

```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/pep-retail
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
ADMIN_EMAIL=admin@pepretail.com
ADMIN_PASSWORD=Admin@123
```

### Step 3: Start MongoDB

Make sure MongoDB is running:

```powershell
# If MongoDB is installed as a service
Start-Service MongoDB

# Or run manually
mongod
```

### Step 4: Start the Server

```powershell
# Development mode (with auto-reload)
npm run dev

# Production mode
npm start
```

The server will start on `http://localhost:5000`

### Step 5: Access the Application

**Customer Storefront:**
Open `client/index.html` in your browser or use a local server:

```powershell
# Using Python's built-in server
cd client
python -m http.server 8000
```

Then visit `http://localhost:8000`

**Admin Dashboard:**
Navigate to `http://localhost:8000/admin.html` and login with:
- Email: `admin@pepretail.com`
- Password: `Admin@123`

## 📊 Database Schema

### Customer Model
```javascript
{
  firstName: String,
  lastName: String,
  email: String (unique),
  password: String (hashed),
  phone: String,
  addresses: [Address],
  role: 'customer' | 'admin',
  isActive: Boolean
}
```

### Product Model
```javascript
{
  name: String,
  description: String,
  category: String,
  price: Number,
  compareAtPrice: Number,
  sku: String (unique),
  stock: Number,
  images: [String],
  brand: String,
  tags: [String],
  isActive: Boolean,
  isFeatured: Boolean,
  specifications: Map
}
```

### Order Model
```javascript
{
  orderNumber: String (unique),
  customer: ObjectId (ref: Customer),
  items: [OrderItem],
  shippingAddress: Address,
  billingAddress: Address,
  paymentMethod: String,
  paymentStatus: String,
  orderStatus: String,
  subtotal: Number,
  tax: Number,
  shippingCost: Number,
  discount: Number,
  total: Number,
  notes: String,
  trackingNumber: String,
  statusHistory: [StatusUpdate]
}
```

## 🔌 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new customer
- `POST /api/auth/login` - Login user

### Products (Public)
- `GET /api/products` - Get all products (with filters)
- `GET /api/products/:id` - Get single product
- `GET /api/products/meta/categories` - Get categories

### Products (Admin)
- `POST /api/products` - Create product
- `PUT /api/products/:id` - Update product
- `DELETE /api/products/:id` - Delete product

### Orders (Customer)
- `POST /api/orders` - Create order
- `GET /api/orders/my-orders` - Get customer's orders
- `GET /api/orders/:id` - Get single order

### Orders (Admin)
- `GET /api/orders` - Get all orders (with filters)
- `PATCH /api/orders/:id/status` - Update order status

### Admin
- `GET /api/admin/stats` - Dashboard statistics
- `GET /api/admin/customers` - Get all customers
- `GET /api/admin/inventory/low-stock` - Low stock products
- `PATCH /api/admin/inventory/:productId` - Update stock

## 🔒 Security Features

- JWT-based authentication
- Password hashing with bcryptjs
- Role-based access control (customer/admin)
- Protected admin routes
- Input validation with express-validator
- CORS enabled

## 💡 Usage Guide

### For Customers

1. **Browse Products**: Visit the homepage to see featured products
2. **Search & Filter**: Use the products page to search and filter by category/price
3. **Add to Cart**: Click "Add to Cart" on any product
4. **Checkout**: 
   - Review items in cart
   - Login or register
   - Enter shipping information
   - Select payment method
   - Place order
5. **Track Orders**: View order history and status in "My Orders"

### For Administrators

1. **Login**: Access admin dashboard with admin credentials
2. **Dashboard**: View key metrics and alerts
3. **Manage Products**:
   - Add new products
   - Edit existing products
   - Update stock levels
   - Toggle active/featured status
4. **Manage Orders**:
   - View all orders
   - Filter by status
   - Update order status
   - Add tracking numbers
5. **View Customers**: Monitor customer registrations

## 🎨 Features in Detail

### Shopping Cart
- Persistent cart (localStorage)
- Quantity management
- Real-time price calculations
- Tax calculation (10%)
- Shipping calculation (free over $100)

### Order Workflow
```
Customer Places Order → Pending
Admin Reviews → Processing
Admin Ships → Shipped
Customer Receives → Delivered
```

### Inventory Management
- Automatic stock deduction on order
- Low stock alerts (< 10 items)
- Stock update interface for admins

## 🧪 Sample Data

The system includes a seed script that creates:
- 1 Admin user
- 10 Sample products across various categories
- Sample inventory levels

## 📱 Responsive Design

The system is fully responsive and works on:
- Desktop browsers
- Tablets
- Mobile devices

## 🛠️ Customization

### Adding New Product Categories
Edit `server/models/Product.js` and `client/admin-products.html`

### Changing Tax Rate
Edit `client/js/cart.js` (getTax method) and `server/routes/orders.js`

### Modifying Shipping Rules
Edit `client/js/cart.js` (getShipping method) and `server/routes/orders.js`

## 🐛 Troubleshooting

### MongoDB Connection Error
- Ensure MongoDB is running
- Check MONGODB_URI in .env file

### Admin Can't Login
- Verify admin credentials in .env
- Check if seed script ran successfully

### Products Not Showing
- Verify MongoDB connection
- Check browser console for errors
- Ensure backend server is running

## 📈 Future Enhancements

- Payment gateway integration (Stripe/PayPal)
- Email notifications
- Product reviews and ratings
- Wishlist functionality
- Advanced analytics
- Multi-image product gallery
- Discount codes and promotions
- CSV export for orders/products
- Advanced search with Elasticsearch

## 📄 License

MIT License - feel free to use this project for learning or commercial purposes.

## 👥 Support

For issues or questions:
1. Check the troubleshooting section
2. Review the code comments
3. Check MongoDB and server logs

## 🎯 Quick Start Commands

```powershell
# Install dependencies
npm install

# Copy environment file
Copy-Item .env.example .env

# Start development server
npm run dev

# Start client (separate terminal)
cd client
python -m http.server 8000
```

---

**Built with ❤️ for PEP Retail**
