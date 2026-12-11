const mongoose = require('mongoose');

const aiRecommendationSchema = new mongoose.Schema({
  user:    { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  occasion:String,
  budget:  Number,
  preferences: mongoose.Schema.Types.Mixed,
  recommendations: [{
    product:      { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
    score:        Number,
    reason:       String,
  }],
}, {
  timestamps: true,
  toJSON: { virtuals: true, transform: (_d, r) => { delete r.__v; return r; } },
});

aiRecommendationSchema.index({ user: 1, createdAt: -1 });

module.exports = mongoose.model('AIRecommendation', aiRecommendationSchema);
