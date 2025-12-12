const bcrypt = require('bcryptjs');
const Customer = require('../models/Customer');
const Product = require('../models/Product');

const seedDatabase = async () => {
  try {
    // Check if admin already exists
    const adminExists = await Customer.findOne({ email: 'admin@pepretail.com' });
    
    if (!adminExists) {
      const hashedPassword = await bcrypt.hash('Admin@123', 10);
      await Customer.create({
        email: 'admin@pepretail.com',
        password: hashedPassword,
        firstName: 'Admin',
        lastName: 'User',
        role: 'admin'
      });
      console.log('Admin user created');
    }

    // Check if customer already exists
    const customerExists = await Customer.findOne({ email: 'customer@pepretail.com' });
    
    if (!customerExists) {
      const hashedPassword = await bcrypt.hash('Customer@123', 10);
      await Customer.create({
        email: 'customer@pepretail.com',
        password: hashedPassword,
        firstName: 'Test',
        lastName: 'Customer',
        phone: '+919876543210',
        role: 'customer'
      });
      console.log('Customer user created');
    }

    // Check if second customer already exists
    const customer2Exists = await Customer.findOne({ email: 'john.doe@pepretail.com' });
    
    if (!customer2Exists) {
      const hashedPassword = await bcrypt.hash('John@123', 10);
      await Customer.create({
        email: 'john.doe@pepretail.com',
        password: hashedPassword,
        firstName: 'John',
        lastName: 'Doe',
        phone: '+919123456789',
        role: 'customer'
      });
      console.log('Second customer user created');
    }

    // Check if products already exist
    const productsCount = await Product.countDocuments();
    
    if (productsCount === 0) {
      const products = [
        {
          name: '2024 Toyota Camry',
          description: 'Reliable midsize sedan with excellent fuel economy and modern features',
          category: 'Sedans',
          price: 2406999,
          compareAtPrice: 2655999,
          sku: 'TOY-CAM-2024-BLK',
          stock: 5,
          brand: 'Toyota',
          images: ['https://via.placeholder.com/300'],
          tags: ['sedan', 'toyota', 'fuel-efficient', 'family-car'],
          isFeatured: true
        },
        {
          name: '2024 Honda CR-V',
          description: 'Spacious compact SUV with advanced safety features',
          category: 'SUVs',
          price: 2946499,
          sku: 'HON-CRV-2024-SLV',
          stock: 3,
          brand: 'Honda',
          images: ['https://via.placeholder.com/300'],
          tags: ['suv', 'honda', 'awd', 'family-suv'],
          isFeatured: true
        },
        {
          name: 'Michelin Pilot Sport 4S Tires',
          description: 'High-performance summer tires - Set of 4',
          category: 'Tyres & Wheels',
          price: 107899,
          compareAtPrice: 124499,
          sku: 'MICH-PS4S-SET4',
          stock: 20,
          brand: 'Michelin',
          images: ['https://via.placeholder.com/300'],
          tags: ['tires', 'performance', 'summer', 'grip'],
          isFeatured: true
        },
        {
          name: 'Premium Leather Seat Covers',
          description: 'Universal fit leather seat covers for enhanced comfort and style',
          category: 'Interior Parts & Accessories',
          price: 20749,
          compareAtPrice: 24899,
          sku: 'SEAT-CVR-LEATH-BLK',
          stock: 40,
          brand: 'AutoLux',
          images: ['https://via.placeholder.com/300'],
          tags: ['interior', 'leather', 'comfort', 'protection']
        },
        {
          name: 'Bose Car Audio System',
          description: 'Premium 9-speaker surround sound system with subwoofer',
          category: 'Electronics & Audio',
          price: 74699,
          sku: 'BOSE-9SPK-SYS',
          stock: 15,
          brand: 'Bose',
          images: ['https://via.placeholder.com/300'],
          tags: ['audio', 'speakers', 'sound-system', 'upgrade']
        },
        {
          name: 'K&N Cold Air Intake Kit',
          description: 'Performance air intake system for increased horsepower',
          category: 'Engine Parts & Performance',
          price: 29049,
          sku: 'KN-AIR-INTK-UNI',
          stock: 25,
          brand: 'K&N',
          images: ['https://via.placeholder.com/300'],
          tags: ['performance', 'intake', 'horsepower', 'upgrade']
        }
      ];

      await Product.insertMany(products);
      console.log('Sample products created');
    }

    console.log('Database seeding completed');
  } catch (error) {
    console.error('Database seeding error:', error);
  }
};

module.exports = seedDatabase;
