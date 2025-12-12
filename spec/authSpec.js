const request = require('supertest');
const mongoose = require('mongoose');
const path = require('path');

// Set test environment BEFORE any imports
process.env.NODE_ENV = 'test';
process.env.MONGODB_URI = 'mongodb://localhost:27017/pep-retail-test';

const Customer = require(path.join(__dirname, '../server/models/Customer'));

describe('Authentication API Tests', () => {
  let app;

  beforeAll(async () => {
    // Connect to database
    if (mongoose.connection.readyState === 0) {
      await mongoose.connect(process.env.MONGODB_URI);
    }
    
    // Clear data
    await Customer.deleteMany({});
    
    // Import app AFTER setting environment
    app = require(path.join(__dirname, '../server/index'));
    
    // Give time for initialization
    await new Promise(resolve => setTimeout(resolve, 2000));
  }, 30000); // 30 second timeout

  afterAll(async () => {
    await Customer.deleteMany({});
    await mongoose.disconnect();
  }, 10000);

  describe('POST /api/auth/register', () => {
    it('should register a new user successfully', async () => {
      const userData = {
        firstName: 'Test',
        lastName: 'User',
        email: 'testuser@example.com',
        password: 'Test@123',
        phone: '+919876543210'
      };

      const response = await request(app)
        .post('/api/auth/register')
        .set('Content-Type', 'application/json')
        .send(userData);

      expect(response.status).toBe(201);
      expect(response.body.token).toBeDefined();
      expect(response.body.customer).toBeDefined();
      expect(response.body.customer.email).toBe(userData.email);
    }, 10000);

    it('should fail with duplicate email', async () => {
      const userData = {
        firstName: 'Duplicate',
        lastName: 'User',
        email: 'duplicate@example.com',
        password: 'Test@123',
        phone: '+919876543210'
      };

      // Register first time
      await request(app)
        .post('/api/auth/register')
        .send(userData);

      // Try to register again
      const response = await request(app)
        .post('/api/auth/register')
        .send(userData);

      expect(response.status).toBe(400);
      expect(response.body.error).toContain('already registered');
    }, 10000);

    it('should fail with invalid email', async () => {
      const userData = {
        firstName: 'Test',
        lastName: 'User',
        email: 'invalid-email',
        password: 'Test@123',
        phone: '+919876543210'
      };

      const response = await request(app)
        .post('/api/auth/register')
        .send(userData);

      expect(response.status).toBe(400);
    }, 10000);
  });

  describe('POST /api/auth/login', () => {
    beforeAll(async () => {
      // Create test user for login tests
      await request(app)
        .post('/api/auth/register')
        .send({
          firstName: 'Login',
          lastName: 'Test',
          email: 'logintest@example.com',
          password: 'Test@123',
          phone: '+919876543210'
        });
    });

    it('should login successfully with correct credentials', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .set('Content-Type', 'application/json')
        .send({
          email: 'logintest@example.com',
          password: 'Test@123'
        });

      expect(response.status).toBe(200);
      expect(response.body.token).toBeDefined();
      expect(response.body.customer).toBeDefined();
      expect(response.body.customer.email).toBe('logintest@example.com');
    }, 10000);

    it('should fail with incorrect password', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'logintest@example.com',
          password: 'WrongPassword'
        });

      expect(response.status).toBe(401);
    }, 10000);

    it('should fail with non-existent email', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'nonexistent@example.com',
          password: 'Test@123'
        });

      expect(response.status).toBe(401);
    }, 10000);
  });
});
