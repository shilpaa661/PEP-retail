# PEP Retail System - Test Cases

## Test Environment
- **Application URL**: http://localhost:5000
- **Database**: MongoDB (localhost:27017/pep-retail)
- **Test Accounts**:
  - Admin: admin@pepretail.com / Admin@123
  - Customer 1: customer@pepretail.com / Customer@123
  - Customer 2: john.doe@pepretail.com / John@123

---

## 1. Authentication & Authorization Test Cases

### TC-AUTH-001: Admin Login
**Objective**: Verify admin can login and access admin dashboard  
**Preconditions**: Admin account exists in database  
**Test Steps**:
1. Navigate to http://localhost:5000/login.html
2. Enter email: admin@pepretail.com
3. Enter password: Admin@123
4. Click "Login" button
**Expected Result**: 
- Login successful
- Redirected to admin dashboard
- Admin menu visible (Dashboard, Products, Orders, Customers)
**Status**: [ ] Pass [ ] Fail

### TC-AUTH-002: Customer Login
**Objective**: Verify customer can login and access customer pages  
**Preconditions**: Customer account exists  
**Test Steps**:
1. Navigate to http://localhost:5000/login.html
2. Enter email: customer@pepretail.com
3. Enter password: Customer@123
4. Click "Login" button
**Expected Result**: 
- Login successful
- Redirected to products page
- Customer menu visible (Home, Products, Cart, My Orders)
- No admin menu options visible
**Status**: [ ] Pass [ ] Fail

### TC-AUTH-003: Invalid Credentials
**Objective**: Verify login fails with incorrect credentials  
**Test Steps**:
1. Navigate to login page
2. Enter email: test@test.com
3. Enter password: WrongPassword
4. Click "Login"
**Expected Result**: 
- Login fails
- Error message displayed: "Invalid email or password"
- User remains on login page
**Status**: [ ] Pass [ ] Fail

### TC-AUTH-004: Customer Registration
**Objective**: Verify new customer can register  
**Test Steps**:
1. Navigate to http://localhost:5000/register.html
2. Enter first name, last name, email, password, phone
3. Click "Register" button
**Expected Result**: 
- Registration successful
- Account created in database
- User logged in and redirected to products page
**Status**: [ ] Pass [ ] Fail

### TC-AUTH-005: Logout
**Objective**: Verify user can logout  
**Preconditions**: User is logged in  
**Test Steps**:
1. Click "Logout" in navigation menu
**Expected Result**: 
- User logged out
- JWT token removed from localStorage
- Redirected to login page
**Status**: [ ] Pass [ ] Fail

### TC-AUTH-006: Protected Route Access
**Objective**: Verify unauthenticated users cannot access protected routes  
**Preconditions**: User not logged in  
**Test Steps**:
1. Navigate to http://localhost:5000/orders.html
**Expected Result**: 
- Access denied
- Redirected to login page
**Status**: [ ] Pass [ ] Fail

### TC-AUTH-007: Admin-Only Access
**Objective**: Verify customers cannot access admin routes  
**Preconditions**: Logged in as customer  
**Test Steps**:
1. Navigate to http://localhost:5000/admin.html
**Expected Result**: 
- Access denied
- Error message or redirect
**Status**: [ ] Pass [ ] Fail

---

## 2. Product Management Test Cases

### TC-PROD-001: View Product Catalog
**Objective**: Verify all users can view product catalog  
**Test Steps**:
1. Navigate to http://localhost:5000/products.html
**Expected Result**: 
- 6 products displayed (cars and spare parts)
- Each product shows: image, name, price in ₹, category
- Products displayed in grid layout
**Status**: [ ] Pass [ ] Fail

### TC-PROD-002: Filter by Category
**Objective**: Verify products can be filtered by category  
**Test Steps**:
1. Navigate to products page
2. Click on "Sedans" category filter
**Expected Result**: 
- Only sedan products displayed
- Other categories hidden
- Product count updated
**Status**: [ ] Pass [ ] Fail

### TC-PROD-003: Search Products
**Objective**: Verify product search functionality  
**Test Steps**:
1. Navigate to products page
2. Enter "Toyota" in search box
**Expected Result**: 
- Only Toyota products displayed
- Search results match query
**Status**: [ ] Pass [ ] Fail

