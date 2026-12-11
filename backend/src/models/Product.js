const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  name:          { type: String, required: true, trim: true, maxlength: 200 },
  description:   { type: String, required: true, maxlength: 2000 },
  category:      { type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: true, index: true },
  basePrice:     { type: Number, required: true, min: 0 },
  minimumQuantity: { type: Number, default: 1, min: 1 },
  stockQuantity: { type: Number, required: true, min: 0, default: 0 },
  image:         { type: String },
  images:        [{ type: String }],
  tags:          [{ type: String, lowercase: true, trim: true }],
  sustainability: {
    ecofriendly:  { type: Boolean, default: false },
    recyclable:   { type: Boolean, default: false },
    carbonNeutral:{ type: Boolean, default: false },
    fairTrade:    { type: Boolean, default: false },
  },
  customizationOptions: [{
    name:          String,
    description:   String,
    priceModifier: { type: Number, default: 0 },
  }],
  bulkPricing: [{
    minQuantity:  { type: Number, min: 1 },
    pricePerUnit: { type: Number, min: 0 },
  }],
  orderCount: { type: Number, default: 0 },
  isActive:   { type: Boolean, default: true },
}, {
  timestamps: true,
  toJSON: {
    virtuals: true,
    transform: (_d, r) => { delete r.__v; return r; },
  },
});

// Full-text search
productSchema.index(
  { name: 'text', description: 'text', tags: 'text' },
  { weights: { name: 10, tags: 5, description: 1 } }
);
productSchema.index({ basePrice: 1 });
productSchema.index({ orderCount: -1 });
productSchema.index({ category: 1, isActive: 1 });

productSchema.virtual('categoryName').get(function () {
  return this.populated('category') ? this.category.name : undefined;
});

// Sync primary image
productSchema.pre('save', function (next) {
  if (this.images?.length && !this.image) this.image = this.images[0];
  next();
});

module.exports = mongoose.model('Product', productSchema);
