const mongoose = require('mongoose');
const Product = require('../models/Product');
require('dotenv').config();

const fixCategories = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/pep_retail');
    console.log('Connected to MongoDB');

    // Find products with incorrect category
    const productsWithTires = await Product.find({ category: 'Tires' });
    console.log(`Found ${productsWithTires.length} products with category "Tires"`);

    // Update them to "Tyres & Wheels"
    const result = await Product.updateMany(
      { category: 'Tires' },
      { $set: { category: 'Tyres & Wheels' } }
    );

    console.log(`Updated ${result.modifiedCount} products`);

    // Verify fix
    const remainingIncorrect = await Product.find({ category: 'Tires' });
    console.log(`Remaining products with "Tires": ${remainingIncorrect.length}`);

    await mongoose.connection.close();
    console.log('Done!');
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
};

fixCategories();
