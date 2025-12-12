const request = require('supertest');
const mongoose = require('mongoose');
const path = require('path');

// Set test environment BEFORE any imports
process.env.NODE_ENV = 'test';
process.env.MONGODB_URI = 'mongodb://localhost:27017/pep-retail-test';

const Customer = require(path.join(__dirname, '../server/models/Customer'));
const Product = require(path.join(__dirname, '../server/models/Product'));
const Order = require(path.join(__dirname, '../server/models/Order'));

describe('Order API Tests', () => {
  let app;
  let authToken;
  let customerId;
  let testProduct;

  beforeAll(async () => {
    // Connect to database
    if (mongoose.connection.readyState === 0) {
      await mongoose.connect(process.env.MONGODB_URI);
    }
    
    // Clear data
    await Customer.deleteMany({});
    await Product.deleteMany({});
    await Order.deleteMany({});
    
    // Import app AFTER setting environment
    app = require(path.join(__dirname, '../server/index'));
    
    // Give time for initialization
    await new Promise(resolve => setTimeout(resolve, 2000));

    // Create test customer
    const registerResponse = await request(app)
      .post('/api/auth/register')
      .send({
        firstName: 'Order',
        lastName: 'Test',
        email: 'ordertest@example.com',
        password: 'Test@123',
        phone: '+919876543210'
      });

    authToken = registerResponse.body.token;
    customerId = registerResponse.body.customer._id;

    // Create test product
    testProduct = await Product.create({
      name: 'Test Product',
      description: 'Test Description',
      price: 1000,
      category: 'Electronics & Audio',
      stock: 100,
      sku: 'TEST-PROD-001',
      isActive: true
    });
  }, 30000);

  afterAll(async () => {
    await Customer.deleteMany({});
    await Product.deleteMany({});
    await Order.deleteMany({});
    await mongoose.disconnect();
  }, 10000);

  describe('POST /api/orders', () => {
    it('should create an order with valid payment', async () => {
      const orderData = {
        items: [{
          productId: testProduct._id.toString(),
          quantity: 2
        }],
        shippingAddress: {
          street: '123 Test Street',
          city: 'Test City',
          state: 'Test State',
          zipCode: '12345',
          country: 'India'
        },
        paymentMethod: 'credit_card',
        paymentData: {
          cardNumber: '4532015112830366',
          cardExpiry: '12/25',
          cardCVV: '123',
          cardHolder: 'Test User'
        }
      };

      const response = await request(app)
        .post('/api/orders')
        .set('Authorization', `Bearer ${authToken}`)
        .send(orderData);

      expect(response.status).toBe(201);
      expect(response.body).toBeDefined();
      expect(response.body.orderNumber).toBeDefined();
      expect(response.body.items.length).toBe(1);
      expect(response.body.total).toBeGreaterThan(1900); // Total with taxes
      expect(response.body.paymentStatus).toBe('paid');
    }, 15000);

    it('should fail without authentication', async () => {
      const orderData = {
        items: [{
          productId: testProduct._id.toString(),
          quantity: 1
        }],
        shippingAddress: {
          street: '123 Test Street',
          city: 'Test City',
          state: 'Test State',
          zipCode: '12345',
          country: 'India'
        },
        paymentMethod: 'credit_card'
      };

      const response = await request(app)
        .post('/api/orders')
        .send(orderData);

      expect(response.status).toBe(401);
    }, 10000);

    it('should fail with insufficient stock', async () => {
      const orderData = {
        items: [{
          productId: testProduct._id.toString(),
          quantity: 1000
        }],
        shippingAddress: {
          street: '123 Test Street',
          city: 'Test City',
          state: 'Test State',
          zipCode: '12345',
          country: 'India'
        },
        paymentMethod: 'credit_card',
        paymentData: {
          cardNumber: '4532015112830366',
          cardExpiry: '12/25',
          cardCVV: '123',
          cardHolder: 'Test User'
        }
      };

      const response = await request(app)
        .post('/api/orders')
        .set('Authorization', `Bearer ${authToken}`)
        .send(orderData);

      expect(response.status).toBe(500);
      expect(response.body.error).toContain('Error creating order');
    }, 10000);
  });

  describe('GET /api/orders/my-orders', () => {
    it('should get customer orders', async () => {
      const response = await request(app)
        .get('/api/orders/my-orders')
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(200);
      expect(Array.isArray(response.body)).toBe(true);
    }, 10000);

    it('should fail without authentication', async () => {
      const response = await request(app)
        .get('/api/orders/my-orders');

      expect(response.status).toBe(401);
    }, 10000);
  });
});
