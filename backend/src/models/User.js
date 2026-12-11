const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const crypto = require('crypto');

const userSchema = new mongoose.Schema({
  name:     { type: String, required: true, trim: true, maxlength: 100 },
  email: {
    type: String, required: true, unique: true,
    lowercase: true, trim: true,
    match: [/^\S+@\S+\.\S+$/, 'Invalid email'],
  },
  password:     { type: String, required: true, minlength: 8, select: false },
  role:         { type: String, enum: ['customer', 'admin'], default: 'customer' },
  company:      { type: String, trim: true, maxlength: 150 },
  phone:        { type: String, trim: true },
  logo:         { type: String },
  gstNumber:    { type: String, trim: true },
  address: {
    street:  String,
    city:    String,
    state:   String,
    zipCode: String,
    country: { type: String, default: 'India' },
  },
  refreshToken:         { type: String, select: false },
  isActive:             { type: Boolean, default: true },
  lastLogin:            Date,
  passwordResetToken:   { type: String, select: false },
  passwordResetExpires: { type: Date,   select: false },
}, {
  timestamps: true,
  toJSON: {
    virtuals: true,
    transform: (_doc, ret) => {
      delete ret.password;
      delete ret.passwordResetToken;
      delete ret.passwordResetExpires;
      delete ret.refreshToken;
      delete ret.__v;
      return ret;
    },
  },
});

userSchema.index({ email: 1 });
userSchema.index({ role: 1 });

// Hash password before save
userSchema.pre('save', async function () {
  if (!this.isModified('password')) return;
  this.password = await bcrypt.hash(this.password, 12);
});

userSchema.methods.comparePassword = async function (candidate) {
  return bcrypt.compare(candidate, this.password);
};

userSchema.methods.createPasswordResetToken = function () {
  const rawToken = crypto.randomBytes(32).toString('hex');
  this.passwordResetToken = crypto.createHash('sha256').update(rawToken).digest('hex');
  this.passwordResetExpires = Date.now() + 60 * 60 * 1000; // 1 hour
  return rawToken;
};

module.exports = mongoose.model('User', userSchema);
