const express = require('express');
const router  = express.Router();
const { createStudent, getAllStudents, getStudent, updateStudent, blockStudent, unblockStudent, deleteStudent } = require('../controllers/studentController');
const { protect, isAdmin } = require('../middleware/auth');

router.use(protect);
router.post  ('/',           isAdmin, createStudent);
router.get   ('/',           isAdmin, getAllStudents);
router.get   ('/:id',        isAdmin, getStudent);
router.put   ('/:id',        isAdmin, updateStudent);
router.put   ('/:id/block',  isAdmin, blockStudent);
router.put   ('/:id/unblock',isAdmin, unblockStudent);
router.delete('/:id',        isAdmin, deleteStudent);

module.exports = router;