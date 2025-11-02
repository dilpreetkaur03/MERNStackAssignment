const express = require('express');
const multer = require('multer');
const path = require('path');
const {
  uploadCourses,
  searchCoursesElastic,
  getAllCourses,
  getCourseById,
  deleteCourse,
} = require('../controllers/courseController');

const router = express.Router();

// Configure multer for file upload
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    cb(null, `${Date.now()}-${file.originalname}`);
  },
});

const upload = multer({
  storage,
  fileFilter: (req, file, cb) => {
    if (path.extname(file.originalname).toLowerCase() !== '.csv') {
      return cb(new Error('Only CSV files are allowed'));
    }
    cb(null, true);
  },
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
  },
});

/**
 * @route   POST /api/courses/upload
 * @desc    Upload CSV file with course data
 * @access  Public (should be protected in production)
 */
router.post('/upload', upload.single('file'), uploadCourses);

/**
 * @route   GET /api/courses/search
 * @desc    Search courses using Elasticsearch
 * @access  Public
 */
router.get('/search', searchCoursesElastic);

/**
 * @route   GET /api/courses
 * @desc    Get all courses with pagination and filters
 * @access  Public
 */
router.get('/', getAllCourses);

/**
 * @route   GET /api/courses/:id
 * @desc    Get single course by ID
 * @access  Public
 */
router.get('/:id', getCourseById);

/**
 * @route   DELETE /api/courses/:id
 * @desc    Delete a course
 * @access  Public (should be protected in production)
 */
router.delete('/:id', deleteCourse);

module.exports = router;

