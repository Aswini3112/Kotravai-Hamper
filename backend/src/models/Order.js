const mongoose = require('mongoose');

const orderItemSchema = new mongoose.Schema({
  product:       { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
  name:          { type: String, required: true },
  quantity:      { type: Number, required: true, min: 1 },
  price:         { type: Number, required: true, min: 0 },
  customization: String,
}, { _id: true });

const trackingEventSchema = new mongoose.Schema({
  status:      String,
  description: String,
  location:    String,
  timestamp:   { type: Date, default: Date.now },
}, { _id: false });

const pricingSchema = new mongoose.Schema({
  subtotal:     { type: Number, default: 0 },
  bulkDiscount: { type: Number, default: 0 },
  customization:{ type: Number, default: 0 },
  shipping:     { type: Number, default: 0 },
  gst:          { type: Number, default: 0 },
  total:        { type: Number, default: 0 },
}, { _id: false });

const orderSchema = new mongoose.Schema({
  orderNumber: { type: String, unique: true },
  customer:    { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  quotation:   { type: mongoose.Schema.Types.ObjectId, ref: 'Quotation' },
  items:       { type: [orderItemSchema], required: true },
  pricing:     { type: pricingSchema, required: true },
  deliveryAddress: {
    street:  String,
    city:    String,
    state:   String,
    zipCode: String,
    country: String,
  },
  deliveryDate: Date,
  paymentMethod: {
    type: String,
    enum: ['bank_transfer', 'credit_card', 'upi', 'net_banking'],
    default: 'bank_transfer',
  },
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'],
    default: 'pending',
    index: true,
  },
  tracking: [trackingEventSchema],
  notes:    String,
}, {
  timestamps: true,
  toJSON: { virtuals: true, transform: (_d, r) => { delete r.__v; return r; } },
});

orderSchema.index({ customer: 1, status: 1, createdAt: -1 });

orderSchema.pre('save', async function (next) {
  if (!this.orderNumber) {
    const year  = new Date().getFullYear();
    const count = await this.constructor.countDocuments({
      orderNumber: new RegExp(`^ORD-${year}-`),
    });
    this.orderNumber = `ORD-${year}-${String(count + 1).padStart(5, '0')}`;
  }
  next();
});

module.exports = mongoose.model('Order', orderSchema);
