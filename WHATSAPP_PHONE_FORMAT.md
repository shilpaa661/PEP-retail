# WhatsApp Phone Number Format Guide

## Overview
The WhatsApp notification service now validates and formats phone numbers to ensure reliable message delivery.

## Required Format: E.164

All phone numbers must be in **E.164 international format**:
```
+[country code][subscriber number]
```

### Examples

#### ✅ Valid Formats

**Indian Numbers (+91):**
```
+919876543210
+91 9876543210
+91-9876543210
+91 (987) 654-3210
9876543210  (auto-formatted to +919876543210)
```

**US Numbers (+1):**
```
+14155552671
+1 415 555 2671
```

**UK Numbers (+44):**
```
+447911123456
+44 7911 123456
```

#### ❌ Invalid Formats
```
9876543210           (if not in India or default country)
123456               (too short)
abcd1234567          (contains letters)
+91-1234567890       (Indian mobile numbers cannot start with 1)
```

## Validation Rules

### General Rules (All Countries)
1. **Must start with `+`** (added automatically if missing)
2. **Total length:** 1-15 digits after the `+`
3. **No letters or special characters** (except spaces, dashes, parentheses which are removed)
4. **Country code required** (defaults to +91 if not provided)

### Indian Mobile Numbers (+91)
1. **Must be 10 digits** after the country code
2. **Must start with 6, 7, 8, or 9**
3. Examples:
   - ✅ `+919876543210` - Valid
   - ✅ `+918765432109` - Valid
   - ✅ `+917654321098` - Valid
   - ✅ `+916543210987` - Valid
   - ❌ `+915432109876` - Invalid (starts with 5)
   - ❌ `+9198765432` - Invalid (only 8 digits)

## Implementation Details

### Automatic Formatting
The system automatically:
1. Removes spaces, dashes, and parentheses
2. Adds default country code (+91) if missing
3. Removes leading zero (if present)
4. Validates format and length

### Environment Configuration

Set default country code in `.env`:
```env
DEFAULT_COUNTRY_CODE=+91
ADMIN_PHONE_NUMBERS=+919876543210,+919988776655
```

### API Error Messages

When validation fails, you'll receive clear error messages:

```json
{
  "success": false,
  "error": "Invalid phone number format. Expected format: +91XXXXXXXXXX (10 digits)"
}
```

```json
{
  "success": false,
  "error": "Indian mobile numbers must start with 6, 7, 8, or 9"
}
```

## Usage in Application

### Customer Registration
When a customer registers with a phone number:
```javascript
{
  "email": "customer@example.com",
  "password": "password123",
  "firstName": "John",
  "lastName": "Doe",
  "phone": "9876543210"  // Auto-formatted to +919876543210
}
```

### Admin Sending Custom Messages
```javascript
POST /api/admin/notifications/whatsapp
{
  "phoneNumber": "+919876543210",
  "message": "Your order has been shipped!"
}
```

### Order Notifications
The system automatically sends WhatsApp notifications to customers on:
- Order confirmation
- Order status updates (processing, shipped, delivered)
- Order cancellation

Phone number is fetched from customer profile and validated before sending.

### Inventory Alerts
Admin phone numbers (from environment variable) receive:
- Low stock alerts
- Out of stock alerts
- Daily stock summaries

All admin numbers are validated on service initialization.

## Testing

### Test Phone Numbers
For development/testing, you can use these formats:

```javascript
// These will all be formatted to +919876543210
testNumbers = [
  "+919876543210",
  "919876543210",
  "9876543210",
  "+91 9876543210",
  "+91-987-654-3210"
];
```

### WhatsApp Service Not Configured
If Azure Notification Hub is not configured, the service will:
1. Log the notification attempt
2. Return `success: false` with message "Notification service not configured"
3. Not throw errors

This allows development without Azure infrastructure.

## Troubleshooting

### Common Issues

**Issue:** "Invalid phone number format"
- **Solution:** Ensure number includes country code or is in local format for default country

**Issue:** "Indian mobile numbers must start with 6, 7, 8, or 9"
- **Solution:** Indian mobile numbers cannot start with 0-5. Use a valid mobile number.

**Issue:** "Phone number is required"
- **Solution:** Provide a phone number value (not null or empty)

**Issue:** Notification not received
- **Check:** Azure Notification Hub is properly configured
- **Check:** Phone number is registered on WhatsApp
- **Check:** Azure notification credentials are valid

## Database Storage

Phone numbers are stored in E.164 format:
```javascript
// Customer Schema
{
  phone: "+919876543210"  // Always stored in E.164 format
}
```

The Customer model includes validation:
```javascript
phone: {
  type: String,
  validate: {
    validator: function(v) {
      return !v || /^\+[1-9]\d{1,14}$/.test(v);
    },
    message: 'Invalid phone number! Expected format: +91XXXXXXXXXX'
  }
}
```

## Security Notes

1. **Phone numbers are sensitive data** - Handle with care
2. **Always validate** before sending messages to prevent abuse
3. **Rate limiting** should be implemented for production
4. **Admin numbers** should be stored securely in environment variables
5. **Never expose** phone numbers in public API responses without authorization

## Support

For issues or questions:
- Check application logs for validation errors
- Verify Azure Notification Hub configuration
- Ensure phone numbers are in correct format
- Contact system administrator for Azure quota issues
