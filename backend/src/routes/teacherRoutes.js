const express = require('express');
const router = express.Router();
const teacherController = require('../controllers/teacherController');
const { protect, authorize } = require('../middleware/auth');

// Protect all teacher routes: authenticated with TEACHER or ADMIN role only
router.use(protect, authorize('TEACHER', 'ADMIN'));

// Teacher Dashboard aggregated data
router.get('/dashboard', teacherController.getTeacherDashboard);

// Teacher Statistics
router.get('/stats', teacherController.getTeacherStats);

// Real Students Roster
router.get('/students', teacherController.getTeacherStudents);

// Real Student Submissions
router.get('/submissions', teacherController.getTeacherSubmissions);

// Analytics
router.get('/analytics', teacherController.getTeacherAnalytics);

// Teacher Profile
router.get('/profile', teacherController.getTeacherProfile);
router.put('/profile', teacherController.updateTeacherProfile);

module.exports = router;
