# PEP Retail - System Architecture

## High-Level Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                         CLIENT LAYER                             │
│  ┌──────────────────┐              ┌─────────────────────────┐  │
│  │  Customer Pages  │              │    Admin Dashboard      │  │
│  │  ─────────────── │              │    ────────────────     │  │
│  │  • Homepage      │              │    • Dashboard Stats    │  │
│  │  • Products      │              │    • Product Mgmt       │  │
│  │  • Cart          │              │    • Order Mgmt         │  │
│  │  • Checkout      │              │    • Customer Mgmt      │  │
│  │  • Orders        │              │    • Inventory Control  │  │
│  │  • Auth (Login)  │              │                         │  │
│  └──────────────────┘              └─────────────────────────┘  │
│           │                                    │                 │
│           │                                    │                 │
│           └────────────────┬───────────────────┘                 │
│                            │                                     │
│                    ┌───────▼────────┐                           │
│                    │   API Client   │                           │
│                    │   (api.js)     │                           │
│                    └───────┬────────┘                           │
└────────────────────────────┼──────────────────────────────────┘
                             │
                             │ HTTP/HTTPS (REST API)
                             │ JSON
                             │
┌────────────────────────────▼──────────────────────────────────┐
│                       SERVER LAYER                             │
│  ┌────────────────────────────────────────────────────────┐   │
│  │            Express.js Application                      │   │
│  │  ┌──────────────┐  ┌──────────────┐  ┌─────────────┐  │   │
│  │  │ Middleware   │  │   Routes     │  │  Business   │  │   │
│  │  │ ──────────   │  │   ──────     │  │  Logic      │  │   │
│  │  │ • CORS       │  │ • /auth      │  │             │  │   │
│  │  │ • Body Parse │  │ • /products  │  │ • Validation│  │   │
│  │  │ • Morgan Log │  │ • /orders    │  │ • Calculate │  │   │
│  │  │ • Auth JWT   │  │ • /admin     │  │ • Stock Mgmt│  │   │
│  │  └──────────────┘  └──────────────┘  └─────────────┘  │   │
│  └────────────────────────────────────────────────────────┘   │
│                             │                                   │
│                    ┌────────▼────────┐                         │
│                    │  Mongoose ODM   │                         │
│                    └────────┬────────┘                         │
└─────────────────────────────┼─────────────────────────────────┘
                              │
                              │ MongoDB Driver
                              │
┌─────────────────────────────▼─────────────────────────────────┐
│                      DATABASE LAYER                            │
│  ┌────────────────────────────────────────────────────────┐   │
│  │                   MongoDB                              │   │
│  │  ┌─────────────┐  ┌─────────────┐  ┌──────────────┐  │   │
│  │  │  customers  │  │  products   │  │   orders     │  │   │
│  │  │  Collection │  │  Collection │  │  Collection  │  │   │
│  │  └─────────────┘  └─────────────┘  └──────────────┘  │   │
│  └────────────────────────────────────────────────────────┘   │
└────────────────────────────────────────────────────────────────┘
```

## Data Flow Diagrams

### Customer Order Flow

```
┌──────────┐
│ Customer │
└────┬─────┘
     │
     │ 1. Browse Products
     ▼
┌──────────────────┐
│  GET /products   │
└────┬─────────────┘
     │
     │ 2. Add to Cart (localStorage)
     ▼
┌──────────────────┐
│  Shopping Cart   │
└────┬─────────────┘
     │
     │ 3. Login/Register
     ▼
┌──────────────────┐
│  POST /auth/...  │
└────┬─────────────┘
     │
     │ 4. Submit Order
     ▼
┌──────────────────┐      ┌─────────────────┐
│  POST /orders    │─────▶│ Validate Items  │
└────┬─────────────┘      └────┬────────────┘
     │                         │
     │                         │ Check Stock
     │                         ▼
     │                    ┌─────────────────┐
     │                    │ Reduce Stock    │
     │                    └────┬────────────┘
     │                         │
     │◀────────────────────────┘
     │ 5. Order Created
     ▼
┌──────────────────┐
│  Order Confirm   │
└──────────────────┘
```

### Admin Product Management Flow

```
┌──────────┐
│  Admin   │
└────┬─────┘
     │
     │ 1. Login
     ▼
┌──────────────────┐
│POST /auth/login  │
└────┬─────────────┘
     │
     │ JWT Token
     ▼
┌──────────────────────┐
│  Admin Dashboard     │
└────┬─────────────────┘
     │
     ├──▶ View Stats ────▶ GET /admin/stats
     │
     ├──▶ Manage Products
     │    ├──▶ List ────▶ GET /products
     │    ├──▶ Create ──▶ POST /products
     │    ├──▶ Update ──▶ PUT /products/:id
     │    └──▶ Delete ──▶ DELETE /products/:id
     │
     ├──▶ Manage Orders
     │    ├──▶ List ────▶ GET /orders
     │    └──▶ Update ──▶ PATCH /orders/:id/status
     │
     └──▶ View Inventory ─▶ GET /admin/inventory/low-stock
```

## Component Interaction

### Frontend Component Dependencies

```
auth.js (Authentication)
    ▲
    │ depends on
    │
api.js (API Client)
    ▲
    │ uses
    ├──────┬──────┬──────┬──────┬──────┬────────┐
    │      │      │      │      │      │        │
