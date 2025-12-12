const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { body, validationResult } = require('express-validator');
const Customer = require('../models/Customer');
const logger = require('../utils/logger');
const notificationService = require('../services/notificationService'); // Auto-selects Azure or Mock
const logAnalytics = require('../services/logAnalytics');

// Register new customer
router.post('/register', [
  body('email').isEmail().normalizeEmail(),
  body('password').isLength({ min: 6 }),
  body('firstName').trim().notEmpty(),
  body('lastName').trim().notEmpty()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { email, password, firstName, lastName, phone } = req.body;

    // Check if customer already exists
    const existingCustomer = await Customer.findOne({ email });
    if (existingCustomer) {
      logger.warn('Registration attempt with existing email', { email });
      return res.status(400).json({ error: 'Email already registered' });
    }

    // Validate and format phone number if provided
    let formattedPhone = null;
    if (phone) {
      const phoneValidation = notificationService.validatePhoneNumber(phone);
      if (!phoneValidation.valid) {
        return res.status(400).json({ error: phoneValidation.error });
      }
      formattedPhone = phoneValidation.formatted;
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create new customer
    const customer = new Customer({
      email,
      password: hashedPassword,
      firstName,
      lastName,
      phone: formattedPhone
    });

    await customer.save();

    // Log successful registration
    logger.event('CustomerRegistered', {
      customerId: customer._id.toString(),
      email: customer.email,
      role: customer.role
    });

    // Log to Azure Log Analytics custom table
    logAnalytics.logCustomerRegistration(customer).catch(err => 
      console.error('Log Analytics error:', err.message)
    );

    // Generate JWT token
    const token = jwt.sign(
      { userId: customer._id, role: customer.role },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.status(201).json({
      message: 'Customer registered successfully',
      token,
      customer: {
        id: customer._id,
        email: customer.email,
        firstName: customer.firstName,
        lastName: customer.lastName,
        role: customer.role
      }
    });
  } catch (error) {
    console.error('Registration error:', error);
    logger.error('Customer registration failed', error, { email: req.body.email });
    res.status(500).json({ error: 'Server error during registration' });
  }
});

// Login
router.post('/login', [
  body('email').isEmail().normalizeEmail(),
  body('password').notEmpty()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { email, password } = req.body;

    // Find customer
    const customer = await Customer.findOne({ email });
    if (!customer) {
      logger.warn('Login attempt with non-existent email', { email });
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    if (!customer.isActive) {
      return res.status(401).json({ error: 'Account is deactivated' });
    }

    // Verify password
    const isMatch = await bcrypt.compare(password, customer.password);
    if (!isMatch) {
      logger.warn('Login attempt with incorrect password', {
        email,
        customerId: customer._id.toString()
      });
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // Generate JWT token
    const token = jwt.sign(
      { userId: customer._id, role: customer.role },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    // Log successful login
    logger.event('CustomerLogin', {
      customerId: customer._id.toString(),
      email: customer.email,
      role: customer.role
    });

    res.json({
      message: 'Login successful',
      token,
      customer: {
        id: customer._id,
        email: customer.email,
        firstName: customer.firstName,
        lastName: customer.lastName,
        role: customer.role
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    logger.error('Login process failed', error, { email: req.body.email });
    res.status(500).json({ error: 'Server error during login' });
  }
});

module.exports = router;

