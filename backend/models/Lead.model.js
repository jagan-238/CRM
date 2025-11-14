const mongoose = require('mongoose');

const leadSchema = new mongoose.Schema({
  title: { type: String, required: true },
  company: { type: String },
  contact: {
    name: String,
    email: String,
    phone: String
  },
  owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, // assigned rep
  status: { type: String, enum: ['new', 'contacted', 'qualified', 'proposal', 'won', 'lost'], default: 'new' },
  value: { type: Number, default: 0 },
  source: { type: String },
  tags: [String],
  history: [{
    type: { type: String }, // e.g. "status_change", "note", "call"
    text: String,
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    meta: mongoose.Schema.Types.Mixed,
    createdAt: { type: Date, default: Date.now }
  }],
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

leadSchema.pre('save', function (next) {
  this.updatedAt = Date.now();
  next();
});

module.exports = mongoose.model('Lead', leadSchema);
