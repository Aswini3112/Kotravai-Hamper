const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema({
  role:      { type: String, enum: ['user', 'assistant'], required: true },
  content:   { type: String, required: true, maxlength: 4000 },
  timestamp: { type: Date, default: Date.now },
}, { _id: false });

const aiConversationSchema = new mongoose.Schema({
  user:    { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  messages:[messageSchema],
  metadata: {
    occasion:  String,
    budget:    Number,
    quantity:  Number,
    recipient: String,
  },
  isActive: { type: Boolean, default: true },
}, {
  timestamps: true,
  toJSON: { virtuals: true, transform: (_d, r) => { delete r.__v; return r; } },
});

aiConversationSchema.index({ user: 1, isActive: 1 });

module.exports = mongoose.model('AIConversation', aiConversationSchema);
