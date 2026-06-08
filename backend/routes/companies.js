const express = require('express');
const router  = express.Router();
const multer  = require('multer');
const path    = require('path');
const { createCompany, getAllCompanies, getCompany, updateCompany, deleteCompany } = require('../controllers/companyController');
const { protect, isAdmin } = require('../middleware/auth');

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, 'uploads/'),
  filename:    (req, file, cb) => cb(null, `jd-${Date.now()}${path.extname(file.originalname)}`),
});
const upload = multer({ storage, limits: { fileSize: 10 * 1024 * 1024 }, fileFilter: (req, file, cb) => {
  const allowed = /pdf|doc|docx/;
  const ext = allowed.test(path.extname(file.originalname).toLowerCase());
  ext ? cb(null, true) : cb(new Error('Only PDF/DOC files allowed'));
}});

router.use(protect);
router.post  ('/',    isAdmin, upload.single('jdFile'), createCompany);
router.get   ('/',             getAllCompanies);
router.get   ('/:id',          getCompany);
router.put   ('/:id', isAdmin, upload.single('jdFile'), updateCompany);
router.delete('/:id', isAdmin, deleteCompany);

module.exports = router;