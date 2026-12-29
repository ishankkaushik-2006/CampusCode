const express = require('express');
const router = express.Router();
const submissionController = require('../controllers/submissionController');
const { protect } = require('../middleware/auth');

// Protected submission endpoints (Requires authentication)
router.post('/run', protect, submissionController.runCode);
router.post('/', protect, submissionController.submitCode);
router.get('/progress', protect, submissionController.getStudentProgress);
router.get('/', protect, submissionController.getSubmissions);
router.get('/:id', protect, submissionController.getSubmissionById);

module.exports = router;
