const Company = require('../models/Company');
const path    = require('path');
const fs      = require('fs');

// @POST /api/companies
exports.createCompany = async (req, res) => {
  try {
    const { name, jobRole, ctc, location, technologies, bond, eligibility, driveDate, description, rounds } = req.body;
    const jdFile = req.file ? `/uploads/${req.file.filename}` : null;

    const parsedRounds  = rounds  ? JSON.parse(rounds)  : [];
    const parsedTechArr = technologies ? JSON.parse(technologies) : [];

    const company = await Company.create({
      name, jobRole, ctc, location, bond, eligibility, driveDate, description,
      technologies: parsedTechArr,
        rounds: parsedRounds.map((r, i) => ({
          roundNumber: i + 1,
          roundName: r.roundName || r,
          description: r.description || ''
        })),  
    jdFile,
      createdBy: req.user._id,
    });

    res.status(201).json({ success: true, data: company });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @GET /api/companies
exports.getAllCompanies = async (req, res) => {
  try {
    const { page = 1, limit = 10, search, isActive } = req.query;
    const query = {};
    if (isActive !== undefined) query.isActive = isActive === 'true';
    if (search) query.name = { $regex: search, $options: 'i' };

    const total     = await Company.countDocuments(query);
    const companies = await Company.find(query)
      .populate('createdBy', 'name')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));

    res.json({ success: true, total, pages: Math.ceil(total / limit), data: companies });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @GET /api/companies/:id
exports.getCompany = async (req, res) => {
  try {
    const company = await Company.findById(req.params.id).populate('createdBy', 'name');
    if (!company) return res.status(404).json({ success: false, message: 'Company not found' });
    res.json({ success: true, data: company });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @PUT /api/companies/:id
exports.updateCompany = async (req, res) => {
  try {
    const updates = { ...req.body };
    if (req.file) updates.jdFile = `/uploads/${req.file.filename}`;
if (updates.rounds) {
  const parsed = JSON.parse(updates.rounds)
  updates.rounds = parsed.map((r, i) => ({
    roundNumber: i + 1,
    roundName: r.roundName || r,
    description: r.description || ''
  }))
}    if (updates.technologies) updates.technologies = JSON.parse(updates.technologies);

    const company = await Company.findByIdAndUpdate(req.params.id, updates, { new: true, runValidators: true });
    if (!company) return res.status(404).json({ success: false, message: 'Company not found' });
    res.json({ success: true, data: company });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @DELETE /api/companies/:id
exports.deleteCompany = async (req, res) => {
  try {
    const company = await Company.findById(req.params.id);
    if (!company) return res.status(404).json({ success: false, message: 'Company not found' });
    if (company.jdFile) {
      const filePath = path.join(__dirname, '..', company.jdFile);
      if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
    }
    await company.deleteOne();
    res.json({ success: true, message: 'Company deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};