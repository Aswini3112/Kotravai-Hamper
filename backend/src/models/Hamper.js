const mongoose = require('mongoose');

const hamperItemSchema = new mongoose.Schema({
  product:       { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
  quantity:      { type: Number, required: true, min: 1 },
  customization: { type: String },
}, { _id: true });

const hamperSchema = new mongoose.Schema({
  user:    { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  name:    { type: String, required: true, trim: true, maxlength: 200 },
  occasion:{ type: String, required: true, trim: true },
  budget:  { type: Number, min: 0 },
  products:[hamperItemSchema],
  customization: {
    message:  String,
    packaging:String,
    branding: { type: Boolean, default: false },
  },
  // Computed
  totalCost:    { type: Number, default: 0 },
  isOverBudget: { type: Boolean, default: false },
  status: {
    type: String,
    enum: ['draft', 'submitted', 'quoted', 'ordered'],
    default: 'draft',
  },
}, {
  timestamps: true,
  toJSON: { virtuals: true, transform: (_d, r) => { delete r.__v; return r; } },
});

hamperSchema.index({ user: 1, status: 1 });

// Auto-compute totals (populated products only; skip if not populated)
hamperSchema.pre('save', async function (next) {
  if (this.isModified('products')) {
    // Populate to get prices
    await this.populate('products.product', 'basePrice');
    this.totalCost = this.products.reduce((sum, item) => {
      const price = item.product?.basePrice || 0;
      return sum + price * item.quantity;
    }, 0);
    this.isOverBudget = this.budget > 0 && this.totalCost > this.budget;
  }
  next();
});

module.exports = mongoose.model('Hamper', hamperSchema);
