# Payment Integration Guide

## Overview

The PEP Retail application now supports multiple payment methods including Credit Card, Debit Card, PayPal, and Cash on Delivery.

## Supported Payment Methods

### 1. Cash on Delivery (COD)
- No payment processing required
- Payment collected upon delivery
- Order status: `pending` → `processing` → `shipped` → `delivered`

### 2. Credit Card Payment
- Real-time card validation
- Secure payment processing via Stripe (production) or mock processor (development)
- Automatic payment confirmation
- Order status: `paid` if successful

### 3. Debit Card Payment
- Same process as credit card
- Supports all major debit card networks
- Instant payment verification

### 4. PayPal
- Coming soon (placeholder implemented)

## Payment Flow

### Development Mode (Mock Payment)
When `STRIPE_SECRET_KEY` is not configured, the system uses a mock payment processor:

1. **Card Validation**:
   - Validates card number using Luhn algorithm
   - Checks expiry date (must be future date)
   - Validates CVV (3-4 digits)

2. **Processing**:
   - Simulates 1.5 second processing delay
   - 95% success rate (5% random failure for testing)
   - Returns mock transaction ID: `TXN-{timestamp}-{random}`

3. **Order Creation**:
   - Payment processed before order creation
   - Stock reduced only after successful payment
   - Stock restored if payment fails

### Production Mode (Stripe)
To enable Stripe payment processing:

1. **Setup**:
   ```bash
   # Get your Stripe keys from https://dashboard.stripe.com/apikeys
   STRIPE_SECRET_KEY=sk_test_...
   STRIPE_PUBLISHABLE_KEY=pk_test_...
   ```

2. **Processing**:
   - Creates Stripe PaymentMethod
   - Creates and confirms PaymentIntent
   - Returns Stripe transaction ID: `pi_...`
   - Automatic 3D Secure handling (SCA)

## Testing Payment

### Test Card Numbers (Mock Mode)
Valid test cards that pass Luhn validation:

- **Visa**: 4532015112830366
- **Mastercard**: 5425233430109903
- **American Express**: 374245455400126
- **Discover**: 6011000991001201

### Test Details
- **Expiry**: Any future date (e.g., 12/25)
- **CVV**: Any 3-4 digits (e.g., 123)
- **Cardholder**: Any name

### Simulating Payment Failure
In mock mode, approximately 5% of payments will randomly fail to test error handling.

## API Endpoints

### Create Order with Card Payment
```http
POST /api/orders
Authorization: Bearer {jwt_token}
Content-Type: application/json

{
  "items": [
    {
      "productId": "60a7c3e6f1d2c4a8b8f0e1a1",
      "quantity": 2
    }
  ],
  "shippingAddress": {
    "street": "123 Main St",
    "city": "Mumbai",
    "state": "Maharashtra",
    "zipCode": "400001",
    "country": "India"
  },
  "paymentMethod": "credit_card",
  "paymentData": {
    "cardHolder": "John Doe",
    "cardNumber": "4532015112830366",
    "cardExpiry": "12/25",
    "cardCVV": "123"
  },
  "notes": "Please deliver before 5 PM"
}
```

### Response (Success)
```json
{
  "_id": "60a7c3e6f1d2c4a8b8f0e1a2",
  "orderNumber": "ORD-1765437500000-11",
  "customer": {
    "_id": "60a7c3e6f1d2c4a8b8f0e1a0",
    "firstName": "John",
    "lastName": "Doe",
    "email": "john@example.com"
  },
  "items": [...],
  "paymentMethod": "credit_card",
  "paymentStatus": "paid",
  "paymentDetails": {
    "cardType": "Visa",
    "cardLast4": "0366",
    "transactionId": "TXN-1765437500000-ABC123",
    "paymentProvider": "mock",
    "paymentTimestamp": "2025-12-11T10:30:00.000Z"
  },
  "total": 2500.50,
  "orderStatus": "pending"
}
```

### Response (Payment Failed - 402)
```json
{
  "error": "Payment failed: Payment declined by bank"
}
```

