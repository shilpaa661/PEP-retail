// MongoDB initialization script for Docker
db = db.getSiblingDB('pep-retail');

// Create collections
db.createCollection('users');
db.createCollection('products');
db.createCollection('orders');
db.createCollection('customers');

// Create indexes for better performance
db.users.createIndex({ email: 1 }, { unique: true });
db.products.createIndex({ sku: 1 }, { unique: true });
db.products.createIndex({ name: 'text', description: 'text', tags: 'text' });
db.orders.createIndex({ orderNumber: 1 }, { unique: true });
db.orders.createIndex({ customerId: 1 });
db.orders.createIndex({ status: 1 });
db.customers.createIndex({ email: 1 }, { unique: true });
db.customers.createIndex({ phone: 1 });

print('MongoDB initialized successfully for PEP Retail');
