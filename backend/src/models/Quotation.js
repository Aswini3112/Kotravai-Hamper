const mongoose = require('mongoose');

const quotationItemSchema = new mongoose.Schema({
  product:       { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
  name:          { type: String, required: true },
  quantity:      { type: Number, required: true, min: 1 },
  price:         { type: Number, required: true, min: 0 },
  customization: String,
}, { _id: true });

const pricingSchema = new mongoose.Schema({
  subtotal:     { type: Number, default: 0 },
  bulkDiscount: { type: Number, default: 0 },
  customization:{ type: Number, default: 0 },
  shipping:     { type: Number, default: 0 },
  gst:          { type: Number, default: 0 },
  total:        { type: Number, default: 0 },
  totalQuantity:{ type: Number, default: 0 },
}, { _id: false });

const quotationSchema = new mongoose.Schema({
  quotationNumber: { type: String, unique: true },
  customer:   { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  items:      { type: [quotationItemSchema], required: true },
  pricing:    { type: pricingSchema, default: () => ({}) },
  notes:      String,
  status: {
    type: String,
    enum: ['draft', 'sent', 'accepted', 'rejected', 'expired', 'converted'],
    default: 'draft',
    index: true,
  },
  validUntil:  Date,
  pdfUrl:      String,
}, {
  timestamps: true,
  toJSON: { virtuals: true, transform: (_d, r) => { delete r.__v; return r; } },
});

quotationSchema.index({ customer: 1, status: 1, createdAt: -1 });

quotationSchema.pre('save', async function (next) {
  if (!this.quotationNumber) {
    const year  = new Date().getFullYear();
    const count = await this.constructor.countDocuments({
      quotationNumber: new RegExp(`^QT-${year}-`),
    });
    this.quotationNumber = `QT-${year}-${String(count + 1).padStart(5, '0')}`;
  }
  if (!this.validUntil) {
    this.validUntil = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000); // 30 days
  }
  next();
});

module.exports = mongoose.model('Quotation', quotationSchema);
