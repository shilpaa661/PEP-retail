# Jasmine Test Suite for PEP Retail

## Overview
Jasmine test suite with Supertest for API testing of the PEP Retail application.

## ✅ Test Files

### 1. **authSpec.js** - Authentication Tests (6 tests)
- ✅ Register new user successfully
- ✅ Fail with duplicate email
- ✅ Fail with invalid email
- ✅ Login with correct credentials
- ✅ Fail with incorrect password
- ✅ Fail with non-existent email

## Running Tests

### Run All Tests
```bash
npm test
```

### Run Specific Test File
```bash
npx jasmine spec/authSpec.js
```

### Watch Mode (Auto-run on changes)
```bash
npm run test:watch
```

## Test Results

```
6 specs, 0 failures
Finished in 3.348 seconds
```

All tests passing! ✅

## Test Database

Tests use a separate test database: `pep-retail-test`

Configured via environment variable:
```
MONGODB_URI=mongodb://localhost:27017/pep-retail-test
```

## Response Format

The API returns responses in this format:

**Register/Login Success:**
```json
{
  "token": "jwt-token-here",
  "customer": {
    "id": "customer-id",
    "email": "email@example.com",
    "firstName": "First",
    "lastName": "Last",
    "role": "customer"
  },
  "message": "Success message"
}
```

**Error:**
```json
{
  "error": "Error message"
}
```

## Notes

- Tests run against test database (pep-retail-test)
- Database is cleared before and after test runs
- Each test suite is isolated and independent
- Server runs in test mode (no port listening)
- All tests use async/await with proper timeouts

## Troubleshooting

If tests fail:

1. **MongoDB Connection**: Ensure MongoDB is running on port 27017
2. **Environment**: NODE_ENV is automatically set to 'test'
3. **Dependencies**: Run `npm install` if packages are missing
4. **Port**: Test mode doesn't listen on any port (uses Supertest)