### TC-PROD-004: View Product Details
**Objective**: Verify product details page shows complete information  
**Test Steps**:
1. Click on "2024 Toyota Camry" product
**Expected Result**: 
- Product detail page opens
- Shows: name, description, price, category, SKU, stock
- "Add to Cart" button visible
- Price displayed in ₹ with Indian formatting
**Status**: [ ] Pass [ ] Fail

### TC-PROD-005: Admin - Add New Product
**Objective**: Verify admin can add new product  
**Preconditions**: Logged in as admin  
**Test Steps**:
1. Navigate to admin products page
2. Click "Add New Product" button
3. Fill in all fields (name, SKU, description, category, price, stock)
4. Select category: "Tyres & Wheels"
5. Click "Save"
**Expected Result**: 
- Product created successfully
- Product appears in products list
- Database updated
**Status**: [ ] Pass [ ] Fail

### TC-PROD-006: Admin - Edit Product
**Objective**: Verify admin can edit existing product  
**Preconditions**: Logged in as admin, product exists  
**Test Steps**:
1. Navigate to admin products page
2. Click "Edit" icon for a product
3. Change price to ₹3,000,000
4. Click "Save"
**Expected Result**: 
- Product updated successfully
- New price reflected in product list
- Price displayed in rupees format
**Status**: [ ] Pass [ ] Fail

### TC-PROD-007: Admin - Delete Product
**Objective**: Verify admin can delete product  
**Preconditions**: Logged in as admin, product exists  
**Test Steps**:
1. Navigate to admin products page
2. Click "Delete" icon for a product
3. Confirm deletion
**Expected Result**: 
- Product deleted successfully
- Product removed from list
- Database updated
**Status**: [ ] Pass [ ] Fail

### TC-PROD-008: Admin - Product Categories
**Objective**: Verify all vehicle and spare parts categories are available  
**Preconditions**: Logged in as admin  
**Test Steps**:
1. Navigate to admin products page
2. Click "Add New Product"
3. Open category dropdown
**Expected Result**: 
- Vehicle categories: Sedans, SUVs, Trucks, Sports Cars, Electric Vehicles, Luxury Cars
- Spare parts: Engine Parts, Tyres & Wheels, Electronics & Audio, Interior Parts, Exterior Parts, Brakes & Suspension, Oils & Fluids, Batteries, Filters & Belts, Maintenance & Tools, Other
**Status**: [ ] Pass [ ] Fail

### TC-PROD-009: Stock Display
**Objective**: Verify stock quantity is displayed correctly  
**Test Steps**:
1. View product with stock = 5
2. View product with stock = 0
**Expected Result**: 
- Product with stock shows "5 in stock"
- Out of stock product shows "Out of stock"
- Add to cart disabled for out of stock items
**Status**: [ ] Pass [ ] Fail

### TC-PROD-010: Currency Display - INR
**Objective**: Verify all prices display in Indian Rupees  
**Test Steps**:
1. Navigate to products page
2. View multiple products
**Expected Result**: 
- All prices display with ₹ symbol
- Prices formatted in Indian style (e.g., ₹24,06,999)
- No dollar signs visible
**Status**: [ ] Pass [ ] Fail

---

## 3. Shopping Cart Test Cases

### TC-CART-001: Add Product to Cart
**Objective**: Verify customer can add product to cart  
**Preconditions**: Logged in as customer  
**Test Steps**:
1. Navigate to products page
2. Click "Add to Cart" for "2024 Toyota Camry"
**Expected Result**: 
- Product added to cart
- Cart count badge updated
- Success message displayed
**Status**: [ ] Pass [ ] Fail

### TC-CART-002: View Cart
**Objective**: Verify cart displays all added products  
**Test Steps**:
1. Add 2 products to cart
2. Click "Cart" in navigation
**Expected Result**: 
- Cart page shows 2 products
- Each product shows: image, name, price, quantity, subtotal
- Total amount displayed in ₹
**Status**: [ ] Pass [ ] Fail

### TC-CART-003: Update Cart Quantity
**Objective**: Verify quantity can be updated in cart  
**Preconditions**: Product in cart  
**Test Steps**:
1. Navigate to cart page
2. Change quantity from 1 to 2
**Expected Result**: 
- Quantity updated
- Subtotal recalculated
- Total updated
**Status**: [ ] Pass [ ] Fail

