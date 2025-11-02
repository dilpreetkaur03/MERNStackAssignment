const { esClient } = require('../config/elasticsearch');

const INDEX_NAME = 'courses';

/**
 * Index a single course in Elasticsearch
 * @param {Object} course - Course data to index
 */
const indexCourse = async (course) => {
  try {
    await esClient.index({
      index: INDEX_NAME,
      id: course.uniqueId,
      document: {
        uniqueId: course.uniqueId,
        courseName: course.courseName,
        courseCode: course.courseCode,
        universityCode: course.universityCode,
        universityName: course.universityName,
        departmentSchool: course.departmentSchool,
        disciplineMajor: course.disciplineMajor,
        specialization: course.specialization,
        courseLevel: course.courseLevel,
        overviewDescription: course.overviewDescription,
        summary: course.summary,
        keywords: course.keywords,
        instructor: course.professorName,
        firstYearTuitionFee: course.firstYearTuitionFee,
        totalTuitionFee: course.totalTuitionFee,
        tuitionFeeCurrency: course.tuitionFeeCurrency,
        durationMonths: course.durationMonths,
        languageOfInstruction: course.languageOfInstruction,
        createdAt: course.createdAt || new Date(),
        updatedAt: course.updatedAt || new Date(),
      },
    });
  } catch (error) {
    console.error('Error indexing course in Elasticsearch:', error.message);
    throw error;
  }
};

/**
 * Bulk index multiple courses
 * @param {Array} courses - Array of course data
 */
const bulkIndexCourses = async (courses) => {
  try {
    const body = courses.flatMap((course) => [
      { index: { _index: INDEX_NAME, _id: course.uniqueId } },
      {
        uniqueId: course.uniqueId,
        courseName: course.courseName,
        courseCode: course.courseCode,
        universityCode: course.universityCode,
        universityName: course.universityName,
        departmentSchool: course.departmentSchool,
        disciplineMajor: course.disciplineMajor,
        specialization: course.specialization,
        courseLevel: course.courseLevel,
        overviewDescription: course.overviewDescription,
        summary: course.summary,
        keywords: course.keywords,
        instructor: course.professorName,
        firstYearTuitionFee: course.firstYearTuitionFee,
        totalTuitionFee: course.totalTuitionFee,
        tuitionFeeCurrency: course.tuitionFeeCurrency,
        durationMonths: course.durationMonths,
        languageOfInstruction: course.languageOfInstruction,
        createdAt: course.createdAt || new Date(),
        updatedAt: course.updatedAt || new Date(),
      },
    ]);

    const { errors, items } = await esClient.bulk({ refresh: true, body });

    if (errors) {
      console.error('Bulk indexing had errors');
      items.forEach((item, i) => {
        if (item.index?.error) {
          console.error(`Error indexing course ${courses[i].uniqueId}:`, item.index.error);
        }
      });
    }

    return { success: !errors, indexed: items.length };
  } catch (error) {
    console.error('Error bulk indexing courses:', error.message);
    throw error;
  }
};

/**
 * Search courses using Elasticsearch
 * @param {Object} params - Search parameters
 * @returns {Promise<Array>} - Array of matching courses
 */
const searchCourses = async ({ query, category, instructor, courseLevel, page = 1, limit = 20 }) => {
  try {
    const must = [];
    const should = [];

    // Full-text search across multiple fields
    if (query) {
      should.push(
        { match: { courseName: { query, boost: 3 } } },
        { match: { overviewDescription: { query, boost: 2 } } },
        { match: { summary: { query, boost: 2 } } },
        { match: { universityName: { query, boost: 1.5 } } },
        { match: { disciplineMajor: { query, boost: 1.5 } } },
        { match: { keywords: { query, boost: 2 } } }
      );
    }

    // Filter by category (discipline/major)
    if (category) {
      must.push({ match: { disciplineMajor: category } });
    }

    // Filter by instructor
    if (instructor) {
      must.push({ match: { instructor: instructor } });
    }

    // Filter by course level
    if (courseLevel) {
      must.push({ term: { courseLevel } });
    }

    const searchBody = {
      query: {
        bool: {
          must: must.length > 0 ? must : undefined,
          should: should.length > 0 ? should : undefined,
          minimum_should_match: should.length > 0 ? 1 : undefined,
        },
      },
      from: (page - 1) * limit,
      size: limit,
      sort: [{ _score: { order: 'desc' } }],
    };

    const { hits } = await esClient.search({
      index: INDEX_NAME,
      body: searchBody,
    });

    const results = hits.hits.map((hit) => ({
      ...hit._source,
      _score: hit._score,
    }));

    return {
      courses: results,
      total: hits.total.value,
      page,
      totalPages: Math.ceil(hits.total.value / limit),
    };
  } catch (error) {
    console.error('Error searching courses in Elasticsearch:', error.message);
    throw error;
  }
};

/**
 * Delete a course from Elasticsearch index
 * @param {string} courseId - Course unique ID
 */
const deleteCourseFromIndex = async (courseId) => {
  try {
    await esClient.delete({
      index: INDEX_NAME,
      id: courseId,
    });
  } catch (error) {
    if (error.meta?.statusCode !== 404) {
      console.error('Error deleting course from Elasticsearch:', error.message);
      throw error;
    }
  }
};

module.exports = {
  indexCourse,
  bulkIndexCourses,
  searchCourses,
  deleteCourseFromIndex,
};

