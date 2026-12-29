const express = require('express');
const router = express.Router();
const problemController = require('../controllers/problemController');
const { protect, authorize } = require('../middleware/auth');

// Protected routes for direct test case management (TEACHER, ADMIN)
router.put('/:id', protect, authorize('TEACHER', 'ADMIN'), problemController.updateTestCase);
router.delete('/:id', protect, authorize('TEACHER', 'ADMIN'), problemController.deleteTestCase);

module.exports = router;
