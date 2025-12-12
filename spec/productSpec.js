const request = require('supertest');
const mongoose = require('mongoose');
const path = require('path');

// Set test environment BEFORE any imports
process.env.NODE_ENV = 'test';
process.env.MONGODB_URI = 'mongodb://localhost:27017/pep-retail-test';

const Product = require(path.join(__dirname, '../server/models/Product'));

describe('Product API Tests', () => {
  let app;

  beforeAll(async () => {
    // Connect to database
    if (mongoose.connection.readyState === 0) {
      await mongoose.connect(process.env.MONGODB_URI);
    }
    
    // Clear data
    await Product.deleteMany({});
    
    // Import app AFTER setting environment
    app = require(path.join(__dirname, '../server/index'));
    
    // Give time for initialization
    await new Promise(resolve => setTimeout(resolve, 2000));

    // Create test products
    await Product.insertMany([
      {
        name: 'Test Laptop',
        description: 'Test laptop description',
        price: 50000,
        category: 'Electronics & Audio',
        stock: 10,
        sku: 'TEST-LAPTOP-001',
        isActive: true,
        isFeatured: true
      },
      {
        name: 'Test Phone',
        description: 'Test phone description',
        price: 30000,
        category: 'Electronics & Audio',
        stock: 20,
        sku: 'TEST-PHONE-001',
        isActive: true,
        isFeatured: false
      },
      {
        name: 'Test Shirt',
        description: 'Test shirt description',
        price: 1000,
        category: 'Interior Parts & Accessories',
        stock: 50,
        sku: 'TEST-SHIRT-001',
        isActive: true,
        isFeatured: false
      }
    ]);
  }, 30000);

  afterAll(async () => {
    await Product.deleteMany({});
    await mongoose.disconnect();
  }, 10000);

  describe('GET /api/products', () => {
    it('should get all products', async () => {
      const response = await request(app)
        .get('/api/products');

      expect(response.status).toBe(200);
      expect(response.body.products).toBeDefined();
      expect(Array.isArray(response.body.products)).toBe(true);
      expect(response.body.products.length).toBeGreaterThan(0);
    }, 10000);

    it('should filter products by category', async () => {
      const response = await request(app)
        .get('/api/products?category=' + encodeURIComponent('Electronics & Audio'));

      expect(response.status).toBe(200);
      expect(response.body.products.length).toBe(2);
      response.body.products.forEach(product => {
        expect(product.category).toBe('Electronics & Audio');
      });
    }, 10000);

    it('should search products by name', async () => {
      const response = await request(app)
        .get('/api/products?search=laptop');

      expect(response.status).toBe(200);
      expect(response.body.products.length).toBeGreaterThan(0);
      expect(response.body.products[0].name).toContain('Laptop');
    }, 10000);

    it('should get featured products', async () => {
      const response = await request(app)
        .get('/api/products?isFeatured=true');

      expect(response.status).toBe(200);
      expect(response.body.products.length).toBeGreaterThan(0);
      response.body.products.forEach(product => {
        expect(product.isFeatured).toBe(true);
      });
    }, 10000);

    it('should paginate products', async () => {
      const response = await request(app)
        .get('/api/products?page=1&limit=2');

      expect(response.status).toBe(200);
      expect(response.body.products.length).toBeLessThanOrEqual(2);
      expect(response.body.pagination).toBeDefined();
      expect(response.body.pagination.page).toBe(1);
      expect(response.body.pagination.limit).toBe(2);
    }, 10000);
  });

  describe('GET /api/products/:id', () => {
    let productId;

    beforeAll(async () => {
      const product = await Product.findOne({ sku: 'TEST-LAPTOP-001' });
      productId = product._id.toString();
    });

    it('should get product by ID', async () => {
      const response = await request(app)
        .get(`/api/products/${productId}`);

      expect(response.status).toBe(200);
      expect(response.body._id).toBe(productId);
      expect(response.body.name).toBe('Test Laptop');
    }, 10000);

    it('should return 404 for non-existent product', async () => {
      const fakeId = new mongoose.Types.ObjectId();
      const response = await request(app)
        .get(`/api/products/${fakeId}`);

      expect(response.status).toBe(404);
    }, 10000);
  });

  describe('GET /api/products/meta/categories', () => {
    it('should get all unique categories', async () => {
      const response = await request(app)
        .get('/api/products/meta/categories');

      expect(response.status).toBe(200);
      expect(Array.isArray(response.body)).toBe(true);
      expect(response.body).toContain('Electronics & Audio');
      expect(response.body).toContain('Interior Parts & Accessories');
    }, 10000);
  });

});
