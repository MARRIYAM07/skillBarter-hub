const mongoose = require('mongoose');

const SkillSchema = new mongoose.Schema({
  name: { type: String, required: true },
  category: { type: String, required: true },
  desc: { type: String, required: true },
  hours: { type: Number, default: 1 },
  emoji: { type: String, default: '✨' },
  owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  ownerName: { type: String, required: true },
  initials: { type: String, required: true }
}, { timestamps: true });

module.exports = mongoose.model('Skill', SkillSchema);