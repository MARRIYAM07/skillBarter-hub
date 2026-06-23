const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  password: { type: String, required: true },
  credits: { type: Number, default: 12 },
  totalEarned: { type: Number, default: 24 },
  totalSpent: { type: Number, default: 12 },
  sessionsDone: { type: Number, default: 8 }
}, { timestamps: true });

module.exports = mongoose.model('User', UserSchema);