const User = require('../models/User');
const { createNotification } = require('../services/notificationService');

// @POST /api/students  — Admin creates student
exports.createStudent = async (req, res) => {
  try {
    const { prn, name, email, password, course, batch, phone } = req.body;
    const exists = await User.findOne({ $or: [{ prn: prn.toUpperCase() }, { email }] });
    if (exists) return res.status(400).json({ success: false, message: 'PRN or Email already exists' });

    const student = await User.create({ prn, name, email, password, course, batch, phone, role: 'student' });
    student.password = undefined;
    res.status(201).json({ success: true, data: student });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @GET /api/students  — Admin gets all students
exports.getAllStudents = async (req, res) => {
  try {
    const { page = 1, limit = 20, status, placement, search } = req.query;
    const query = { role: 'student' };
    if (status)    query.accountStatus    = status;
    if (placement) query.placementStatus  = placement;
    if (search)    query.$or = [
      { name: { $regex: search, $options: 'i' } },
      { prn:  { $regex: search, $options: 'i' } },
      { email:{ $regex: search, $options: 'i' } },
    ];

    const total    = await User.countDocuments(query);
    const students = await User.find(query)
      .populate('placedCompanyId', 'name jobRole')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));

    res.json({ success: true, total, page: Number(page), pages: Math.ceil(total / limit), data: students });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @GET /api/students/:id
exports.getStudent = async (req, res) => {
  try {
    const student = await User.findById(req.params.id).populate('placedCompanyId', 'name jobRole ctc');
    if (!student || student.role !== 'student')
      return res.status(404).json({ success: false, message: 'Student not found' });
    res.json({ success: true, data: student });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @PUT /api/students/:id  — Admin updates student
exports.updateStudent = async (req, res) => {
  try {
    const { name, email, course, batch, phone } = req.body;
    const student = await User.findByIdAndUpdate(
      req.params.id, { name, email, course, batch, phone }, { new: true, runValidators: true }
    );
    if (!student) return res.status(404).json({ success: false, message: 'Student not found' });
    res.json({ success: true, data: student });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @PUT /api/students/:id/block  — Admin blocks student
exports.blockStudent = async (req, res) => {
  try {
    const { reason } = req.body;
    if (!reason) return res.status(400).json({ success: false, message: 'Block reason required' });

    const student = await User.findById(req.params.id);
    if (!student || student.role !== 'student')
      return res.status(404).json({ success: false, message: 'Student not found' });

    student.accountStatus = 'Blocked';
    student.blockReason   = reason;
    await student.save();

    await createNotification(student._id, 'Account Blocked',
      `Your account has been blocked. Reason: ${reason}`, 'blocked');

    res.json({ success: true, message: 'Student blocked', data: student });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @PUT /api/students/:id/unblock  — Admin unblocks student
exports.unblockStudent = async (req, res) => {
  try {
    const student = await User.findById(req.params.id);
    if (!student) return res.status(404).json({ success: false, message: 'Student not found' });

    student.accountStatus = 'Active';
    student.blockReason   = null;
    await student.save();

    await createNotification(student._id, 'Account Activated',
      'Your account has been reactivated.', 'general');

    res.json({ success: true, message: 'Student unblocked', data: student });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @DELETE /api/students/:id  — Admin deletes student
exports.deleteStudent = async (req, res) => {
  try {
    await User.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Student deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};