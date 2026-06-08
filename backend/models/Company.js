const mongoose = require('mongoose');

const roundSchema = new mongoose.Schema({
  roundNumber: { type: Number, required: true },
  roundName:   { type: String, required: true, trim: true }, // Aptitude, GD, Technical, HR
  description: { type: String, trim: true },
}, { _id: true });

const companySchema = new mongoose.Schema({
  name:        { type: String, required: [true, 'Company name required'], trim: true },
  jobRole:     { type: String, required: [true, 'Job role required'], trim: true },
  ctc:         { type: String, required: [true, 'CTC required'], trim: true },
  location:    { type: String, trim: true },
  technologies:{ type: [String], default: [] },
  bond:        { type: String, default: 'None' },
  eligibility: { type: String, trim: true },
  driveDate:   { type: Date },
  description: { type: String, trim: true },
  jdFile:      { type: String, default: null }, // file path
  rounds:      { type: [roundSchema], default: [] },
  isActive:    { type: Boolean, default: true },
  createdBy:   { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
}, { timestamps: true });

companySchema.index({ name: 1 });
companySchema.index({ isActive: 1 });

module.exports = mongoose.model('Company', companySchema);