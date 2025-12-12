const logger = require('../utils/logger');
const logAnalytics = require('./logAnalytics');

// Initialize Stripe only if key is provided
let stripe = null;
if (process.env.STRIPE_SECRET_KEY) {
  stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
}

class PaymentService {
  /**
   * Process credit/debit card payment
   * @param {Object} paymentData - Payment information
   * @param {string} paymentData.cardNumber - Card number
   * @param {string} paymentData.cardExpiry - Card expiry (MM/YY)
   * @param {string} paymentData.cardCVV - Card CVV
   * @param {string} paymentData.cardHolder - Cardholder name
   * @param {number} amount - Amount in INR
   * @param {string} currency - Currency code (default: INR)
   * @param {string} description - Payment description
   * @returns {Object} Payment result
   */
  async processCardPayment(paymentData, amount, currency = 'INR', description = 'Order payment') {
    try {
      // If Stripe is configured, use it
      if (stripe) {
        return await this.processWithStripe(paymentData, amount, currency, description);
      }
      
      // Otherwise, use mock payment processing for development
      return await this.processMockPayment(paymentData, amount, currency, description);
    } catch (error) {
      logger.error('Payment processing failed', error, {
        amount,
        currency,
        paymentMethod: paymentData.cardNumber ? 'card' : 'unknown'
      });
      throw new Error('Payment processing failed: ' + error.message);
    }
  }

  /**
   * Process payment using Stripe
   */
  async processWithStripe(paymentData, amount, currency, description) {
    try {
      const [expMonth, expYear] = paymentData.cardExpiry.split('/');
      
      // Create a payment method
      const paymentMethod = await stripe.paymentMethods.create({
        type: 'card',
        card: {
          number: paymentData.cardNumber,
          exp_month: parseInt(expMonth),
          exp_year: parseInt('20' + expYear),
          cvc: paymentData.cardCVV,
        },
        billing_details: {
          name: paymentData.cardHolder
        }
      });

      // Create a payment intent
      const paymentIntent = await stripe.paymentIntents.create({
        amount: Math.round(amount * 100), // Convert to smallest currency unit
        currency: currency.toLowerCase(),
        payment_method: paymentMethod.id,
        confirm: true,
        description,
        automatic_payment_methods: {
          enabled: true,
          allow_redirects: 'never'
        }
      });

      logger.event('PaymentProcessed', {
        paymentId: paymentIntent.id,
        amount,
        currency,
        status: paymentIntent.status,
        provider: 'stripe'
      });

      // Log to Azure Log Analytics
      logAnalytics.logPaymentTransaction({
        transactionId: paymentIntent.id,
        amount,
        paymentMethod: 'credit_card',
        provider: 'stripe',
        status: 'completed',
        cardType: this.detectCardType(paymentData.cardNumber)
      }).catch(err => console.error('Log Analytics error:', err.message));

      return {
        success: true,
        transactionId: paymentIntent.id,
        status: paymentIntent.status,
        amount,
        currency,
        provider: 'stripe',
        timestamp: new Date()
      };
    } catch (error) {
      logger.error('Stripe payment failed', error);
      throw new Error(`Stripe payment failed: ${error.message}`);
    }
  }

  /**
   * Mock payment processing for development/testing
   */
  async processMockPayment(paymentData, amount, currency, description) {
    // Simulate payment processing delay
    await new Promise(resolve => setTimeout(resolve, 1500));

    // Validate card number (basic Luhn algorithm)
    const isValidCard = this.validateCardNumber(paymentData.cardNumber);
    
    if (!isValidCard) {
      throw new Error('Invalid card number');
    }

    // Validate expiry
    const [expMonth, expYear] = paymentData.cardExpiry.split('/');
    const currentYear = new Date().getFullYear() % 100;
    const currentMonth = new Date().getMonth() + 1;
    
    if (parseInt(expYear) < currentYear || 
        (parseInt(expYear) === currentYear && parseInt(expMonth) < currentMonth)) {
      throw new Error('Card has expired');
    }

    // Validate CVV
    if (!/^\d{3,4}$/.test(paymentData.cardCVV)) {
      throw new Error('Invalid CVV');
    }

    // Simulate random payment failure (5% chance) - disabled in test environment
    if (process.env.NODE_ENV !== 'test' && Math.random() < 0.05) {
      throw new Error('Payment declined by bank');
    }

    const transactionId = 'TXN-' + Date.now() + '-' + Math.random().toString(36).substr(2, 9).toUpperCase();

    logger.event('PaymentProcessed', {
      transactionId,
      amount,
      currency,
      status: 'succeeded',
      provider: 'mock'
    });

    // Log to Azure Log Analytics
    logAnalytics.logPaymentTransaction({
      transactionId,
      amount,
      paymentMethod: 'credit_card',
      provider: 'mock',
      status: 'completed',
      cardType: this.getCardType(paymentData.cardNumber),
      cardLast4: paymentData.cardNumber.slice(-4)
    }).catch(err => console.error('Log Analytics error:', err.message));

    return {
      success: true,
      transactionId,
      status: 'succeeded',
      amount,
      currency,
      provider: 'mock',
      timestamp: new Date(),
      cardLast4: paymentData.cardNumber.slice(-4)
    };
  }

  /**
   * Validate card number using Luhn algorithm
   */
  validateCardNumber(cardNumber) {
    const digits = cardNumber.replace(/\s/g, '');
    
    if (!/^\d{13,19}$/.test(digits)) {
      return false;
    }

    let sum = 0;
    let isEven = false;

    for (let i = digits.length - 1; i >= 0; i--) {
      let digit = parseInt(digits[i]);

      if (isEven) {
        digit *= 2;
        if (digit > 9) {
          digit -= 9;
        }
      }

      sum += digit;
      isEven = !isEven;
    }

    return sum % 10 === 0;
  }

  /**
   * Get card type from card number
   */
  getCardType(cardNumber) {
    const digits = cardNumber.replace(/\s/g, '');
    
    if (/^4/.test(digits)) return 'Visa';
    if (/^5[1-5]/.test(digits)) return 'Mastercard';
    if (/^3[47]/.test(digits)) return 'American Express';
    if (/^6(?:011|5)/.test(digits)) return 'Discover';
    if (/^35/.test(digits)) return 'JCB';
    if (/^(?:2131|1800|30[0-5])/.test(digits)) return 'Diners Club';
    
    return 'Unknown';
  }

  /**
   * Process refund
   */
  async processRefund(transactionId, amount, reason = 'Customer request') {
    try {
      if (stripe && transactionId.startsWith('pi_')) {
        // Stripe refund
        const refund = await stripe.refunds.create({
          payment_intent: transactionId,
          amount: Math.round(amount * 100),
          reason: 'requested_by_customer'
        });

        logger.event('RefundProcessed', {
          refundId: refund.id,
          originalTransactionId: transactionId,
          amount,
          provider: 'stripe'
        });

        return {
          success: true,
          refundId: refund.id,
          amount,
          status: refund.status
        };
      }

      // Mock refund
      const refundId = 'RFD-' + Date.now() + '-' + Math.random().toString(36).substr(2, 9).toUpperCase();
      
      logger.event('RefundProcessed', {
        refundId,
        originalTransactionId: transactionId,
        amount,
        reason,
        provider: 'mock'
      });

      return {
        success: true,
        refundId,
        amount,
        status: 'succeeded'
      };
    } catch (error) {
      logger.error('Refund processing failed', error, { transactionId, amount });
      throw new Error('Refund processing failed: ' + error.message);
    }
  }
}

module.exports = new PaymentService();
