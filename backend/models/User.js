const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  prn: {
    type: String,
    required: [true, 'PRN is required'],
    unique: true,
    uppercase: true,
    trim: true,
  },
  name:  { type: String, required: [true, 'Name is required'], trim: true },
  email: { type: String, required: [true, 'Email is required'], unique: true, lowercase: true, trim: true },
  password: { type: String, required: true, minlength: 6, select: false },
  role: { type: String, enum: ['admin', 'student'], default: 'student' },
  course: { type: String, trim: true },
  batch:  { type: String, trim: true },
  phone:  { type: String, trim: true },

  placementStatus: { type: String, enum: ['NotPlaced', 'Placed'], default: 'NotPlaced' },
  placedCompanyId: { type: mongoose.Schema.Types.ObjectId, ref: 'Company', default: null },

  accountStatus: { type: String, enum: ['Active', 'Blocked'], default: 'Active' },
  blockReason:   { type: String, default: null },

  totalCalls: { type: Number, default: 0, max: 20 },

  resetPasswordToken:  { type: String, select: false },
  resetPasswordExpire: { type: Date,   select: false },
}, { timestamps: true });

// Hash password before save
userSchema.pre('save', async function () {
  if (!this.isModified('password')) return;
  this.password = await bcrypt.hash(this.password, 12);
});

// Compare password
userSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

// Only these — no duplicate .index() calls since unique:true already indexes prn and email
userSchema.index({ placementStatus: 1 });
userSchema.index({ accountStatus: 1 });

module.exports = mongoose.model('User', userSchema);