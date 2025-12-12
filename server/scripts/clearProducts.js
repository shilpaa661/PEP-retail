require('dotenv').config();
const mongoose = require('mongoose');
const Product = require('../models/Product');

const clearProducts = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('MongoDB Connected');
    
    const result = await Product.deleteMany({});
    console.log(`Deleted ${result.deletedCount} products`);
    
    console.log('Products cleared successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Error clearing products:', error);
    process.exit(1);
  }
};

clearProducts();
