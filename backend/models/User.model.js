const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const ROLE = {
  ADMIN: 'admin',
  MANAGER: 'manager',
  SALES: 'sales'
};

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true },
  role: { type: String, enum: Object.values(ROLE), default: ROLE.SALES },
  createdAt: { type: Date, default: Date.now }
}, {
  toJSON: { transform(doc, ret) { delete ret.password; return ret; } },
  toObject: { transform(doc, ret) { delete ret.password; return ret; } }
});

// hash password before save
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

userSchema.methods.comparePassword = function (candidate) {
  return bcrypt.compare(candidate, this.password);
};

module.exports = {
  User: mongoose.model('User', userSchema),
  ROLE
};
