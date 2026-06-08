const express = require('express');
const router  = express.Router();
const multer  = require('multer');
const { processShortlist, getApplications, getApplication, confirmApplication, optOutApplication, updateRound, selectStudent } = require('../controllers/applicationController');
const { protect, isAdmin, isStudent } = require('../middleware/auth');

const upload = multer({ storage: multer.memoryStorage() });

router.use(protect);
router.post('/',                       isAdmin,   upload.single('file'), processShortlist);
router.get ('/',                                  getApplications);
router.get ('/:id',                               getApplication);
router.post('/:id/confirm',            isStudent, confirmApplication);
router.post('/:id/optout',             isStudent, optOutApplication);
router.put ('/:id/round',              isAdmin,   updateRound);
router.put ('/:id/select',             isAdmin,   selectStudent);

module.exports = router;