### TC-CART-004: Remove from Cart
**Objective**: Verify product can be removed from cart  
**Test Steps**:
1. Navigate to cart page
2. Click "Remove" button for a product
**Expected Result**: 
- Product removed from cart
- Cart count decreased
- Total recalculated
**Status**: [ ] Pass [ ] Fail

### TC-CART-005: Empty Cart Display
**Objective**: Verify empty cart shows appropriate message  
**Test Steps**:
1. Remove all products from cart
**Expected Result**: 
- "Your cart is empty" message displayed
- "Continue Shopping" button visible
**Status**: [ ] Pass [ ] Fail

### TC-CART-006: Cart Persistence
**Objective**: Verify cart persists across sessions  
**Test Steps**:
1. Add products to cart
2. Logout
3. Login again
4. View cart
**Expected Result**: 
- Cart items retained
- Same products and quantities visible
**Status**: [ ] Pass [ ] Fail

---

## 4. Order Management Test Cases

### TC-ORDER-001: Place Order
**Objective**: Verify customer can place order from cart  
**Preconditions**: Logged in, products in cart  
**Test Steps**:
1. Navigate to cart page
2. Click "Proceed to Checkout"
3. Fill in shipping address
4. Select payment method
5. Click "Place Order"
**Expected Result**: 
- Order placed successfully
- Order number generated (ORD-timestamp format)
- Order appears in "My Orders"
- Cart cleared
- Stock reduced for ordered products
**Status**: [ ] Pass [ ] Fail

### TC-ORDER-002: View My Orders
**Objective**: Verify customer can view their order history  
**Preconditions**: Logged in, orders exist  
**Test Steps**:
1. Navigate to http://localhost:5000/orders.html
**Expected Result**: 
- All customer orders displayed
- Each order shows: order number, date, status, total in ₹
- Orders sorted by date (newest first)
**Status**: [ ] Pass [ ] Fail

### TC-ORDER-003: View Order Details
**Objective**: Verify order details page shows complete information  
**Test Steps**:
1. Navigate to My Orders
2. Click on an order
**Expected Result**: 
- Order details displayed: items, quantities, prices, total
- Order status visible
- Tracking number (if available)
- All prices in ₹
**Status**: [ ] Pass [ ] Fail