home.js  products checkout admin admin- admin-
         .js      .js     .js   products orders
                                .js      .js
    
cart.js (Cart Management)
    ▲
    │ uses
    ├──────┬──────┬
products checkout
.js      .js
```

### Backend Route Dependencies

```
server/index.js
    │
    ├──▶ config/database.js ──▶ MongoDB
    │
    ├──▶ config/seed.js ──▶ Initial Data
    │
    ├──▶ routes/auth.js
    │    └──▶ models/Customer.js
    │
    ├──▶ routes/products.js
    │    ├──▶ models/Product.js
    │    └──▶ middleware/auth.js
    │
    ├──▶ routes/orders.js
    │    ├──▶ models/Order.js
    │    ├──▶ models/Product.js
    │    └──▶ middleware/auth.js
    │
    └──▶ routes/admin.js
         ├──▶ models/Customer.js
         ├──▶ models/Order.js
         ├──▶ models/Product.js
         └──▶ middleware/auth.js
```

## Authentication Flow

```
┌──────────┐                                    ┌──────────┐
│  Client  │                                    │  Server  │
└────┬─────┘                                    └────┬─────┘
     │                                               │
     │ POST /auth/login                              │
     │ { email, password }                           │
     ├──────────────────────────────────────────────▶│
     │                                               │
     │                                    ┌──────────▼────────┐
     │                                    │ Validate Password │
     │                                    └──────────┬────────┘
     │                                               │
     │                                    ┌──────────▼────────┐
     │                                    │  Generate JWT     │
     │                                    └──────────┬────────┘
     │                                               │
     │  { token, customer }                          │
     │◀──────────────────────────────────────────────┤
     │                                               │
┌────▼─────┐                                         │
│localStorage│                                        │
│  token    │                                         │
└────┬─────┘                                         │
     │                                               │
     │ Protected Request                             │
     │ Authorization: Bearer <token>                 │
     ├──────────────────────────────────────────────▶│
     │                                               │
     │                                    ┌──────────▼────────┐
     │                                    │  Verify JWT       │
     │                                    │  Extract userId   │
     │                                    └──────────┬────────┘
     │                                               │
     │  Response with data                           │
     │◀──────────────────────────────────────────────┤
     │                                               │
```

## Database Schema Relationships

```
┌─────────────────────┐
│     Customer        │
│  ─────────────────  │
│  _id (ObjectId)     │◀──────┐
│  email              │       │
│  password           │       │ Reference
│  firstName          │       │
│  lastName           │       │
│  role               │       │
│  addresses[]        │       │
└─────────────────────┘       │
                              │
                    ┌─────────┴─────────┐
                    │      Order        │
                    │  ───────────────  │
                    │  _id (ObjectId)   │
                    │  orderNumber      │
                    │  customer ────────┘
                    │  items[]          │
                    │    ├─ product ────┐
                    │    ├─ name        │
                    │    ├─ price       │
                    │    └─ quantity    │
                    │  orderStatus      │
                    │  paymentStatus    │
                    │  total            │
                    └───────────────────┘
                              │
                              │ Reference
                              ▼
                    ┌─────────────────────┐
                    │     Product         │
                    │  ─────────────────  │
                    │  _id (ObjectId)     │
                    │  name               │
                    │  description        │
                    │  category           │
                    │  price              │
                    │  stock              │
                    │  sku (unique)       │
                    │  isActive           │
                    └─────────────────────┘
```

## Security Architecture

```
┌────────────────────────────────────────────────────────┐
│                   Security Layers                      │
├────────────────────────────────────────────────────────┤
│                                                        │
│  1. Transport Layer                                   │
│     └─ HTTPS (Production)                            │
│                                                        │
│  2. Authentication Layer                              │
│     ├─ JWT Token                                     │
│     ├─ bcrypt Password Hashing                       │
│     └─ Token Expiration (7 days)                     │
│                                                        │
│  3. Authorization Layer                               │
│     ├─ Role-Based Access Control                     │
│     ├─ Customer vs Admin                             │
│     └─ Protected Routes Middleware                   │
│                                                        │
│  4. Input Validation                                  │
│     ├─ express-validator                             │
│     ├─ Mongoose Schema Validation                    │
│     └─ Type Checking                                 │
│                                                        │
│  5. CORS Protection                                   │
│     └─ Configured Origins                            │
│                                                        │
└────────────────────────────────────────────────────────┘
```

## Deployment Architecture (Recommended)

```
                    ┌──────────────┐
                    │   Internet   │
                    └──────┬───────┘
                           │
                    ┌──────▼───────┐
                    │  CDN/Nginx   │
                    │  (Frontend)  │
                    └──────┬───────┘
                           │
              ┌────────────┴────────────┐
              │                         │
       ┌──────▼───────┐         ┌──────▼───────┐
       │  Static Site │         │  API Server  │
       │  (HTML/CSS)  │         │  (Node.js)   │
       └──────────────┘         └──────┬───────┘
                                       │
                                ┌──────▼───────┐
                                │   MongoDB    │
                                │   (Atlas)    │
                                └──────────────┘
```

---

**This architecture supports:**
- Scalability (horizontal & vertical)
- Security (multiple layers)
- Maintainability (modular structure)
- Extensibility (easy to add features)
