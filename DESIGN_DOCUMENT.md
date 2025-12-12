# PEP Retail System - Design Document

## Executive Summary

PEP Retail is a comprehensive e-commerce platform built with Node.js and MongoDB, featuring customer-facing shopping functionality, administrative management tools, and an intelligent chatbot for customer support. The system is designed for scalability, maintainability, and cloud deployment on Microsoft Azure.

---

## Table of Contents

1. [System Overview](#system-overview)
2. [Architecture Design](#architecture-design)
3. [Technology Stack](#technology-stack)
4. [System Components](#system-components)
5. [Data Architecture](#data-architecture)
6. [API Design](#api-design)
7. [Security Architecture](#security-architecture)
8. [Deployment Architecture](#deployment-architecture)
9. [Scalability & Performance](#scalability-performance)
10. [Integration Points](#integration-points)
11. [Future Enhancements](#future-enhancements)

---

## 1. System Overview

### 1.1 Purpose
PEP Retail provides an end-to-end e-commerce solution enabling businesses to:
- Manage product catalog and inventory
- Process customer orders
- Track shipments and deliveries
- Provide automated customer support via chatbot
- Send WhatsApp notifications for order updates

### 1.2 Key Features
- **Customer Portal**: Product browsing, cart management, order placement
- **Admin Dashboard**: Product/order/customer management, analytics
- **Intelligent Chatbot**: Natural language processing for customer queries
- **WhatsApp Integration**: Automated notifications via Azure Communication Services
- **RESTful API**: Comprehensive backend services
- **Responsive Design**: Mobile-first UI approach

### 1.3 Users
- **Customers**: Browse products, place orders, track shipments
- **Administrators**: Manage inventory, process orders, view analytics
- **System**: Automated notifications and background jobs

---

## 2. Architecture Design

### 2.1 High-Level Architecture

```
┌─────────────────────────────────────────────────────────────────────┐
│                         CLIENT TIER (Browser)                        │
├─────────────────────────────────────────────────────────────────────┤
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐             │
│  │   Customer   │  │    Admin     │  │   Chatbot    │             │
│  │   Frontend   │  │   Frontend   │  │   Interface  │             │
│  │  (HTML/CSS)  │  │  (HTML/CSS)  │  │  (HTML/CSS)  │             │
│  └──────┬───────┘  └──────┬───────┘  └──────┬───────┘             │
│         │                 │                  │                      │
│         └─────────────────┴──────────────────┘                      │
│                           │                                         │
└───────────────────────────┼─────────────────────────────────────────┘
                            │
                    ┌───────▼────────┐
                    │   HTTPS/WSS    │
                    └───────┬────────┘
                            │
┌───────────────────────────┼─────────────────────────────────────────┐
│                    APPLICATION TIER                                  │
├─────────────────────────────────────────────────────────────────────┤
│  ┌─────────────────────────────────────────────────────────────┐   │
│  │              Main Application Server (Node.js)               │   │
│  │                     Express.js Framework                     │   │
│  ├─────────────────────────────────────────────────────────────┤   │
│  │                                                               │   │
│  │  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │   │
│  │  │   Products   │  │    Orders    │  │  Customers   │      │   │
│  │  │    Routes    │  │    Routes    │  │    Routes    │      │   │
│  │  └──────────────┘  └──────────────┘  └──────────────┘      │   │
│  │                                                               │   │
│  │  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │   │
│  │  │     Auth     │  │   Chatbot    │  │    Admin     │      │   │
│  │  │    Routes    │  │    Routes    │  │    Routes    │      │   │
│  │  └──────────────┘  └──────────────┘  └──────────────┘      │   │
│  │                                                               │   │
│  │  ┌──────────────────────────────────────────────────────┐   │   │
│  │  │              Middleware Layer                         │   │   │
│  │  │  • Authentication (JWT)                               │   │   │
│  │  │  • Authorization (Role-based)                         │   │   │
│  │  │  • Error Handling                                     │   │   │
│  │  │  • Request Validation                                 │   │   │
│  │  │  • Logging (Morgan)                                   │   │   │
│  │  └──────────────────────────────────────────────────────┘   │   │
│  │                                                               │   │
│  └───────────────────────────┬───────────────────────────────────┘   │
│                              │                                       │
│  ┌───────────────────────────┼───────────────────────────────────┐   │
│  │  WhatsApp Notification Microservice (Port 3001)              │   │
│  │  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │   │
│  │  │ Notification │  │    Azure     │  │   Message    │      │   │
│  │  │     API      │  │Communication │  │    Queue     │      │   │
│  │  │  Endpoints   │  │   Services   │  │  (Optional)  │      │   │
│  │  └──────────────┘  └──────────────┘  └──────────────┘      │   │
│  └───────────────────────────────────────────────────────────┘   │
└───────────────────────────┬─────────────────────────────────────────┘
                            │
┌───────────────────────────┼─────────────────────────────────────────┐
│                       DATA TIER                                      │
├─────────────────────────────────────────────────────────────────────┤
│  ┌─────────────────────────────────────────────────────────────┐   │
│  │                   MongoDB Database                           │   │
│  │                                                               │   │
│  │  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐    │   │
│  │  │  Users   │  │ Products │  │  Orders  │  │Customers │    │   │
│  │  │Collection│  │Collection│  │Collection│  │Collection│    │   │
│  │  └──────────┘  └──────────┘  └──────────┘  └──────────┘    │   │
│  │                                                               │   │
│  │  ┌──────────┐  ┌──────────┐                                 │   │
│  │  │   Cart   │  │ Sessions │                                 │   │
│  │  │Collection│  │Collection│                                 │   │
│  │  └──────────┘  └──────────┘                                 │   │
│  │                                                               │   │
│  └─────────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────┐
│                    EXTERNAL SERVICES                                 │
├─────────────────────────────────────────────────────────────────────┤
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐             │
│  │    Azure     │  │   WhatsApp   │  │   Payment    │             │
│  │Communication │  │   Business   │  │   Gateway    │             │
│  │   Services   │  │   Platform   │  │  (Future)    │             │
│  └──────────────┘  └──────────────┘  └──────────────┘             │
└─────────────────────────────────────────────────────────────────────┘
```

### 2.2 Component Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                      PEP RETAIL SYSTEM                           │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│                       FRONTEND LAYER                             │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ┌────────────────────┐        ┌────────────────────┐          │
│  │  Customer Portal   │        │   Admin Portal     │          │
│  ├────────────────────┤        ├────────────────────┤          │
│  │ • Home Page        │        │ • Dashboard        │          │
│  │ • Products Page    │        │ • Products Mgmt    │          │
│  │ • Product Details  │        │ • Orders Mgmt      │          │
│  │ • Shopping Cart    │        │ • Customers Mgmt   │          │
│  │ • Checkout         │        │ • Analytics        │          │
│  │ • Order Tracking   │        │ • Settings         │          │
│  └────────────────────┘        └────────────────────┘          │
│                                                                  │
│  ┌────────────────────────────────────────────────────────┐    │
│  │              Chatbot Interface                          │    │
│  │  • Natural Language Input                               │    │
│  │  • Product Queries                                      │    │
│  │  • Order Status Tracking                                │    │
│  │  • Stock Availability                                   │    │
│  └────────────────────────────────────────────────────────┘    │
│                                                                  │
│  ┌────────────────────────────────────────────────────────┐    │
│  │          Common UI Components (client/js/)              │    │
│  │  • api.js          - API client wrapper                 │    │
│  │  • cart.js         - Cart management                    │    │
│  │  • auth.js         - Authentication utilities           │    │
│  │  • products.js     - Product listing & filtering        │    │
│  │  • admin.js        - Admin dashboard logic              │    │
│  └────────────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│                      BACKEND LAYER                               │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ┌────────────────────────────────────────────────────────┐    │
│  │                Main Application (Port 5000/8080)        │    │
│  │                                                          │    │
│  │  ┌──────────────────────────────────────────────────┐  │    │
│  │  │            Route Handlers                         │  │    │
│  │  │                                                    │  │    │
│  │  │  /api/auth        - Login, Register, Token       │  │    │
│  │  │  /api/products    - CRUD, Search, Filter         │  │    │
│  │  │  /api/orders      - Create, Read, Update         │  │    │
│  │  │  /api/customers   - Customer management          │  │    │
│  │  │  /api/cart        - Add, Remove, Update items    │  │    │
│  │  │  /api/bot         - Chatbot message processing   │  │    │
│  │  │  /api/admin       - Admin-only operations        │  │    │
│  │  └──────────────────────────────────────────────────┘  │    │
│  │                                                          │    │
│  │  ┌──────────────────────────────────────────────────┐  │    │
│  │  │          Business Logic Services                  │  │    │
│  │  │                                                    │  │    │
│  │  │  • Product Service    - Inventory management     │  │    │
│  │  │  • Order Service      - Order processing         │  │    │
│  │  │  • Auth Service       - JWT & sessions           │  │    │
│  │  │  • Bot Service        - NLP & responses          │  │    │
│  │  │  • Notification Srv   - WhatsApp integration     │  │    │
│  │  └──────────────────────────────────────────────────┘  │    │
│  │                                                          │    │
│  │  ┌──────────────────────────────────────────────────┐  │    │
│  │  │              Middleware Stack                     │  │    │
│  │  │                                                    │  │    │
│  │  │  1. CORS           - Cross-origin requests       │  │    │
│  │  │  2. Body Parser    - JSON/URL parsing            │  │    │
│  │  │  3. Morgan         - HTTP logging                │  │    │
│  │  │  4. Auth Verify    - JWT validation              │  │    │
│  │  │  5. Admin Check    - Role authorization          │  │    │
│  │  │  6. Error Handler  - Centralized errors          │  │    │
│  │  └──────────────────────────────────────────────────┘  │    │
│  └────────────────────────────────────────────────────────┘    │
│                                                                  │
│  ┌────────────────────────────────────────────────────────┐    │
│  │     WhatsApp Notification Microservice (Port 3001)     │    │
│  │                                                          │    │
│  │  ┌──────────────────────────────────────────────────┐  │    │
│  │  │         Notification API Endpoints                │  │    │
│  │  │                                                    │  │    │
│  │  │  POST /api/notifications/send          - Single  │  │    │
│  │  │  POST /api/notifications/send-bulk     - Bulk    │  │    │
│  │  │  POST /api/notifications/order-update  - Orders  │  │    │
│  │  │  POST /api/notifications/low-stock     - Stock   │  │    │
│  │  │  GET  /api/notifications/status/:id    - Status  │  │    │
│  │  │  GET  /api/health                      - Health  │  │    │
│  │  └──────────────────────────────────────────────────┘  │    │
│  │                                                          │    │
│  │  ┌──────────────────────────────────────────────────┐  │    │
│  │  │         Azure Communication Integration           │  │    │
│  │  │                                                    │  │    │
│  │  │  • Connection management                          │  │    │
│  │  │  • Message formatting                             │  │    │
│  │  │  • Template processing                            │  │    │
│  │  │  • Retry logic                                    │  │    │
│  │  │  • Error handling                                 │  │    │
│  │  └──────────────────────────────────────────────────┘  │    │
│  └────────────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│                      DATABASE LAYER                              │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ┌────────────────────────────────────────────────────────┐    │
│  │              MongoDB (Mongoose ODM)                     │    │
│  │                                                          │    │
│  │  ┌──────────────────────────────────────────────────┐  │    │
│  │  │            Data Models (Schemas)                  │  │    │
│  │  │                                                    │  │    │
│  │  │  • User         - Authentication & profiles       │  │    │
│  │  │  • Product      - Catalog & inventory            │  │    │
│  │  │  • Order        - Transactions & tracking        │  │    │
│  │  │  • Customer     - Contact & preferences          │  │    │
│  │  │  • Cart         - Session shopping carts         │  │    │
│  │  └──────────────────────────────────────────────────┘  │    │
│  │                                                          │    │
│  │  ┌──────────────────────────────────────────────────┐  │    │
│  │  │          Database Operations                      │  │    │
│  │  │                                                    │  │    │
│  │  │  • CRUD operations                                │  │    │
│  │  │  • Full-text search                               │  │    │
│  │  │  • Aggregation pipelines                          │  │    │
│  │  │  • Indexing & optimization                        │  │    │
│  │  │  • Transactions (orders)                          │  │    │
│  │  └──────────────────────────────────────────────────┘  │    │
│  └────────────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────────────┘
```

### 2.3 Request Flow Diagram

```
Customer Places Order - Request Flow
────────────────────────────────────────────────────────────────

1. USER INTERACTION
   ┌──────────┐
   │ Customer │
   │  Browser │
   └─────┬────┘
         │ 1. Add items to cart
         │ 2. Click "Checkout"
         ▼
   ┌──────────────┐
   │  cart.js     │ ← Frontend cart management
   │  (Client)    │
   └─────┬────────┘
         │ 3. POST /api/orders/create
         │    { items, customer, shipping }
         ▼

2. API LAYER
   ┌──────────────┐
   │  Express.js  │
   │  Router      │
   └─────┬────────┘
         │ 4. Route to orders handler
         ▼
   ┌──────────────┐
   │ Auth         │ ← 5. Verify JWT token
   │ Middleware   │
   └─────┬────────┘
         │ 6. Token valid, continue
         ▼

3. BUSINESS LOGIC
   ┌──────────────┐
   │ Order        │ ← 7. Process order
   │ Controller   │    • Validate items
   └─────┬────────┘    • Check stock
         │             • Calculate total
         │ 8. Create order document
         ▼
   ┌──────────────┐
   │ MongoDB      │ ← 9. Save to database
   │ (Orders)     │    • Generate order number
   └─────┬────────┘    • Update inventory
         │ 10. Order saved
         ▼

4. POST-PROCESSING
   ┌──────────────┐
   │ Notification │ ← 11. Trigger notification
   │ Service      │
   └─────┬────────┘
         │ 12. Call WhatsApp microservice
         ▼
   ┌──────────────┐
   │ WhatsApp     │ ← 13. Send order confirmation
   │ Microservice │     via Azure Communication
   └─────┬────────┘
         │ 14. Message sent
         ▼

5. RESPONSE
   ┌──────────────┐
   │  Express.js  │ ← 15. Return order details
   │  Response    │     { orderId, status, ... }
   └─────┬────────┘
         │ 16. JSON response
         ▼
   ┌──────────────┐
   │  Customer    │ ← 17. Display confirmation
   │  Browser     │     Redirect to order page
   └──────────────┘
```

---

## 3. Technology Stack

### 3.1 Frontend Technologies
- **HTML5**: Semantic markup, responsive structure
- **CSS3**: Flexbox, Grid, animations, mobile-first design
- **JavaScript (ES6+)**: Vanilla JS for DOM manipulation
- **Fetch API**: Asynchronous HTTP requests
- **Local Storage**: Session and cart persistence

### 3.2 Backend Technologies
- **Node.js (v18+)**: JavaScript runtime
- **Express.js (v4.18+)**: Web application framework
- **Mongoose (v7.0+)**: MongoDB object modeling
- **JWT (jsonwebtoken)**: Authentication tokens
- **bcryptjs**: Password hashing
- **cors**: Cross-origin resource sharing
- **morgan**: HTTP request logging
- **dotenv**: Environment configuration

### 3.3 Database
- **MongoDB**: NoSQL document database
- **Mongoose**: ODM for schema validation
- **MongoDB Atlas / Azure Cosmos DB**: Cloud hosting options

### 3.4 Microservices
- **WhatsApp Notification Service**
  - Node.js + Express
  - Azure Communication Services SDK
  - axios for HTTP requests

### 3.5 DevOps & Deployment
- **Docker**: Containerization
- **Docker Compose**: Multi-container orchestration
- **Azure App Service**: PaaS hosting
- **Azure Cosmos DB**: Managed MongoDB
- **Azure Communication Services**: WhatsApp integration
- **Git**: Version control
- **GitHub Actions**: CI/CD pipelines

### 3.6 Testing
- **Jasmine**: BDD testing framework
- **Supertest**: HTTP assertions
- **MongoDB Memory Server**: In-memory testing database

---

## 4. System Components

### 4.1 Main Application Server

**Location**: `server/index.js`

**Responsibilities**:
- HTTP server initialization
- Route registration
- Middleware configuration
- Database connection management
- Error handling
- Static file serving

**Key Features**:
- RESTful API endpoints
- JWT-based authentication
- Role-based authorization
- Session management
- Request logging
- CORS support

### 4.2 Frontend Components

#### 4.2.1 Customer Portal
**Files**: `client/*.html`, `client/js/*.js`, `client/css/*.css`

**Pages**:
- **index.html**: Home page with featured products
- **products.html**: Product catalog with filters
- **product-details.html**: Individual product view
- **cart.html**: Shopping cart management
- **checkout.html**: Order placement
- **orders.html**: Order history and tracking
- **chatbot.html**: Customer support interface

**Features**:
- Responsive design (mobile, tablet, desktop)
- Real-time cart updates
- Product search and filtering
- Order tracking
- Interactive chatbot

#### 4.2.2 Admin Portal
**Files**: `client/admin-*.html`, `client/js/admin.js`

**Pages**:
- **admin-dashboard.html**: Analytics and overview
- **admin-products.html**: Product CRUD operations
- **admin-orders.html**: Order management
- **admin-customers.html**: Customer management

**Features**:
- Secure authentication
- Inline editing
- Bulk operations
- Data export
- Low stock alerts
- Order status management

### 4.3 API Routes

#### 4.3.1 Authentication Routes (`server/routes/auth.js`)
```
POST   /api/auth/register    - Create new user account
POST   /api/auth/login       - User login (returns JWT)
GET    /api/auth/me          - Get current user profile
POST   /api/auth/logout      - User logout
```

#### 4.3.2 Product Routes (`server/routes/products.js`)
```
GET    /api/products         - List products (paginated, filtered)
GET    /api/products/:id     - Get single product
POST   /api/products         - Create product (admin only)
PUT    /api/products/:id     - Update product (admin only)
DELETE /api/products/:id     - Delete product (admin only)
GET    /api/products/search  - Search products
GET    /api/categories       - Get all categories
```

#### 4.3.3 Order Routes (`server/routes/orders.js`)
```
GET    /api/orders           - List user orders
GET    /api/orders/:id       - Get single order
POST   /api/orders           - Create new order
PUT    /api/orders/:id       - Update order status (admin)
GET    /api/orders/:id/track - Track order shipment
```

#### 4.3.4 Cart Routes (`server/routes/cart.js`)
```
GET    /api/cart             - Get user cart
POST   /api/cart/add         - Add item to cart
PUT    /api/cart/update      - Update cart item quantity
DELETE /api/cart/:itemId     - Remove item from cart
DELETE /api/cart             - Clear entire cart
```

#### 4.3.5 Chatbot Routes (`server/routes/bot.js`)
```
POST   /api/bot/messages     - Process chatbot message
GET    /api/bot/suggestions  - Get suggested queries
```

#### 4.3.6 Admin Routes (`server/routes/admin.js`)
```
GET    /api/admin/stats      - Dashboard statistics
GET    /api/admin/orders     - All orders (with filters)
PUT    /api/admin/orders/:id/status  - Update order status
GET    /api/admin/customers  - All customers
PUT    /api/admin/customers/:id      - Update customer
GET    /api/admin/low-stock  - Products with low inventory
```

### 4.4 WhatsApp Notification Microservice

**Location**: `microservices/whatsapp-notification-service/`

**Architecture**:
```
whatsapp-notification-service/
├── server.js              - Main entry point
├── routes/
│   ├── health.js          - Health check endpoints
│   └── notifications.js   - Notification endpoints
├── services/
│   └── whatsappService.js - Azure Communication logic
├── package.json
└── Dockerfile
```

**API Endpoints**:
```
GET    /api/health                     - Service health check
POST   /api/notifications/send         - Send single message
POST   /api/notifications/send-bulk    - Send bulk messages
POST   /api/notifications/order-update - Order status notification
POST   /api/notifications/low-stock    - Low stock alert
GET    /api/notifications/status/:id   - Get message status
```

**Security**:
- API key authentication via `x-api-key` header
- Azure Communication Services credentials
- Rate limiting (to be implemented)

### 4.5 Database Models

#### 4.5.1 User Model
```javascript
{
  email: String (unique, required),
  password: String (hashed, required),
  name: String,
  role: String (enum: ['customer', 'admin']),
  phone: String,
  createdAt: Date,
  updatedAt: Date
}
```

#### 4.5.2 Product Model
```javascript
{
  name: String (required),
  description: String,
  price: Number (required),
  compareAtPrice: Number,
  category: String,
  brand: String,
  sku: String (unique, required),
  stock: Number (default: 0),
  images: [String],
  tags: [String],
  featured: Boolean,
  createdAt: Date,
  updatedAt: Date
}
```

#### 4.5.3 Order Model
```javascript
{
  orderNumber: String (unique, auto-generated),
  customerId: ObjectId (ref: 'Customer'),
  items: [{
    productId: ObjectId (ref: 'Product'),
    name: String,
    price: Number,
    quantity: Number
  }],
  total: Number,
  status: String (enum: ['pending', 'processing', 'shipped', 'delivered', 'cancelled']),
  shippingAddress: {
    street: String,
    city: String,
    state: String,
    zipCode: String,
    country: String
  },
  paymentStatus: String,
  trackingNumber: String,
  createdAt: Date,
  updatedAt: Date
}
```

#### 4.5.4 Customer Model
```javascript
{
  email: String (unique, required),
  name: String (required),
  phone: String,
  address: {
    street: String,
    city: String,
    state: String,
    zipCode: String
  },
  orders: [ObjectId] (ref: 'Order'),
  createdAt: Date,
  updatedAt: Date
}
```

#### 4.5.5 Cart Model
```javascript
{
  userId: ObjectId (ref: 'User'),
  items: [{
    productId: ObjectId (ref: 'Product'),
    quantity: Number,
    price: Number
  }],
  total: Number,
  expiresAt: Date (TTL index for auto-cleanup),
  createdAt: Date,
  updatedAt: Date
}
```

---

## 5. Data Architecture

### 5.1 Database Schema Design

```
┌─────────────────────────────────────────────────────────────┐
│                    MongoDB Collections                       │
└─────────────────────────────────────────────────────────────┘

┌──────────────┐         ┌──────────────┐         ┌──────────────┐
│    users     │         │   products   │         │   orders     │
├──────────────┤         ├──────────────┤         ├──────────────┤
│ _id          │         │ _id          │         │ _id          │
│ email        │         │ name         │         │ orderNumber  │
│ password     │◄────┐   │ description  │         │ customerId ──┼──┐
│ name         │     │   │ price        │         │ items[]      │  │
│ role         │     │   │ category     │         │ total        │  │
│ phone        │     │   │ sku          │         │ status       │  │
│ createdAt    │     │   │ stock        │◄────┐   │ shipping     │  │
└──────────────┘     │   │ images[]     │     │   │ tracking     │  │
                     │   │ tags[]       │     │   │ createdAt    │  │
                     │   └──────────────┘     │   └──────────────┘  │
                     │                        │                     │
                     │                        │                     │
                     │   ┌──────────────┐     │                     │
                     │   │     cart     │     │                     │
                     │   ├──────────────┤     │                     │
                     │   │ _id          │     │                     │
                     └───┤ userId       │     │                     │
                         │ items[]      │─────┘                     │
                         │   productId  │                           │
                         │   quantity   │                           │
                         │   price      │                           │
                         │ total        │                           │
                         │ expiresAt    │                           │
                         └──────────────┘                           │
                                                                    │
                         ┌──────────────┐                          │
                         │  customers   │                          │
                         ├──────────────┤                          │
                         │ _id          │◄─────────────────────────┘
                         │ email        │
                         │ name         │
                         │ phone        │
                         │ address      │
                         │ orders[]     │
                         │ createdAt    │
                         └──────────────┘
```

### 5.2 Indexes

**Users Collection**:
- `email`: Unique index for fast login lookup
- `role`: Index for admin queries

**Products Collection**:
- `sku`: Unique index for product identification
- `category`: Index for category filtering
- `{ name: 'text', description: 'text', tags: 'text' }`: Full-text search

**Orders Collection**:
- `orderNumber`: Unique index
- `customerId`: Index for customer order lookup
- `status`: Index for order status filtering
- `createdAt`: Index for date range queries

**Customers Collection**:
- `email`: Unique index
- `phone`: Index for customer lookup

**Cart Collection**:
- `userId`: Index for user cart lookup
- `expiresAt`: TTL index for auto-cleanup (7 days)

### 5.3 Data Relationships

```
User (1) ──────── (1) Cart
  │
  │ (creates)
  │
  ▼
Customer (1) ──── (N) Orders
              │
              │ (contains)
              │
              ▼
           Products (N)
```

---

## 6. API Design

### 6.1 RESTful Principles
- Resource-based URLs
- HTTP methods (GET, POST, PUT, DELETE)
- Stateless requests
- JSON request/response format
- HTTP status codes

### 6.2 Request/Response Format

**Successful Response**:
```json
{
  "success": true,
  "data": { ... },
  "message": "Operation successful"
}
```

**Error Response**:
```json
{
  "success": false,
  "error": "Error message",
  "code": "ERROR_CODE"
}
```

### 6.3 Authentication Flow

```
1. User Registration/Login
   ┌──────────┐
   │  Client  │
   └─────┬────┘
         │ POST /api/auth/login
         │ { email, password }
         ▼
   ┌──────────┐
   │  Server  │
   └─────┬────┘
         │ 1. Validate credentials
         │ 2. Generate JWT token
         ▼
   ┌──────────┐
   │  Client  │ ← JWT token stored in localStorage
   └─────┬────┘
         │
         │ 2. Subsequent Requests
         │ GET /api/orders
         │ Headers: { Authorization: Bearer <token> }
         ▼
   ┌──────────┐
   │  Server  │
   └─────┬────┘
         │ 1. Verify JWT signature
         │ 2. Decode user info
         │ 3. Check authorization
         │ 4. Process request
         ▼
   ┌──────────┐
   │  Client  │ ← Response data
   └──────────┘
```

### 6.4 Pagination

All list endpoints support pagination:
```
GET /api/products?page=1&limit=12&sortBy=price&sortOrder=asc
```

Response format:
```json
{
  "success": true,
  "data": {
    "products": [...],
    "pagination": {
      "page": 1,
      "limit": 12,
      "total": 150,
      "pages": 13
    }
  }
}
```

---

## 7. Security Architecture

### 7.1 Authentication & Authorization

**Authentication**:
- JWT (JSON Web Tokens) for stateless authentication
- Tokens include: user ID, email, role, expiration
- Token expiration: 7 days
- Stored in browser localStorage

**Authorization**:
- Role-based access control (RBAC)
- Roles: `customer`, `admin`
- Middleware checks user role before admin operations

**Password Security**:
- bcryptjs hashing (10 salt rounds)
- No plaintext passwords stored
- Password validation rules (minimum length, complexity)

### 7.2 Security Measures

**Input Validation**:
- Server-side validation for all inputs
- Mongoose schema validation
- Sanitization of user input

**CORS Configuration**:
- Restricted origins in production
- Credentials support for authenticated requests

**API Security**:
- API key authentication for microservices
- Rate limiting (to be implemented)
- Request size limits

**Database Security**:
- MongoDB connection string encryption
- No direct database access from frontend
- Prepared statements via Mongoose (prevents injection)

**Error Handling**:
- Generic error messages to clients
- Detailed logging server-side
- No sensitive data in error responses

### 7.3 Security Best Practices

1. **Environment Variables**: All secrets in `.env` file
2. **HTTPS Only**: Force HTTPS in production
3. **Security Headers**: Helmet.js middleware (to be added)
4. **Session Management**: Secure cookies with httpOnly flag
5. **SQL Injection Prevention**: Mongoose ODM protection
6. **XSS Prevention**: Content Security Policy headers
7. **CSRF Protection**: Token-based validation

---

## 8. Deployment Architecture

### 8.1 Azure App Service Deployment

```
┌─────────────────────────────────────────────────────────────┐
│                    AZURE CLOUD PLATFORM                      │
└─────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│                   RESOURCE GROUP: pep-retail-rg              │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  ┌────────────────────────────────────────────────────┐    │
│  │           App Service Plan (B1 or F1)              │    │
│  │  • Linux OS                                         │    │
│  │  • Node.js 18 runtime                               │    │
│  │  • Auto-scaling rules                               │    │
│  └────────────────────────────────────────────────────┘    │
│                          │                                   │
│                          │                                   │
│         ┌────────────────┴────────────────┐                │
│         │                                  │                │
│         ▼                                  ▼                │
│  ┌──────────────┐                  ┌──────────────┐        │
│  │ Main Web App │                  │  WhatsApp    │        │
│  │ pep-retail   │                  │  Service     │        │
│  │              │                  │              │        │
│  │ Port: 8080   │                  │ Port: 3001   │        │
│  │              │──────calls──────▶│              │        │
│  │ Node.js App  │                  │ Microservice │        │
│  └──────┬───────┘                  └──────┬───────┘        │
│         │                                  │                │
│         │                                  │                │
│         │                                  ▼                │
│         │                     ┌────────────────────────┐   │
│         │                     │ Azure Communication    │   │
│         │                     │ Services               │   │
│         │                     │                        │   │
│         │                     │ • WhatsApp Channel     │   │
│         │                     │ • Message Queue        │   │
│         │                     └────────────────────────┘   │
│         │                                                   │
│         ▼                                                   │
│  ┌────────────────────────────────────────────────┐        │
│  │     Azure Cosmos DB for MongoDB                 │        │
│  │                                                  │        │
│  │  • MongoDB API 4.2                               │        │
│  │  • Multi-region replication                      │        │
│  │  • Automatic backups                             │        │
│  │  • Collections: users, products, orders, etc.    │        │
│  └────────────────────────────────────────────────┘        │
│                                                              │
│  ┌────────────────────────────────────────────────┐        │
│  │          Application Insights                    │        │
│  │  • Performance monitoring                        │        │
│  │  • Error tracking                                │        │
│  │  • Custom metrics                                │        │
│  └────────────────────────────────────────────────┘        │
│                                                              │
│  ┌────────────────────────────────────────────────┐        │
│  │              Azure Key Vault                     │        │
│  │  • JWT secrets                                   │        │
│  │  • Database credentials                          │        │
│  │  • API keys                                      │        │
│  └────────────────────────────────────────────────┘        │
│                                                              │
└─────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│                      EXTERNAL USERS                          │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  ┌──────────────┐      ┌──────────────┐                    │
│  │   Customers  │      │ Administrators│                   │
│  │              │      │                │                   │
│  │ Web Browsers │      │  Web Browsers  │                   │
│  └──────┬───────┘      └──────┬────────┘                    │
│         │                     │                             │
│         │         HTTPS       │                             │
│         └──────────┬──────────┘                             │
│                    │                                         │
│                    ▼                                         │
│         ┌────────────────────┐                              │
│         │   Azure CDN        │                              │
│         │   (Optional)       │                              │
│         └────────┬───────────┘                              │
│                  │                                           │
│                  ▼                                           │
│         https://pep-retail-app.azurewebsites.net            │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

### 8.2 Docker Deployment

**Main Application Dockerfile**:
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
EXPOSE 8080
CMD ["node", "server/index.js"]
```

**Docker Compose Configuration**:
```yaml
services:
  app:
    build: .
    ports:
      - "5000:8080"
    environment:
      - NODE_ENV=production
      - MONGODB_URI=mongodb://mongo:27017/pep-retail
    depends_on:
      - mongo
  
  mongo:
    image: mongo:6.0
    volumes:
      - mongodb_data:/data/db
  
  whatsapp-service:
    build: ./microservices/whatsapp-notification-service
    ports:
      - "3001:3001"
    environment:
      - AZURE_COMMUNICATION_CONNECTION_STRING=${AZURE_CONNECTION}
```

### 8.3 CI/CD Pipeline (GitHub Actions)

```yaml
name: Deploy to Azure

on:
  push:
    branches: [ main ]

jobs:
  build-and-deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: '18'
      - run: npm ci
      - run: npm test
      - uses: azure/webapps-deploy@v2
        with:
          app-name: pep-retail-app
          publish-profile: ${{ secrets.AZURE_WEBAPP_PUBLISH_PROFILE }}
```

### 8.4 Environment Configuration

**Development**:
- Local MongoDB instance
- Mock WhatsApp notifications
- Debug logging enabled
- CORS allows all origins

**Production**:
- Azure Cosmos DB
- Azure Communication Services
- Error-level logging
- Restricted CORS
- HTTPS enforced
- Environment variables from Azure Key Vault

---

## 9. Scalability & Performance

### 9.1 Horizontal Scaling

**Application Tier**:
- Stateless application design
- Multiple app instances behind load balancer
- Azure App Service auto-scaling rules:
  - CPU > 70%: Scale out
  - CPU < 30%: Scale in
  - Min instances: 1
  - Max instances: 5

**Database Tier**:
- MongoDB replica sets for read scaling
- Sharding for large datasets (future)
- Connection pooling (max 10 connections per instance)

### 9.2 Caching Strategy

**Client-Side Caching**:
- Browser cache for static assets
- LocalStorage for cart data
- Service Workers (PWA - future enhancement)

**Server-Side Caching**:
- In-memory caching for product catalog (Redis - future)
- Query result caching for frequently accessed data
- CDN for static assets (Azure CDN)

### 9.3 Performance Optimizations

**Frontend**:
- Minified CSS/JS (production build)
- Image optimization and lazy loading
- Debounced search inputs
- Pagination for large lists
- Virtual scrolling (future)

**Backend**:
- Database indexing on frequently queried fields
- Aggregation pipelines for complex queries
- Async/await for non-blocking I/O
- Response compression (gzip)
- Request rate limiting

**Database**:
- Proper indexing strategy
- Query optimization
- Projection to limit returned fields
- TTL indexes for cart cleanup

### 9.4 Monitoring & Metrics

**Application Insights**:
- Request/response times
- Error rates and stack traces
- Custom events (orders, registrations)
- Dependency tracking (database, external APIs)

**Performance Metrics**:
- Average response time: < 200ms
- Database query time: < 50ms
- Page load time: < 3s
- API availability: > 99.9%

---

## 10. Integration Points

### 10.1 WhatsApp Business Integration

**Flow**:
```
1. Event Trigger (Order placed)
   └─> Main App calls Notification Microservice
       └─> Microservice calls Azure Communication Services
           └─> Azure sends message to WhatsApp Business API
               └─> WhatsApp delivers to customer
```

**Message Types**:
- Order confirmation
- Order status updates
- Shipping notifications
- Low stock alerts (admin)
- Delivery confirmations

### 10.2 Payment Gateway (Future)

**Planned Integrations**:
- Stripe
- PayPal
- Razorpay (for India)

**Flow**:
```
Checkout → Payment Gateway → Webhook → Update Order Status
```

### 10.3 Shipping Provider (Future)

**Planned Integrations**:
- FedEx
- UPS
- DHL

**Features**:
- Real-time tracking
- Rate calculation
- Label generation

---

## 11. Future Enhancements

### 11.1 Phase 2 Features

1. **Payment Processing**
   - Multiple payment gateways
   - Saved payment methods
   - Refund processing

2. **Advanced Search**
   - Elasticsearch integration
   - Faceted search
   - Autocomplete suggestions

3. **Recommendation Engine**
   - Personalized product recommendations
   - "Customers also bought" feature
   - Machine learning-based suggestions

4. **Mobile App**
   - React Native app for iOS/Android
   - Push notifications
   - Biometric authentication

5. **Analytics Dashboard**
   - Sales reports
   - Customer insights
   - Inventory forecasting
   - Revenue analytics

### 11.2 Phase 3 Features

1. **Multi-vendor Marketplace**
   - Vendor registration and management
   - Commission handling
   - Individual vendor dashboards

2. **Loyalty Program**
   - Points system
   - Rewards and discounts
   - Tier-based benefits

3. **Social Features**
   - Product reviews and ratings
   - Social sharing
   - Wishlist functionality

4. **Advanced Inventory**
   - Multi-warehouse support
   - Inventory forecasting
   - Automatic reorder points

5. **Internationalization**
   - Multi-language support
   - Multi-currency support
   - Region-specific pricing

---

## Appendices

### Appendix A: File Structure

```
PEP-retail/
├── client/                      # Frontend files
│   ├── index.html              # Home page
│   ├── products.html           # Product listing
│   ├── product-details.html   # Product detail page
│   ├── cart.html               # Shopping cart
│   ├── checkout.html           # Checkout page
│   ├── orders.html             # Order history
│   ├── chatbot.html            # Chatbot interface
│   ├── admin-dashboard.html   # Admin dashboard
│   ├── admin-products.html    # Product management
│   ├── admin-orders.html      # Order management
│   ├── admin-customers.html   # Customer management
│   ├── css/
│   │   └── styles.css         # Main stylesheet
│   └── js/
│       ├── api.js             # API client
│       ├── auth.js            # Authentication
│       ├── cart.js            # Cart management
│       ├── products.js        # Product listing
│       └── admin.js           # Admin functions
├── server/                     # Backend files
│   ├── index.js               # Main server file
│   ├── models/                # Mongoose models
│   │   ├── User.js
│   │   ├── Product.js
│   │   ├── Order.js
│   │   ├── Customer.js
│   │   └── Cart.js
│   ├── routes/                # API routes
│   │   ├── auth.js
│   │   ├── products.js
│   │   ├── orders.js
│   │   ├── cart.js
│   │   ├── bot.js
│   │   └── admin.js
│   ├── middleware/            # Custom middleware
│   │   ├── auth.js
│   │   └── errorHandler.js
│   └── config/
│       └── database.js        # DB configuration
├── microservices/             # Microservices
│   └── whatsapp-notification-service/
│       ├── server.js
│       ├── routes/
│       ├── services/
│       └── Dockerfile
├── spec/                      # Test files
│   └── api.spec.js           # Jasmine tests
├── .env                       # Environment variables
├── .env.example              # Environment template
├── package.json              # Dependencies
├── Dockerfile                # Docker configuration
├── docker-compose.yml        # Docker Compose config
├── deploy.ps1                # Azure deployment script
├── AZURE_DEPLOYMENT_GUIDE.md # Deployment guide
└── README.md                 # Project documentation
```

### Appendix B: Environment Variables

```bash
# Server Configuration
PORT=5000
NODE_ENV=development

# Database
MONGODB_URI=mongodb://localhost:27017/pep-retail

# Authentication
JWT_SECRET=your-secret-key
SESSION_SECRET=your-session-secret

# Admin Defaults
ADMIN_EMAIL=admin@pepretail.com
ADMIN_PASSWORD=Admin@123

# WhatsApp Service
WHATSAPP_SERVICE_URL=http://localhost:3001
WHATSAPP_API_KEY=your-api-key

# Azure (Production)
AZURE_COMMUNICATION_CONNECTION_STRING=your-connection-string
AZURE_WHATSAPP_CHANNEL_ID=your-channel-id
APPINSIGHTS_INSTRUMENTATIONKEY=your-instrumentation-key
```

### Appendix C: API Status Codes

| Code | Status | Description |
|------|--------|-------------|
| 200 | OK | Request successful |
| 201 | Created | Resource created successfully |
| 400 | Bad Request | Invalid request data |
| 401 | Unauthorized | Authentication required |
| 403 | Forbidden | Insufficient permissions |
| 404 | Not Found | Resource not found |
| 409 | Conflict | Resource conflict (e.g., duplicate) |
| 500 | Internal Server Error | Server error |
| 503 | Service Unavailable | Service temporarily unavailable |

### Appendix D: Database Backup Strategy

**Automated Backups**:
- Azure Cosmos DB: Daily automatic backups (30-day retention)
- Manual snapshots before major deployments

**Backup Schedule**:
- Daily: Full backup at 2:00 AM UTC
- Weekly: Extended backup (90-day retention)
- Monthly: Archive backup (1-year retention)

**Disaster Recovery**:
- RTO (Recovery Time Objective): 4 hours
- RPO (Recovery Point Objective): 24 hours
- Geo-redundant storage in secondary region

---

## Conclusion

The PEP Retail system is designed as a modern, scalable e-commerce platform with a microservices-ready architecture. The system leverages cloud-native technologies and follows industry best practices for security, performance, and maintainability.

**Key Strengths**:
- Modular architecture enabling easy maintenance and scaling
- Comprehensive API for future mobile app integration
- Intelligent chatbot for enhanced customer support
- Cloud-ready deployment with Azure App Service
- Security-first design with JWT authentication and role-based access

**Roadmap**:
The system is designed for incremental enhancement, with a clear path for adding payment processing, advanced analytics, mobile applications, and marketplace functionality in future phases.

---

**Document Version**: 1.0  
**Last Updated**: December 10, 2025  
**Author**: PEP Retail Development Team  
**Status**: Final
