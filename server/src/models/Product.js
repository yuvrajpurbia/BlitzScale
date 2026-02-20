const mongoose = require('mongoose');

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Product name is required'],
      trim: true,
      minlength: [3, 'Product name must be at least 3 characters'],
      maxlength: [100, 'Product name cannot exceed 100 characters'],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [1000, 'Description cannot exceed 1000 characters'],
    },
    price: {
      type: Number,
      required: [true, 'Price is required'],
      min: [0, 'Price cannot be negative'],
    },
    totalStock: {
      type: Number,
      required: [true, 'Total stock is required'],
      min: [0, 'Total stock cannot be negative'],
    },
    availableStock: {
      type: Number,
      required: [true, 'Available stock is required'],
      min: [0, 'Available stock cannot be negative'],
    },
    flashSaleActive: {
      type: Boolean,
      default: false,
    },
    flashSaleStart: {
      type: Date,
      default: null,
    },
    flashSaleEnd: {
      type: Date,
      default: null,
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
    updatedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

// Indexes for performance
productSchema.index({ availableStock: 1 }); // For stock checks
productSchema.index({ flashSaleActive: 1 }); // For filtering active sales
productSchema.index({ flashSaleActive: 1, availableStock: 1 }); // Compound index

// Validate flash sale dates
productSchema.pre('save', function (next) {
  if (this.flashSaleActive) {
    if (!this.flashSaleStart || !this.flashSaleEnd) {
      return next(new Error('Flash sale start and end dates are required'));
    }
    if (this.flashSaleStart >= this.flashSaleEnd) {
      return next(new Error('Flash sale start must be before end date'));
    }
  }
  next();
});

// Check if flash sale is currently active
productSchema.methods.isFlashSaleActive = function () {
  if (!this.flashSaleActive) {
    return false;
  }

  const now = new Date();
  return now >= this.flashSaleStart && now <= this.flashSaleEnd;
};

// Check if product has stock
productSchema.methods.hasStock = function (quantity = 1) {
  return this.availableStock >= quantity;
};

const Product = mongoose.model('Product', productSchema);

module.exports = Product;
