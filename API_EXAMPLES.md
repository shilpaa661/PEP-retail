# API Testing with curl examples

## Authentication

### Register a new customer
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john.doe@example.com",
    "password": "password123",
    "firstName": "John",
    "lastName": "Doe",
    "phone": "555-1234"
  }'
```

### Login
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@pepretail.com",
    "password": "Admin@123"
  }'
```

## Products

### Get all products
```bash
curl http://localhost:5000/api/products
```

### Get products by category
```bash
curl "http://localhost:5000/api/products?category=Electronics"
```

### Search products
```bash
curl "http://localhost:5000/api/products?search=headphones"
```

### Get featured products
```bash
curl "http://localhost:5000/api/products?isFeatured=true"
```

### Get single product
```bash
curl http://localhost:5000/api/products/{productId}
```

### Create product (Admin only)
```bash
curl -X POST http://localhost:5000/api/products \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{
    "name": "New Product",
    "description": "Product description",
    "category": "Electronics",
    "price": 99.99,
    "sku": "NEW-001",
    "stock": 50,
    "brand": "BrandName",
    "isActive": true
  }'
```

## Orders

### Create order (Authenticated)
```bash
curl -X POST http://localhost:5000/api/orders \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{
    "items": [
      {
        "productId": "PRODUCT_ID",
        "quantity": 2
      }
    ],
    "shippingAddress": {
      "street": "123 Main St",
      "city": "New York",
      "state": "NY",
      "zipCode": "10001",
      "country": "USA"
    },
    "paymentMethod": "credit_card"
  }'
```

### Get my orders
```bash
curl http://localhost:5000/api/orders/my-orders \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### Get all orders (Admin only)
```bash
curl http://localhost:5000/api/orders \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN"
```

### Update order status (Admin only)
```bash
curl -X PATCH http://localhost:5000/api/orders/{orderId}/status \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN" \
  -d '{
    "orderStatus": "shipped",
    "trackingNumber": "TRACK123456"
  }'
```

## Admin

### Get dashboard stats
```bash
curl http://localhost:5000/api/admin/stats \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN"
```

### Get customers
```bash
curl http://localhost:5000/api/admin/customers \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN"
```

### Get low stock products
```bash
curl "http://localhost:5000/api/admin/inventory/low-stock?threshold=10" \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN"
```

### Update product stock
```bash
curl -X PATCH http://localhost:5000/api/admin/inventory/{productId} \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN" \
  -d '{
    "stock": 100
  }'
```

## Notes

- Replace `YOUR_JWT_TOKEN` with actual JWT token from login response
- Replace `{productId}`, `{orderId}` with actual IDs
- All dates are in ISO format
- Prices are in USD (decimal numbers)
