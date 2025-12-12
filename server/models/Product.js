const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    required: true
  },
  category: {
    type: String,
    required: true,
    enum: ['Sedans', 'SUVs', 'Trucks', 'Sports Cars', 'Electric Vehicles', 'Luxury Cars', 'Engine Parts & Performance', 'Tyres & Wheels', 'Electronics & Audio', 'Interior Parts & Accessories', 'Exterior Parts & Accessories', 'Brakes & Suspension', 'Oils & Fluids', 'Batteries & Electrical', 'Filters & Belts', 'Maintenance & Tools', 'Other']
  },
  price: {
    type: Number,
    required: true,
    min: 0
  },
  compareAtPrice: {
    type: Number,
    min: 0
  },
  sku: {
    type: String,
    required: true,
    unique: true
  },
  stock: {
    type: Number,
    required: true,
    min: 0,
    default: 0
  },
  images: [{
    type: String
  }],
  brand: {
    type: String
  },
  tags: [{
    type: String
  }],
  isActive: {
    type: Boolean,
    default: true
  },
  isFeatured: {
    type: Boolean,
    default: false
  },
  specifications: {
    type: Map,
    of: String
  }
}, {
  timestamps: true
});

// Index for search functionality
productSchema.index({ name: 'text', description: 'text', tags: 'text' });

module.exports = mongoose.model('Product', productSchema);
