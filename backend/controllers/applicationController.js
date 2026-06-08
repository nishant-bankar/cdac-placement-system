const Application = require('../models/Application');
const Company     = require('../models/Company');
const User        = require('../models/User');
const xlsx        = require('xlsx');
const { createNotification, createBulkNotifications } = require('../services/notificationService');

const MAX_CALLS    = 20;
const OPT_OUT_DAYS = 3; // days student has to confirm

// @POST /api/applications/shortlist  — Admin uploads Excel
exports.processShortlist = async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ success: false, message: 'Excel file required' });
    const { companyId, optOutDays = OPT_OUT_DAYS } = req.body;
    if (!companyId) return res.status(400).json({ success: false, message: 'Company ID required' });

    const company = await Company.findById(companyId);
    if (!company) return res.status(404).json({ success: false, message: 'Company not found' });

    // Parse Excel
    const workbook   = xlsx.read(req.file.buffer, { type: 'buffer' });
    const sheet      = workbook.Sheets[workbook.SheetNames[0]];
    const rows        = xlsx.utils.sheet_to_json(sheet, { header: 1 });

    // Extract PRNs from first column, skip header
    const prns = rows.slice(1).map(r => String(r[0] || '').trim().toUpperCase()).filter(Boolean);

    const summary = {
      totalInFile: prns.length,
      successfullyAdded: 0,
      skippedLimitReached: 0,
      skippedPlacedOrBlocked: 0,
      skippedDuplicate: 0,
      invalidPRNs: [],
    };

    const deadline      = new Date(Date.now() + Number(optOutDays) * 24 * 60 * 60 * 1000);
    const notifications = [];

    for (const prn of prns) {
      const student = await User.findOne({ prn, role: 'student' });

      if (!student) { summary.invalidPRNs.push(prn); continue; }
      if (student.placementStatus === 'Placed' || student.accountStatus === 'Blocked') {
        summary.skippedPlacedOrBlocked++; continue;
      }
      if (student.totalCalls >= MAX_CALLS) { summary.skippedLimitReached++; continue; }

      const duplicate = await Application.findOne({ studentId: student._id, companyId: company._id });
      if (duplicate) { summary.skippedDuplicate++; continue; }

      // Build round statuses from company rounds
      const roundStatuses = company.rounds.map(r => ({
        roundNumber: r.roundNumber,
        roundName:   r.roundName,
        status:      'Pending',
      }));

      await Application.create({
        studentId: student._id,
        companyId: company._id,
        optOutDeadline: deadline,
        currentRound: 1,
        roundStatuses,
        shortlistedBy: req.user._id,
      });

      // Increment call count
      await User.findByIdAndUpdate(student._id, { $inc: { totalCalls: 1 } });

      notifications.push({
        userId:    student._id,
        title:     `Shortlisted for ${company.name}`,
        message:   `You have been shortlisted for ${company.name} — ${company.jobRole}. Please confirm or opt-out before ${deadline.toDateString()}.`,
        type:      'shortlisted',
        relatedId: company._id,
      });

      summary.successfullyAdded++;
    }

    if (notifications.length) await createBulkNotifications(notifications);

    res.json({ success: true, message: 'Shortlist processed', summary });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @GET /api/applications  — Admin gets all, student gets own
exports.getApplications = async (req, res) => {
  try {
    const { page = 1, limit = 20, status, companyId } = req.query;
    const query = {};

    if (req.user.role === 'student') query.studentId = req.user._id;
    if (status)    query.status    = status;
    if (companyId) query.companyId = companyId;

    const total = await Application.countDocuments(query);
    const apps  = await Application.find(query)
      .populate('studentId', 'name prn email course totalCalls')
      .populate('companyId', 'name jobRole ctc location rounds driveDate')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));

    res.json({ success: true, total, pages: Math.ceil(total / limit), data: apps });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @GET /api/applications/:id
