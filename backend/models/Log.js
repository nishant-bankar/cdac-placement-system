const mongoose = require('mongoose');

const logSchema = new mongoose.Schema({
  action:      { type: String, required: true },
  performedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  targetId:    { type: mongoose.Schema.Types.ObjectId, default: null },
  targetModel: { type: String, default: null }, // 'User', 'Company', 'Application'
  details:     { type: mongoose.Schema.Types.Mixed, default: {} },
  ip:          { type: String, default: null },
}, { timestamps: true });

logSchema.index({ performedBy: 1 });
logSchema.index({ createdAt: -1 });
logSchema.index({ action: 1 });

module.exports = mongoose.model('Log', logSchema);