const express = require('express');
const router  = express.Router();
const { getDashboardStats } = require('../controllers/analyticsController');
const { protect, isAdmin } = require('../middleware/auth');

router.get('/', protect, isAdmin, getDashboardStats);

module.exports = router;