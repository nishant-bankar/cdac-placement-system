const User        = require('../models/User');
const Company     = require('../models/Company');
const Application = require('../models/Application');
const Log         = require('../models/Log');

exports.getDashboardStats = async (req, res) => {
  try {
    const [
      totalStudents, placedStudents, blockedStudents,
      totalCompanies, totalApplications,
      confirmedApps, optOutApps, rejectedApps,
    ] = await Promise.all([
      User.countDocuments({ role: 'student' }),
      User.countDocuments({ role: 'student', placementStatus: 'Placed' }),
      User.countDocuments({ role: 'student', accountStatus: 'Blocked' }),
      Company.countDocuments({ isActive: true }),
      Application.countDocuments(),
      Application.countDocuments({ confirmationStatus: 'Confirmed' }),
      Application.countDocuments({ confirmationStatus: 'OptOut' }),
      Application.countDocuments({ status: 'Rejected' }),
    ]);

    const placementRate = totalStudents > 0 ? ((placedStudents / totalStudents) * 100).toFixed(1) : 0;

    // Per-company placement stats
    const companyStats = await Application.aggregate([
      { $match: { status: 'Selected' } },
      { $group: { _id: '$companyId', selected: { $sum: 1 } } },
      { $lookup: { from: 'companies', localField: '_id', foreignField: '_id', as: 'company' } },
      { $unwind: '$company' },
      { $project: { companyName: '$company.name', jobRole: '$company.jobRole', selected: 1 } },
      { $sort: { selected: -1 } },
    ]);

    const recentLogs = await Log.find()
      .populate('performedBy', 'name role')
      .sort({ createdAt: -1 })
      .limit(10);

    res.json({
      success: true,
      data: {
        students:     { total: totalStudents, placed: placedStudents, blocked: blockedStudents, notPlaced: totalStudents - placedStudents - blockedStudents },
        companies:    { total: totalCompanies },
        applications: { total: totalApplications, confirmed: confirmedApps, optOut: optOutApps, rejected: rejectedApps },
        placementRate: Number(placementRate),
        companyStats,
        recentLogs,
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};