const mongoose = require('mongoose');

/**
 * Course Schema
 * Comprehensive schema for storing course information
 */
const courseSchema = new mongoose.Schema(
  {
    uniqueId: {
      type: String,
      required: [true, 'Unique ID is required'],
      unique: true,
      trim: true,
    },
    courseName: {
      type: String,
      required: [true, 'Course name is required'],
      trim: true,
    },
    courseCode: {
      type: String,
      trim: true,
    },
    universityCode: {
      type: String,
      required: [true, 'University code is required'],
      trim: true,
    },
    universityName: {
      type: String,
      required: [true, 'University name is required'],
      trim: true,
    },
    departmentSchool: {
      type: String,
      trim: true,
    },
    disciplineMajor: {
      type: String,
      trim: true,
    },
    specialization: {
      type: String,
      trim: true,
    },
    courseLevel: {
      type: String,
      enum: ['Undergraduate', 'Postgraduate', 'Doctorate', 'Diploma', 'Certificate'],
    },
    overviewDescription: {
      type: String,
      trim: true,
    },
    summary: {
      type: String,
      trim: true,
    },
    prerequisites: [String],
    learningOutcomes: [String],
    teachingMethodology: {
      type: String,
      trim: true,
    },
    assessmentMethods: [String],
    credits: {
      type: Number,
    },
    durationMonths: {
      type: Number,
    },
    languageOfInstruction: {
      type: String,
      trim: true,
    },
    syllabusUrl: {
      type: String,
      trim: true,
    },
    keywords: [String],
    professorName: {
      type: String,
      trim: true,
    },
    professorEmail: {
      type: String,
      trim: true,
    },
    officeLocation: {
      type: String,
      trim: true,
    },
    openForIntake: {
      type: String,
      trim: true,
    },
    admissionOpenYears: {
      type: String,
      trim: true,
    },
    attendanceType: {
      type: String,
      enum: ['Full-time', 'Part-time', 'Online'],
    },
    firstYearTuitionFee: {
      type: Number,
    },
    totalTuitionFee: {
      type: Number,
    },
    tuitionFeeCurrency: {
      type: String,
      default: 'USD',
      trim: true,
    },
    applicationFeeAmount: {
      type: Number,
    },
    applicationFeeCurrency: {
      type: String,
      default: 'USD',
      trim: true,
    },
    applicationFeeWaived: {
      type: Boolean,
      default: false,
    },
    requiredApplicationMaterials: {
      type: String,
      trim: true,
    },
    twelfthGradeRequirement: {
      type: String,
      trim: true,
    },
    undergraduateDegreeRequirement: {
      type: String,
      trim: true,
    },
    minimumIELTSScore: {
      type: Number,
    },
    minimumTOEFLScore: {
      type: Number,
    },
    minimumPTEScore: {
      type: Number,
    },
    minimumDuolingoScore: {
      type: Number,
    },
    minimumCambridgeEnglishScore: {
      type: String,
      trim: true,
    },
    otherEnglishTestsAccepted: {
      type: String,
      trim: true,
    },
    greRequired: {
      type: Boolean,
      default: false,
    },
    greScore: {
      type: String,
      trim: true,
    },
    gmatRequired: {
      type: Boolean,
      default: false,
    },
    gmatScore: {
      type: String,
      trim: true,
    },
    satRequired: {
      type: Boolean,
      default: false,
    },
    satScore: {
      type: String,
      trim: true,
    },
    actRequired: {
      type: Boolean,
      default: false,
    },
    actScore: {
      type: String,
      trim: true,
    },
    waiverOptions: {
      type: String,
      trim: true,
    },
    partnerCourse: {
      type: Boolean,
      default: false,
    },
    ftRanking2024: {
      type: Number,
    },
    acceptanceRate: {
      type: Number,
    },
    domesticApplicationDeadline: {
      type: String,
      trim: true,
    },
    internationalApplicationDeadline: {
      type: String,
      trim: true,
    },
    courseUrl: {
      type: String,
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

// Index for faster queries
courseSchema.index({ universityCode: 1 });
courseSchema.index({ courseLevel: 1 });
courseSchema.index({ courseName: 'text', overviewDescription: 'text' });

module.exports = mongoose.model('Course', courseSchema);

