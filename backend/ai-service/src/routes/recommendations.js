const express = require('express');
const { body } = require('express-validator');
const {
  getRecommendations,
  getStatus,
} = require('../controllers/recommendationController');

const router = express.Router();

/**
 * @route   POST /api/recommendations
 * @desc    Generate course recommendations based on user preferences
 * @access  Public
 */
router.post(
  '/',
  [
    body('description')
      .trim()
      .notEmpty()
      .withMessage('Description is required')
      .isLength({ min: 10 })
      .withMessage('Description must be at least 10 characters long'),
  ],
  getRecommendations
);

/**
 * @route   GET /api/recommendations/status
 * @desc    Check AI service status
 * @access  Public
 */
router.get('/status', getStatus);

module.exports = router;

