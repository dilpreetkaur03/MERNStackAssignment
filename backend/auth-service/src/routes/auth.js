const express = require('express');
const { body } = require('express-validator');
const {
  signup,
  login,
  getMe,
  verifyToken,
} = require('../controllers/authController');
const { protect } = require('../middleware/auth');

const router = express.Router();

/**
 * @route   POST /api/auth/signup
 * @desc    Register a new admin user
 * @access  Public (in production, this should be protected or invite-only)
 */
router.post(
  '/signup',
  [
    body('name').trim().notEmpty().withMessage('Name is required'),
    body('email').isEmail().withMessage('Please provide a valid email'),
    body('password')
      .isLength({ min: 6 })
      .withMessage('Password must be at least 6 characters'),
  ],
  signup
);

/**
 * @route   POST /api/auth/login
 * @desc    Login admin user and return JWT
 * @access  Public
 */
router.post(
  '/login',
  [
    body('email').isEmail().withMessage('Please provide a valid email'),
    body('password').notEmpty().withMessage('Password is required'),
  ],
  login
);

/**
 * @route   GET /api/auth/verify
 * @desc    Verify JWT token and return admin data
 * @access  Protected
 */
router.get('/verify', protect, verifyToken);

/**
 * @route   GET /api/auth/me
 * @desc    Get current logged in admin
 * @access  Protected
 */
router.get('/me', protect, getMe);

/**
 * @route   GET /api/auth/admin-only
 * @desc    Sample protected route (demo for JWT protection)
 * @access  Protected - Admin only
 */
router.get('/admin-only', protect, (req, res) => {
  res.status(200).json({
    success: true,
    message: '🎉 You have access to this protected admin route!',
    admin: {
      id: req.admin._id,
      name: req.admin.name,
      email: req.admin.email,
      role: req.admin.role,
    },
  });
});

module.exports = router;