exports.getApplication = async (req, res) => {
  try {
    const app = await Application.findById(req.params.id)
      .populate('studentId', 'name prn email course')
      .populate('companyId', 'name jobRole ctc location rounds driveDate');
    if (!app) return res.status(404).json({ success: false, message: 'Application not found' });
    res.json({ success: true, data: app });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @POST /api/applications/:id/confirm  — Student confirms
exports.confirmApplication = async (req, res) => {
  try {
    const app = await Application.findById(req.params.id).populate('companyId', 'name');
    if (!app) return res.status(404).json({ success: false, message: 'Application not found' });
    if (app.studentId.toString() !== req.user._id.toString())
      return res.status(403).json({ success: false, message: 'Not your application' });
    if (app.confirmationStatus === 'Confirmed')
      return res.status(400).json({ success: false, message: 'Already confirmed' });
    if (app.confirmationStatus === 'OptOut')
      return res.status(400).json({ success: false, message: 'Already opted out' });
    if (new Date() > app.optOutDeadline)
      return res.status(400).json({ success: false, message: 'Deadline passed — treated as OptOut' });

    app.confirmationStatus = 'Confirmed';
    app.confirmedAt = new Date();
    await app.save();

    await createNotification(req.user._id, 'Participation Confirmed',
      `You confirmed participation for ${app.companyId.name}.`, 'general', app.companyId._id);

    res.json({ success: true, message: 'Confirmed successfully', data: app });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @POST /api/applications/:id/optout  — Student opts out
exports.optOutApplication = async (req, res) => {
  try {
    const app = await Application.findById(req.params.id).populate('companyId', 'name');
    if (!app) return res.status(404).json({ success: false, message: 'Application not found' });
    if (app.studentId.toString() !== req.user._id.toString())
      return res.status(403).json({ success: false, message: 'Not your application' });
    if (app.confirmationStatus === 'Confirmed')
      return res.status(400).json({ success: false, message: 'Cannot opt-out after confirming' });
    if (app.confirmationStatus === 'OptOut')
      return res.status(400).json({ success: false, message: 'Already opted out' });

    app.confirmationStatus = 'OptOut';
    app.optedOutAt = new Date();
    await app.save();

    res.json({ success: true, message: 'Opted out successfully', data: app });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @PUT /api/applications/:id/round  — Admin updates round status
exports.updateRound = async (req, res) => {
  try {
    const { roundNumber, status, venue, scheduledAt, remarks } = req.body;
    const app = await Application.findById(req.params.id).populate('companyId', 'name');
    if (!app) return res.status(404).json({ success: false, message: 'Application not found' });
    if (app.confirmationStatus !== 'Confirmed')
      return res.status(400).json({ success: false, message: 'Student has not confirmed participation' });

    // Sequential enforcement
    if (roundNumber > app.currentRound)
      return res.status(400).json({ success: false, message: `Complete round ${app.currentRound} first` });

    const roundIdx = app.roundStatuses.findIndex(r => r.roundNumber === roundNumber);
    if (roundIdx === -1) return res.status(400).json({ success: false, message: 'Round not found' });

    app.roundStatuses[roundIdx].status      = status;
    app.roundStatuses[roundIdx].venue       = venue;
    app.roundStatuses[roundIdx].scheduledAt = scheduledAt;
    app.roundStatuses[roundIdx].remarks     = remarks;
    app.roundStatuses[roundIdx].updatedAt   = new Date();

    if (status === 'Cleared') {
      const nextRound = app.roundStatuses.find(r => r.roundNumber === roundNumber + 1);
      if (nextRound) app.currentRound = roundNumber + 1;
    }
    if (status === 'Rejected') {
      app.status = 'Rejected';
    }

    await app.save();

    const student = await User.findById(app.studentId);
    await createNotification(app.studentId,
      `Round ${roundNumber} Update`,
      `Your round ${roundNumber} (${app.roundStatuses[roundIdx].roundName}) for ${app.companyId.name} is: ${status}`,
      'round_update', app.companyId._id);

    res.json({ success: true, message: 'Round updated', data: app });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @PUT /api/applications/:id/select  — Admin marks student as Selected (Placed)
exports.selectStudent = async (req, res) => {
  try {
    const app = await Application.findById(req.params.id).populate('companyId', 'name jobRole ctc');
    if (!app) return res.status(404).json({ success: false, message: 'Application not found' });

    // Mark this application as Selected
    app.status = 'Selected';
    await app.save();

    // Mark student as Placed
    await User.findByIdAndUpdate(app.studentId, {
      placementStatus: 'Placed',
      placedCompanyId: app.companyId._id,
    });

    // Cancel all other active applications for this student
    await Application.updateMany(
      { studentId: app.studentId, _id: { $ne: app._id }, status: { $in: ['Shortlisted'] } },
      { $set: { status: 'Cancelled', cancelReason: 'Student already placed' } }
    );

    await createNotification(app.studentId,
      'Congratulations! You are Placed',
      `You have been selected by ${app.companyId.name} for ${app.companyId.jobRole} — CTC: ${app.companyId.ctc}`,
      'placement', app.companyId._id);

    res.json({ success: true, message: 'Student marked as placed', data: app });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};