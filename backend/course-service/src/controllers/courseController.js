const Course = require('../models/Course');
const { parseCSV } = require('../utils/csvParser');
const { bulkIndexCourses, searchCourses } = require('../services/elasticsearchService');
const { getCache, setCache, deleteCache, deleteCachePattern } = require('../config/redis');
const fs = require('fs');

/**
 * @desc    Upload and process CSV file with course data
 * @route   POST /api/courses/upload
 * @access  Public (should be protected in production)
 */
exports.uploadCourses = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'Please upload a CSV file',
      });
    }

    // Parse CSV file
    const courses = await parseCSV(req.file.path);

    if (courses.length === 0) {
      // Clean up uploaded file
      fs.unlinkSync(req.file.path);
      return res.status(400).json({
        success: false,
        message: 'No valid course data found in CSV file',
      });
    }

    // Insert courses into MongoDB
    const insertedCourses = await Course.insertMany(courses, { ordered: false });

    // Index courses in Elasticsearch
    try {
      await bulkIndexCourses(insertedCourses);
    } catch (esError) {
      console.error('Elasticsearch indexing error:', esError.message);
      // Continue even if Elasticsearch fails
    }

    // Clear cache
    await deleteCachePattern('courses:*');

    // Clean up uploaded file
    fs.unlinkSync(req.file.path);

    res.status(201).json({
      success: true,
      message: 'Courses uploaded successfully',
      count: insertedCourses.length,
      data: insertedCourses,
    });
  } catch (error) {
    // Clean up uploaded file if it exists
    if (req.file && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }

    // Handle duplicate key errors
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: 'Some courses already exist in the database',
        error: 'Duplicate course IDs found',
      });
    }

    console.error('Upload courses error:', error);
    res.status(500).json({
      success: false,
      message: 'Error uploading courses',
      error: error.message,
    });
  }
};

/**
 * @desc    Search courses using Elasticsearch
 * @route   GET /api/courses/search
 * @access  Public
 */
exports.searchCoursesElastic = async (req, res) => {
  try {
    const { query, category, instructor, courseLevel, page = 1, limit = 20 } = req.query;

    // Try to get from cache first
    const cacheKey = `courses:search:${JSON.stringify(req.query)}`;
    const cachedResults = await getCache(cacheKey);

    if (cachedResults) {
      return res.status(200).json({
        success: true,
        cached: true,
        ...cachedResults,
      });
    }

    // Search in Elasticsearch
    const results = await searchCourses({
      query,
      category,
      instructor,
      courseLevel,
      page: parseInt(page),
      limit: parseInt(limit),
    });

    // Cache the results for 5 minutes
    await setCache(cacheKey, results, 300);

    res.status(200).json({
      success: true,
      cached: false,
      ...results,
    });
  } catch (error) {
    console.error('Search courses error:', error);
    
    // Fallback to MongoDB search if Elasticsearch fails
    try {
      const { query, courseLevel, page = 1, limit = 20 } = req.query;
      const filter = {};

      if (query) {
        filter.$text = { $search: query };
      }
      if (courseLevel) {
        filter.courseLevel = courseLevel;
      }

      const courses = await Course.find(filter)
        .limit(parseInt(limit))
        .skip((parseInt(page) - 1) * parseInt(limit));

      const total = await Course.countDocuments(filter);

      res.status(200).json({
        success: true,
        fallback: true,
        message: 'Using MongoDB fallback search',
        courses,
        total,
        page: parseInt(page),
        totalPages: Math.ceil(total / parseInt(limit)),
      });
    } catch (fallbackError) {
      res.status(500).json({
        success: false,
        message: 'Error searching courses',
        error: error.message,
      });
    }
  }
};

/**
 * @desc    Get all courses with pagination
 * @route   GET /api/courses
 * @access  Public
 */
exports.getAllCourses = async (req, res) => {
  try {
    const { page = 1, limit = 20, courseLevel, universityCode } = req.query;

    // Try to get from cache first
    const cacheKey = `courses:all:${JSON.stringify(req.query)}`;
    const cachedResults = await getCache(cacheKey);

    if (cachedResults) {
      return res.status(200).json({
        success: true,
        cached: true,
        ...cachedResults,
      });
    }

    // Build filter
    const filter = {};
    if (courseLevel) filter.courseLevel = courseLevel;
    if (universityCode) filter.universityCode = universityCode;

    // Query MongoDB
    const courses = await Course.find(filter)
      .limit(parseInt(limit))
      .skip((parseInt(page) - 1) * parseInt(limit))
      .sort({ createdAt: -1 });

    const total = await Course.countDocuments(filter);

    const result = {
      courses,
      total,
      page: parseInt(page),
      totalPages: Math.ceil(total / parseInt(limit)),
    };

    // Cache for 10 minutes
    await setCache(cacheKey, result, 600);

    res.status(200).json({
      success: true,
      cached: false,
      ...result,
    });
  } catch (error) {
    console.error('Get all courses error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching courses',
      error: error.message,
    });
  }
};

/**
 * @desc    Get single course by ID
 * @route   GET /api/courses/:id
 * @access  Public
 */
exports.getCourseById = async (req, res) => {
  try {
    const { id } = req.params;

    // Try to get from cache first
    const cacheKey = `courses:${id}`;
    const cachedCourse = await getCache(cacheKey);

    if (cachedCourse) {
      return res.status(200).json({
        success: true,
        cached: true,
        data: cachedCourse,
      });
    }

    // Query MongoDB
    const course = await Course.findOne({ uniqueId: id });

    if (!course) {
      return res.status(404).json({
        success: false,
        message: 'Course not found',
      });
    }

    // Cache for 1 hour
    await setCache(cacheKey, course, 3600);

    res.status(200).json({
      success: true,
      cached: false,
      data: course,
    });
  } catch (error) {
    console.error('Get course by ID error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching course',
      error: error.message,
    });
  }
};

/**
 * @desc    Delete a course
 * @route   DELETE /api/courses/:id
 * @access  Public (should be protected in production)
 */
exports.deleteCourse = async (req, res) => {
  try {
    const { id } = req.params;

    const course = await Course.findOneAndDelete({ uniqueId: id });

    if (!course) {
      return res.status(404).json({
        success: false,
        message: 'Course not found',
      });
    }

    // Delete from cache
    await deleteCache(`courses:${id}`);
    await deleteCachePattern('courses:*');

    res.status(200).json({
      success: true,
      message: 'Course deleted successfully',
    });
  } catch (error) {
    console.error('Delete course error:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting course',
      error: error.message,
    });
  }
};

