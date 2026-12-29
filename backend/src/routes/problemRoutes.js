const express = require('express');
const router = express.Router();
const problemController = require('../controllers/problemController');
const { protect, authorize } = require('../middleware/auth');

// Public routes for problem viewing
router.get('/', problemController.getProblems);
router.get('/:id/hints', problemController.getProblemHints);
router.get('/:id/editorial', problemController.getProblemEditorial);
router.get('/:id', problemController.getProblemById);

// Protected routes for problem management (TEACHER, ADMIN)
router.post('/', protect, authorize('TEACHER', 'ADMIN'), problemController.createProblem);
router.put('/:id', protect, authorize('TEACHER', 'ADMIN'), problemController.updateProblem);
router.delete('/:id', protect, authorize('TEACHER', 'ADMIN'), problemController.deleteProblem);

// Protected routes for test case management (TEACHER, ADMIN)
router.post('/:problemId/test-cases', protect, authorize('TEACHER', 'ADMIN'), problemController.createTestCase);
router.get('/:problemId/test-cases', protect, authorize('TEACHER', 'ADMIN'), problemController.getTestCases);
router.put('/:problemId/test-cases/:testCaseId', protect, authorize('TEACHER', 'ADMIN'), problemController.updateTestCase);
router.delete('/:problemId/test-cases/:testCaseId', protect, authorize('TEACHER', 'ADMIN'), problemController.deleteTestCase);

module.exports = router;
