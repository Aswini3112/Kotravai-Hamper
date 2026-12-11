const mongoose = require('mongoose');

const categorySchema = new mongoose.Schema({
  name:        { type: String, required: true, trim: true, unique: true, maxlength: 100 },
  slug:        { type: String, required: true, unique: true, lowercase: true },
  icon:        { type: String, default: '🎁' },
  description: { type: String, maxlength: 500 },
  isActive:    { type: Boolean, default: true },
  sortOrder:   { type: Number, default: 0 },
}, {
  timestamps: true,
  toJSON: { virtuals: true, transform: (_d, r) => { delete r.__v; return r; } },
});

categorySchema.index({ slug: 1 });
categorySchema.index({ isActive: 1 });

categorySchema.virtual('productCount', {
  ref: 'Product', localField: '_id', foreignField: 'category', count: true,
});

module.exports = mongoose.model('Category', categorySchema);