## Frontend Implementation

### Checkout Form
The checkout page (`checkout.html`) includes:

1. **Payment Method Selector**
   - Dropdown to select payment method
   - Dynamically shows/hides card fields

2. **Card Fields** (shown for credit/debit card)
   - Cardholder Name
   - Card Number (auto-formatted with spaces)
   - Expiry Date (MM/YY format)
   - CVV (3-4 digits)

3. **Client-side Validation**
   - Required fields validation
   - Card number formatting
   - Expiry date formatting

### JavaScript Functions
```javascript
// Toggle card fields visibility
toggleCardFields()

// Format card number with spaces
formatCardNumber(input)

// Format expiry as MM/YY
formatExpiry(input)

// Handle checkout with payment
handleCheckout()
```

## Payment Service Features

### Card Validation
- **Luhn Algorithm**: Validates card number checksum
- **Expiry Check**: Ensures card hasn't expired
- **CVV Validation**: 3-4 digit verification

### Card Type Detection
Automatically detects card type from number:
- Visa (4...)
- Mastercard (51-55...)
- American Express (34, 37...)
- Discover (6011, 65...)
- JCB (35...)
- Diners Club (30-38...)

### Refund Support
```javascript
await paymentService.processRefund(
  transactionId,
  amount,
  'Customer request'
);
```

## Security Features

1. **Card Details Not Stored**
   - Only last 4 digits saved in database
   - Card type saved for reference
   - Full card data never persisted

2. **Transaction Logging**
   - All payments logged via logger service
   - Includes transaction ID, amount, status
   - Sensitive data excluded from logs

3. **Stock Rollback**
   - Automatic stock restoration on payment failure
   - Prevents overselling
   - Maintains inventory accuracy

## Error Handling

### Payment Errors
- **Invalid Card**: 400 Bad Request
- **Expired Card**: 400 Bad Request
- **Payment Declined**: 402 Payment Required
- **Processing Error**: 500 Internal Server Error

### Stock Errors
- **Insufficient Stock**: 400 Bad Request (before payment)
- **Product Not Found**: 404 Not Found
- **Product Inactive**: 404 Not Found

## Environment Variables

```bash
# Required
MONGODB_URI=mongodb://localhost:27017/pep-retail
JWT_SECRET=your-jwt-secret-key

# Optional (for production Stripe)
STRIPE_SECRET_KEY=sk_live_...
STRIPE_PUBLISHABLE_KEY=pk_live_...

# Payment falls back to mock processor if Stripe not configured
```

## Database Schema

### Order.paymentDetails
```javascript
{
  cardType: String,        // "Visa", "Mastercard", etc.
  cardLast4: String,       // Last 4 digits: "0366"
  transactionId: String,   // Payment gateway transaction ID
  paymentProvider: String, // "stripe" or "mock"
  paymentTimestamp: Date   // When payment was processed
}
```

## Logging and Monitoring

### Payment Events
```javascript
[EVENT] PaymentProcessed {
  transactionId: 'TXN-...',
  amount: 2500.50,
  currency: 'INR',
  status: 'succeeded',
  provider: 'mock'
}
```

### Order Events
```javascript
[EVENT] OrderCreated {
  orderId: '...',
  orderNumber: 'ORD-...',
  customerId: '...',
  total: 2500.50,
  itemCount: 3,
  paymentMethod: 'credit_card'
}
```

## Next Steps

1. **Enable Stripe**:
   - Sign up at https://stripe.com
   - Get API keys from dashboard
   - Add keys to `.env` file

2. **Configure Webhooks** (optional):
   - Set up Stripe webhooks for payment events
   - Handle async payment confirmations
   - Process disputes and chargebacks

3. **Add PayPal**:
   - Integrate PayPal SDK
   - Add PayPal payment flow
   - Update checkout UI

4. **PCI Compliance** (production):
   - Use Stripe Elements for card input
   - Never store full card numbers
   - Regular security audits

## Support

For issues or questions:
- Check logs: `server/logs/`
- Review payment events in Application Insights
- Contact support: support@pepretail.com
