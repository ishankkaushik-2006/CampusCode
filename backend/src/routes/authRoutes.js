const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { protect, authorize } = require('../middleware/auth');

// Public authentication routes
router.post('/register', authController.register);
router.post('/login', authController.login);

// Protected authentication routes
router.get('/me', protect, authController.getMe);
router.put('/profile', protect, authController.updateProfile);

// Temporary verification endpoint for ADMIN role authorization testing
router.get('/test-admin', protect, authorize('ADMIN'), (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Admin authorization test successful',
    data: {
      user: req.user
    }
  });
});

module.exports = router;
