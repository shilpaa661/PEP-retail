const request = require('supertest');
const mongoose = require('mongoose');
const path = require('path');

// Set test environment BEFORE any imports
process.env.NODE_ENV = 'test';
process.env.MONGODB_URI = 'mongodb://localhost:27017/pep-retail-test';

const PaymentService = require(path.join(__dirname, '../server/services/paymentService'));

describe('Payment Service Tests', () => {
  describe('Card Validation', () => {
    it('should validate a correct Visa card number', () => {
      const result = PaymentService.validateCardNumber('4532015112830366');
      expect(result).toBe(true);
    });

    it('should validate a correct Mastercard number', () => {
      const result = PaymentService.validateCardNumber('5425233430109903');
      expect(result).toBe(true);
    });

    it('should reject invalid card number', () => {
      const result = PaymentService.validateCardNumber('1234567890123456');
      expect(result).toBe(false);
    });

    it('should reject card number with invalid length', () => {
      const result = PaymentService.validateCardNumber('123');
      expect(result).toBe(false);
    });

    it('should handle card numbers with spaces', () => {
      const result = PaymentService.validateCardNumber('4532 0151 1283 0366');
      expect(result).toBe(true);
    });
  });

  describe('Card Type Detection', () => {
    it('should detect Visa card type', () => {
      const cardType = PaymentService.getCardType('4532015112830366');
      expect(cardType).toBe('Visa');
    });

    it('should detect Mastercard card type', () => {
      const cardType = PaymentService.getCardType('5425233430109903');
      expect(cardType).toBe('Mastercard');
    });

    it('should detect American Express card type', () => {
      const cardType = PaymentService.getCardType('378282246310005');
      expect(cardType).toBe('American Express');
    });

    it('should detect Discover card type', () => {
      const cardType = PaymentService.getCardType('6011111111111117');
      expect(cardType).toBe('Discover');
    });

    it('should return Unknown for unrecognized card', () => {
      const cardType = PaymentService.getCardType('9999999999999999');
      expect(cardType).toBe('Unknown');
    });

    it('should handle card numbers with spaces', () => {
      const cardType = PaymentService.getCardType('4532 0151 1283 0366');
      expect(cardType).toBe('Visa');
    });
  });

  describe('Mock Payment Processing', () => {
    it('should process mock card payment successfully', async () => {
      const paymentData = {
        cardNumber: '4532015112830366',
        cardExpiry: '12/25',
        cardCVV: '123',
        cardHolder: 'Test User'
      };

      const result = await PaymentService.processCardPayment(paymentData, 1000, 'INR');

      expect(result.success).toBe(true);
      expect(result.transactionId).toBeDefined();
      expect(result.status).toBe('succeeded');
      expect(result.amount).toBe(1000);
      expect(result.currency).toBe('INR');
      expect(result.provider).toBe('mock');
      expect(result.cardLast4).toBe('0366');
    });

    it('should fail with invalid card number', async () => {
      const paymentData = {
        cardNumber: '1234567890123456',
        cardExpiry: '12/25',
        cardCVV: '123',
        cardHolder: 'Test User'
      };

      try {
        await PaymentService.processCardPayment(paymentData, 1000, 'INR');
        fail('Should have thrown an error');
      } catch (error) {
        expect(error.message).toContain('Invalid card number');
      }
    });

    it('should fail with expired card', async () => {
      const paymentData = {
        cardNumber: '4532015112830366',
        cardExpiry: '01/20',
        cardCVV: '123',
        cardHolder: 'Test User'
      };

      try {
        await PaymentService.processCardPayment(paymentData, 1000, 'INR');
        fail('Should have thrown an error');
      } catch (error) {
        expect(error.message).toContain('Card has expired');
      }
    });

    it('should fail with invalid CVV', async () => {
      const paymentData = {
        cardNumber: '4532015112830366',
        cardExpiry: '12/25',
        cardCVV: '12',
        cardHolder: 'Test User'
      };

      try {
        await PaymentService.processCardPayment(paymentData, 1000, 'INR');
        fail('Should have thrown an error');
      } catch (error) {
        expect(error.message).toContain('Invalid CVV');
      }
    });
  });

  describe('Refund Processing', () => {
    it('should process mock refund successfully', async () => {
      const result = await PaymentService.processRefund('TXN-123456', 500, 'Customer request');

      expect(result.success).toBe(true);
      expect(result.refundId).toBeDefined();
      expect(result.amount).toBe(500);
      expect(result.status).toBe('succeeded');
    });
  });
});
