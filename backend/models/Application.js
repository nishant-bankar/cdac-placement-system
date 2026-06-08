const mongoose = require('mongoose');

const roundStatusSchema = new mongoose.Schema({
  roundNumber: { type: Number, required: true },
  roundName:   { type: String, required: true },
  status:      { type: String, enum: ['Pending', 'Cleared', 'Rejected'], default: 'Pending' },
  scheduledAt: { type: Date, default: null },
  venue:       { type: String, default: null },
  remarks:     { type: String, default: null },
  updatedAt:   { type: Date, default: null },
}, { _id: true });

const applicationSchema = new mongoose.Schema({
  studentId:  { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  companyId:  { type: mongoose.Schema.Types.ObjectId, ref: 'Company', required: true },

  // Overall application status
  status: {
    type: String,
    enum: ['Shortlisted', 'Selected', 'Rejected', 'Cancelled'],
    default: 'Shortlisted',
  },
  cancelReason: { type: String, default: null },

  // Confirmation system
  confirmationStatus: {
    type: String,
    enum: ['Pending', 'Confirmed', 'OptOut'],
    default: 'Pending',
  },
  optOutDeadline: { type: Date, required: true },
  confirmedAt:    { type: Date, default: null },
  optedOutAt:     { type: Date, default: null },

  // Round tracking
  currentRound:  { type: Number, default: 1 },
  roundStatuses: { type: [roundStatusSchema], default: [] },

  // Shortlist metadata
  shortlistedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  shortlistedAt: { type: Date, default: Date.now },
}, { timestamps: true });

// Critical: prevent duplicate shortlisting
applicationSchema.index({ studentId: 1, companyId: 1 }, { unique: true });
applicationSchema.index({ studentId: 1, confirmationStatus: 1 });
applicationSchema.index({ companyId: 1, status: 1 });
applicationSchema.index({ optOutDeadline: 1, confirmationStatus: 1 });

module.exports = mongoose.model('Application', applicationSchema);