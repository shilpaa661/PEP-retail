require('dotenv').config();
const mongoose = require('mongoose');
const seedDatabase = require('../config/seed');

const reseed = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('MongoDB Connected');
    
    await seedDatabase();
    
    process.exit(0);
  } catch (error) {
    console.error('Error reseeding:', error);
    process.exit(1);
  }
};

reseed();