### TC-ORDER-004: Order Status - Delivered (Red)
**Objective**: Verify delivered orders display in red  
**Preconditions**: Order with status = "delivered"  
**Test Steps**:
1. View order with delivered status
**Expected Result**: 
- Status badge displays "delivered" in red color (#dc3545)
- Background color: #f8d7da
**Status**: [ ] Pass [ ] Fail

### TC-ORDER-005: Admin - View All Orders
**Objective**: Verify admin can view all customer orders  
**Preconditions**: Logged in as admin  
**Test Steps**:
1. Navigate to admin orders page
**Expected Result**: 
- All orders from all customers displayed
- Shows: order number, customer, date, status, total
- Can filter by status
**Status**: [ ] Pass [ ] Fail

### TC-ORDER-006: Admin - Update Order Status
**Objective**: Verify admin can update order status  
**Preconditions**: Logged in as admin, order exists  
**Test Steps**:
1. Navigate to admin orders page
2. Click "Update Status" for an order
3. Change status from "pending" to "shipped"
4. Add tracking number
5. Click "Save"
**Expected Result**: 
- Order status updated
- Status visible to customer
- Tracking number saved
**Status**: [ ] Pass [ ] Fail

### TC-ORDER-007: Order Number Auto-Generation
**Objective**: Verify order numbers are automatically generated  
**Test Steps**:
1. Place an order
**Expected Result**: 
- Order number generated automatically
- Format: ORD-{timestamp} (e.g., ORD-1733266382123)
- Unique for each order
**Status**: [ ] Pass [ ] Fail

### TC-ORDER-008: Stock Reduction on Order
**Objective**: Verify stock is reduced when order is placed  
**Preconditions**: Product stock = 5  
**Test Steps**:
1. Add product (qty 2) to cart
2. Place order
3. Check product stock
**Expected Result**: 
- Stock reduced by 2
- New stock = 3
- Database updated
**Status**: [ ] Pass [ ] Fail

---

## 5. Stock Management & Notifications Test Cases

### TC-STOCK-001: Low Stock Alert - WhatsApp
**Objective**: Verify low stock alert is triggered when stock falls below threshold  
**Preconditions**: Stock threshold = 10, product stock = 11  
**Test Steps**:
1. Place order to reduce stock to 8
**Expected Result**: 
- Low stock notification sent via WhatsApp/Azure Notification Hub
- Notification title: "🚨 Low Stock Alert - WhatsApp"
- Message includes: product name, SKU, current stock, threshold
**Status**: [ ] Pass [ ] Fail

### TC-STOCK-002: Out of Stock Alert - WhatsApp
**Objective**: Verify out of stock alert when stock reaches 0  
**Preconditions**: Product stock = 1  
**Test Steps**:
1. Place order for 1 unit
**Expected Result**: 
- Out of stock notification sent
- Notification title: "❌ OUT OF STOCK - WhatsApp Alert"
- Message includes: product name, SKU, stock = 0
**Status**: [ ] Pass [ ] Fail

### TC-STOCK-003: Admin - Manual Stock Alert
**Objective**: Verify admin can manually send stock alerts  
**Preconditions**: Logged in as admin  
**Test Steps**:
1. Navigate to admin dashboard
2. Click "Send WhatsApp Alerts" button
**Expected Result**: 
- Alert success message displayed
- Shows count of low stock and out of stock items
- Notifications sent to configured admin numbers
**Status**: [ ] Pass [ ] Fail

### TC-STOCK-004: Stock Threshold Settings
**Objective**: Verify admin can configure stock threshold  
**Test Steps**:
1. Navigate to admin dashboard
2. Click "Settings" button
3. Change stock threshold to 15
4. Click "Save"
**Expected Result**: 
- Threshold saved to localStorage
- New threshold applied to alerts
**Status**: [ ] Pass [ ] Fail

### TC-STOCK-005: WhatsApp Notification - Order Confirmation
**Objective**: Verify customer receives order confirmation via WhatsApp  
**Preconditions**: Customer has phone number  
**Test Steps**:
1. Place order
**Expected Result**: 
- WhatsApp notification sent to customer
- Title: "✅ Order Confirmed - WhatsApp"
- Message includes: order number, total in Rupees, item count, status
**Status**: [ ] Pass [ ] Fail

### TC-STOCK-006: WhatsApp Notification - Order Status Update
**Objective**: Verify customer receives status update notification  
**Test Steps**:
1. Admin updates order status to "shipped"
**Expected Result**: 
- WhatsApp notification sent
- Title: "🚚 Order Update - WhatsApp"
- Message includes: order number, new status, tracking number
**Status**: [ ] Pass [ ] Fail

### TC-STOCK-007: WhatsApp Dashboard Indicator
**Objective**: Verify WhatsApp indicator appears on admin dashboard  
**Test Steps**:
1. Navigate to admin dashboard
2. View "Low Stock Alert" section
**Expected Result**: 
- Green WhatsApp icon visible with pulse animation
- Tooltip: "WhatsApp notifications enabled"
**Status**: [ ] Pass [ ] Fail

### TC-STOCK-008: Stock Summary Notification
**Objective**: Verify daily stock summary notification format  
**Preconditions**: Multiple low stock products  
**Test Steps**:
1. Click "Send WhatsApp Alerts"
**Expected Result**: 
- Notification title: "📊 WhatsApp Daily Stock Summary"
- Message lists all low stock products with: name, stock, SKU
- Message ends with "Please review inventory levels"
**Status**: [ ] Pass [ ] Fail

---

## 6. Chatbot Test Cases

### TC-BOT-001: Chatbot Widget Visibility
**Objective**: Verify chatbot widget appears on all pages  
**Test Steps**:
1. Navigate to any page (home, products, cart, orders)
**Expected Result**: 
- Green floating chatbot button visible in bottom-right
- WhatsApp-style icon displayed
**Status**: [ ] Pass [ ] Fail

### TC-BOT-002: Open/Close Chatbot
**Objective**: Verify chatbot can be opened and closed  
**Test Steps**:
1. Click chatbot button
2. Click close button
**Expected Result**: 
- Chat window opens with smooth animation
- Chat window closes when close button clicked
**Status**: [ ] Pass [ ] Fail

### TC-BOT-003: Stock Availability Query
**Objective**: Verify bot responds to stock queries  
**Test Steps**:
1. Open chatbot
2. Type: "Is 2024 Toyota Camry in stock?"
3. Send message
**Expected Result**: 
- Bot responds with stock availability
- Message includes: product name, stock quantity, price in ₹
**Status**: [ ] Pass [ ] Fail

### TC-BOT-004: Order Status Query - Authenticated
**Objective**: Verify bot shows order status for logged-in users  
**Preconditions**: Logged in, order exists  
**Test Steps**:
1. Open chatbot
2. Type: "Track my orders"
**Expected Result**: 
- Bot displays all user orders
- Each order shows: number, status, total in ₹, date
- Status badges colored appropriately
**Status**: [ ] Pass [ ] Fail

### TC-BOT-005: Order Status Query - Unauthenticated
**Objective**: Verify bot prompts login for order queries  
**Preconditions**: Not logged in  
**Test Steps**:
1. Open chatbot
2. Type: "Check order status"
**Expected Result**: 
- Bot responds: "Please login to view your orders"
- Provides link to login page
**Status**: [ ] Pass [ ] Fail

### TC-BOT-006: Product Not Found
**Objective**: Verify bot handles unknown product queries  
**Test Steps**:
1. Open chatbot
2. Type: "Is XYZ product available?"
**Expected Result**: 
- Bot responds: "Sorry, I couldn't find a product matching 'XYZ'"
- Suggests trying different name
**Status**: [ ] Pass [ ] Fail

### TC-BOT-007: Greeting Message
**Objective**: Verify bot shows welcome message on open  
**Test Steps**:
1. Open chatbot
**Expected Result**: 
- Welcome message displayed
- Suggests available commands (stock check, order tracking)
**Status**: [ ] Pass [ ] Fail

---

## 7. Admin Dashboard Test Cases

### TC-DASH-001: Dashboard Statistics
**Objective**: Verify admin dashboard displays correct statistics  
**Preconditions**: Logged in as admin  
**Test Steps**:
1. Navigate to admin dashboard
**Expected Result**: 
- Total Customers count displayed
- Total Orders count displayed
- Active Products count displayed
- Total Revenue displayed in ₹ with Indian formatting
**Status**: [ ] Pass [ ] Fail

### TC-DASH-002: Orders by Status
**Objective**: Verify dashboard shows order counts by status  
**Test Steps**:
1. View admin dashboard
**Expected Result**: 
- Pending orders count shown
- Processing orders count shown
- Shipped orders count shown
- Delivered orders count shown (in red)
**Status**: [ ] Pass [ ] Fail

### TC-DASH-003: Recent Orders List
**Objective**: Verify recent orders are displayed on dashboard  
**Test Steps**:
1. View admin dashboard
**Expected Result**: 
- Last 10 orders displayed
- Each order shows: number, customer, total in ₹, status
- Orders sorted by date (newest first)
**Status**: [ ] Pass [ ] Fail

### TC-DASH-004: Low Stock Products
**Objective**: Verify dashboard shows low stock products  
**Test Steps**:
1. View admin dashboard
**Expected Result**: 
- Products with stock <= threshold displayed
- Each product shows: name, stock quantity, SKU
- WhatsApp indicator icon visible
**Status**: [ ] Pass [ ] Fail

### TC-DASH-005: Revenue Display - Rupees
**Objective**: Verify total revenue displays in rupees  
**Test Steps**:
1. View admin dashboard
2. Check "Total Revenue" stat card
**Expected Result**: 
- Revenue displayed with ₹ symbol
- Formatted in Indian style (e.g., ₹48,13,998)
- No dollar signs
**Status**: [ ] Pass [ ] Fail

---

## 8. Azure Integration Test Cases

### TC-AZURE-001: Azure Notification Hub Configuration
**Objective**: Verify Azure Notification Hub is configured  
**Test Steps**:
1. Check .env file for AZURE_NOTIFICATION_HUB_CONNECTION_STRING
2. Check .env file for AZURE_NOTIFICATION_HUB_NAME
3. Start server
**Expected Result**: 
- If configured: "Azure Notification Hub service initialized" in logs
- If not configured: "Notification service disabled" in logs
**Status**: [ ] Pass [ ] Fail

### TC-AZURE-002: Azure App Insights Logging
**Objective**: Verify Azure Application Insights logs events  
**Preconditions**: APPINSIGHTS_CONNECTION_STRING configured  
**Test Steps**:
1. Login as customer
2. Place an order
3. Check Azure Portal logs
**Expected Result**: 
- CustomerLogin event logged
- OrderPlaced event logged
- All events contain customDimensions
**Status**: [ ] Pass [ ] Fail

### TC-AZURE-003: Low Stock Event Logging
**Objective**: Verify low stock events are logged to Azure  
**Test Steps**:
1. Trigger low stock alert
2. Check Azure Application Insights
**Expected Result**: 
- LowStockNotificationsSent event logged
- Event includes: lowStockCount, outOfStockCount
**Status**: [ ] Pass [ ] Fail

### TC-AZURE-004: Notification Service Fallback
**Objective**: Verify system works without Azure credentials  
**Test Steps**:
1. Remove Azure credentials from .env
2. Restart server
3. Place order
**Expected Result**: 
- Server starts successfully
- Orders work normally
- Notification logs show: "Service not configured"
- No errors thrown
**Status**: [ ] Pass [ ] Fail

---

## 9. Database Test Cases

### TC-DB-001: MongoDB Connection
**Objective**: Verify application connects to MongoDB  
**Test Steps**:
1. Start MongoDB service
2. Start application server
**Expected Result**: 
- "MongoDB Connected" in server logs
- No connection errors
**Status**: [ ] Pass [ ] Fail

### TC-DB-002: Database Seeding
**Objective**: Verify database seeds on first run  
**Test Steps**:
1. Clear database
2. Start server
**Expected Result**: 
- Admin user created
- Customer user created
- Second customer user created
- 6 sample products created
- "Database seeding completed" in logs
**Status**: [ ] Pass [ ] Fail

### TC-DB-003: Data Persistence
**Objective**: Verify data persists after server restart  
**Test Steps**:
1. Create a product
2. Stop server
3. Start server
4. Check if product exists
**Expected Result**: 
- Product still exists in database
- All fields retained
**Status**: [ ] Pass [ ] Fail

### TC-DB-004: Reseed Script
**Objective**: Verify reseed script clears and recreates data  
**Test Steps**:
1. Run: node server/scripts/reseed.js
**Expected Result**: 
- All products deleted
- All orders deleted
- Users retained
- New products created
**Status**: [ ] Pass [ ] Fail

---

## 10. Security Test Cases

### TC-SEC-001: JWT Token Expiration
**Objective**: Verify JWT tokens expire after 7 days  
**Test Steps**:
1. Login
2. Extract JWT token
3. Wait 7 days (or modify token expiry in code for testing)
4. Try to access protected route
**Expected Result**: 
- Token expired
- Access denied
- Redirected to login
**Status**: [ ] Pass [ ] Fail

### TC-SEC-002: Password Hashing
**Objective**: Verify passwords are hashed in database  
**Test Steps**:
1. Register new user with password "Test@123"
2. Check database for user record
**Expected Result**: 
- Password field contains bcrypt hash
- Password is not stored in plain text
- Hash starts with "$2a$" or "$2b$"
**Status**: [ ] Pass [ ] Fail

### TC-SEC-003: SQL Injection Prevention
**Objective**: Verify system prevents SQL injection (MongoDB injection)  
**Test Steps**:
1. Login form, enter email: { "$ne": null }
2. Submit
**Expected Result**: 
- Login fails
- No database breach
- Error handled gracefully
**Status**: [ ] Pass [ ] Fail

### TC-SEC-004: XSS Prevention
**Objective**: Verify system prevents cross-site scripting  
**Test Steps**:
1. Create product with name: `<script>alert('XSS')</script>`
2. View product on products page
**Expected Result**: 
- Script not executed
- Text displayed as plain text
- No alert shown
**Status**: [ ] Pass [ ] Fail

### TC-SEC-005: CORS Configuration
**Objective**: Verify CORS is properly configured  
**Test Steps**:
1. Try to access API from different origin
**Expected Result**: 
- CORS headers present in response
- Allowed origins configured
**Status**: [ ] Pass [ ] Fail

---

## 11. UI/UX Test Cases

### TC-UI-001: Responsive Design - Mobile
**Objective**: Verify UI works on mobile devices  
**Test Steps**:
1. Open application in mobile view (375x667)
2. Navigate through pages
**Expected Result**: 
- All elements visible and accessible
- Navigation menu adapts to mobile
- Buttons and forms usable
- No horizontal scroll
**Status**: [ ] Pass [ ] Fail

### TC-UI-002: Responsive Design - Tablet
**Objective**: Verify UI works on tablets  
**Test Steps**:
1. Open application in tablet view (768x1024)
**Expected Result**: 
- Grid layout adjusts appropriately
- All features accessible
**Status**: [ ] Pass [ ] Fail

### TC-UI-003: Navigation Menu
**Objective**: Verify navigation menu works correctly  
**Test Steps**:
1. Click each menu item
**Expected Result**: 
- All links navigate to correct pages
- Active page highlighted
- Menu consistent across pages
**Status**: [ ] Pass [ ] Fail

### TC-UI-004: Form Validation
**Objective**: Verify form validation works  
**Test Steps**:
1. Try to submit empty login form
2. Try to submit empty registration form
**Expected Result**: 
- Required field errors shown
- Form not submitted until valid
- Clear error messages
**Status**: [ ] Pass [ ] Fail

### TC-UI-005: Loading States
**Objective**: Verify loading indicators appear during operations  
**Test Steps**:
1. Place an order
2. Load products list
**Expected Result**: 
- Loading indicator shown during API calls
- Button disabled during submission
- User cannot double-submit
**Status**: [ ] Pass [ ] Fail

### TC-UI-006: Error Messages
**Objective**: Verify error messages are user-friendly  
**Test Steps**:
1. Trigger various errors (network, validation, etc.)
**Expected Result**: 
- Clear, readable error messages
- Error messages provide guidance
- No raw error objects shown to user
**Status**: [ ] Pass [ ] Fail

### TC-UI-007: Success Messages
**Objective**: Verify success messages appear for actions  
**Test Steps**:
1. Add product to cart
2. Place order
3. Update product
**Expected Result**: 
- Success message shown
- Message disappears after few seconds
- Message is clear and specific
**Status**: [ ] Pass [ ] Fail

---

## 12. Currency & Localization Test Cases

### TC-CURR-001: Rupee Symbol Display
**Objective**: Verify ₹ symbol displays correctly everywhere  
**Test Steps**:
1. Check products page
2. Check cart page
3. Check orders page
4. Check admin dashboard
**Expected Result**: 
- All prices show ₹ symbol
- No $ symbols visible anywhere
**Status**: [ ] Pass [ ] Fail

### TC-CURR-002: Indian Number Formatting
**Objective**: Verify numbers formatted in Indian style  
**Test Steps**:
1. View price: 2406999
**Expected Result**: 
- Displayed as: ₹24,06,999
- Commas at correct positions (Indian format)
**Status**: [ ] Pass [ ] Fail

### TC-CURR-003: WhatsApp Notifications - Rupees
**Objective**: Verify WhatsApp notifications show "Rupees" not ₹  
**Test Steps**:
1. Place order to trigger notification
**Expected Result**: 
- Notification shows: "Total: Rupees 24,06,999"
- Uses word "Rupees" instead of ₹ symbol
**Status**: [ ] Pass [ ] Fail

### TC-CURR-004: Price Calculations
**Objective**: Verify price calculations are accurate  
**Test Steps**:
1. Add product (₹2,406,999) with quantity 2 to cart
**Expected Result**: 
- Subtotal: ₹48,13,998
- Calculation accurate
- No rounding errors
**Status**: [ ] Pass [ ] Fail

---

## 13. Performance Test Cases

### TC-PERF-001: Page Load Time
**Objective**: Verify pages load within acceptable time  
**Test Steps**:
1. Measure time to load products page
2. Measure time to load dashboard
**Expected Result**: 
- Pages load within 3 seconds
- No long delays
**Status**: [ ] Pass [ ] Fail

### TC-PERF-002: API Response Time
**Objective**: Verify API responds quickly  
**Test Steps**:
1. Make GET /api/products request
2. Make POST /api/orders request
**Expected Result**: 
- Responses within 500ms for simple queries
- No timeout errors
**Status**: [ ] Pass [ ] Fail

### TC-PERF-003: Concurrent Users
**Objective**: Verify system handles multiple users  
**Test Steps**:
1. Login with 3 different users simultaneously
2. Each places an order
**Expected Result**: 
- All orders processed successfully
- No conflicts or errors
- Stock updated correctly
**Status**: [ ] Pass [ ] Fail

---

## 14. Integration Test Cases

### TC-INT-001: End-to-End Order Flow
**Objective**: Verify complete order flow from browse to delivery  
**Test Steps**:
1. Customer logs in
2. Browses products
3. Adds to cart
4. Places order
5. Admin views order
6. Admin updates status to shipped
7. Customer views updated status
**Expected Result**: 
- Complete flow works seamlessly
- All data persisted correctly
- Notifications sent at appropriate steps
**Status**: [ ] Pass [ ] Fail

### TC-INT-002: Stock Management Flow
**Objective**: Verify stock management integrates properly  
**Test Steps**:
1. Check initial stock = 10
2. Place order for 2 units (stock = 8)
3. Verify low stock alert triggered
4. Admin adds 10 units (stock = 18)
5. Verify alert cleared
**Expected Result**: 
- Stock updates correctly
- Alerts trigger at right times
- Admin can manage stock
**Status**: [ ] Pass [ ] Fail

### TC-INT-003: Multi-Customer Orders
**Objective**: Verify multiple customers can order same product  
**Test Steps**:
1. Customer 1 adds product to cart
2. Customer 2 adds same product to cart
3. Both place orders
**Expected Result**: 
- Both orders successful
- Stock reduced by combined quantity
- No race conditions
**Status**: [ ] Pass [ ] Fail

---

## 15. Notification Service Test Cases

### TC-NOTIF-001: Azure Notification Hub - Broadcast
**Objective**: Verify broadcast notifications work  
**Preconditions**: Azure NH configured  
**Test Steps**:
1. Trigger low stock alert with multiple low stock items
**Expected Result**: 
- Notification sent to all admin devices
- Broadcast includes all products
**Status**: [ ] Pass [ ] Fail

### TC-NOTIF-002: Targeted Notifications
**Objective**: Verify notifications sent to specific users  
**Test Steps**:
1. Place order as customer
**Expected Result**: 
- Notification sent to that customer's phone only
- Other customers don't receive it
**Status**: [ ] Pass [ ] Fail

### TC-NOTIF-003: Notification Payload Structure
**Objective**: Verify notification data structure is correct  
**Test Steps**:
1. Trigger notification
2. Check notification payload
**Expected Result**: 
- Contains: title, body, data object
- Data includes: type, timestamp, platform: 'whatsapp'
- All required fields present
**Status**: [ ] Pass [ ] Fail

### TC-NOTIF-004: WhatsApp Platform Indicator
**Objective**: Verify notifications tagged with whatsapp platform  
**Test Steps**:
1. Send any notification
2. Check data payload
**Expected Result**: 
- data.platform = 'whatsapp'
- Helps identify notification source
**Status**: [ ] Pass [ ] Fail

---

## Test Execution Summary

**Total Test Cases**: 85

### By Category:
- Authentication & Authorization: 7 cases
- Product Management: 10 cases
- Shopping Cart: 6 cases
- Order Management: 8 cases
- Stock Management & Notifications: 8 cases
- Chatbot: 7 cases
- Admin Dashboard: 5 cases
- Azure Integration: 4 cases
- Database: 4 cases
- Security: 5 cases
- UI/UX: 7 cases
- Currency & Localization: 4 cases
- Performance: 3 cases
- Integration: 3 cases
- Notification Service: 4 cases

### Priority Levels:
- **P0 (Critical)**: 25 cases - Must pass before release
- **P1 (High)**: 35 cases - Should pass before release
- **P2 (Medium)**: 20 cases - Can be fixed in next iteration
- **P3 (Low)**: 5 cases - Nice to have

### Test Environment Setup:
```bash
# Start MongoDB
mongod --port 27017

# Start Application
cd PEP-retail
npm start

# Verify server running
curl http://localhost:5000
```

### Test Data:
- Admin: admin@pepretail.com / Admin@123
- Customer 1: customer@pepretail.com / Customer@123
- Customer 2: john.doe@pepretail.com / John@123
- Stock Threshold: 10
- Sample Products: 6 (cars and spare parts)

### Notes:
- Test with Azure credentials to test notification features
- Test without credentials to verify fallback behavior
- Use different browsers for compatibility testing
- Test on mobile devices for responsive design
- Clear browser cache between test runs for accurate results
