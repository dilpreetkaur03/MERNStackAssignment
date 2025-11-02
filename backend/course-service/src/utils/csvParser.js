const csv = require('csv-parser');
const fs = require('fs');

/**
 * Parse CSV file and return array of objects
 * @param {string} filePath - Path to CSV file
 * @returns {Promise<Array>} - Array of parsed objects
 */
const parseCSV = (filePath) => {
  return new Promise((resolve, reject) => {
    const results = [];

    fs.createReadStream(filePath)
      .pipe(csv())
      .on('data', (data) => {
        // Process each row
        const processedData = processCourseRow(data);
        if (processedData) {
          results.push(processedData);
        }
      })
      .on('end', () => {
        resolve(results);
      })
      .on('error', (error) => {
        reject(error);
      });
  });
};

/**
 * Process a single course row from CSV
 * Converts string values to appropriate types
 * @param {Object} row - Raw CSV row
 * @returns {Object} - Processed course object
 */
const processCourseRow = (row) => {
  try {
    // Helper function to parse comma-separated strings to arrays
    const parseArray = (value) => {
      if (!value || value.trim() === '') return [];
      return value.split(',').map((item) => item.trim()).filter(Boolean);
    };

    // Helper function to parse boolean values
    const parseBoolean = (value) => {
      if (!value) return false;
      const normalized = value.toString().toLowerCase().trim();
      return normalized === 'yes' || normalized === 'true' || normalized === '1';
    };

    // Helper function to parse numbers
    const parseNumber = (value) => {
      if (!value || value.toString().trim() === '') return undefined;
      const num = parseFloat(value);
      return isNaN(num) ? undefined : num;
    };

    return {
      uniqueId: row['Unique ID'] || row['uniqueId'],
      courseName: row['Course Name'] || row['courseName'],
      courseCode: row['Course Code'] || row['courseCode'],
      universityCode: row['University Code'] || row['universityCode'],
      universityName: row['University Name'] || row['universityName'],
      departmentSchool: row['Department/School'] || row['departmentSchool'],
      disciplineMajor: row['Discipline/Major'] || row['disciplineMajor'],
      specialization: row['Specialization'] || row['specialization'],
      courseLevel: row['Course Level'] || row['courseLevel'],
      overviewDescription: row['Overview/Description'] || row['overviewDescription'],
      summary: row['Summary'] || row['summary'],
      prerequisites: parseArray(row['Prerequisites'] || row['prerequisites']),
      learningOutcomes: parseArray(row['Learning Outcomes'] || row['learningOutcomes']),
      teachingMethodology: row['Teaching Methodology'] || row['teachingMethodology'],
      assessmentMethods: parseArray(row['Assessment Methods'] || row['assessmentMethods']),
      credits: parseNumber(row['Credits'] || row['credits']),
      durationMonths: parseNumber(row['Duration (Months)'] || row['durationMonths']),
      languageOfInstruction: row['Language of Instruction'] || row['languageOfInstruction'],
      syllabusUrl: row['Syllabus URL'] || row['syllabusUrl'],
      keywords: parseArray(row['Keywords'] || row['keywords']),
      professorName: row['Professor Name'] || row['professorName'],
      professorEmail: row['Professor Email'] || row['professorEmail'],
      officeLocation: row['Office Location'] || row['officeLocation'],
      openForIntake: row['Open for Intake (Year/Semester)'] || row['openForIntake'],
      admissionOpenYears: row['Admission Open Years'] || row['admissionOpenYears'],
      attendanceType: row['Attendance Type'] || row['attendanceType'],
      firstYearTuitionFee: parseNumber(row['1st Year Tuition Fee'] || row['firstYearTuitionFee']),
      totalTuitionFee: parseNumber(row['Total Tuition Fee'] || row['totalTuitionFee']),
      tuitionFeeCurrency: row['Tuition Fee Currency'] || row['tuitionFeeCurrency'] || 'USD',
      applicationFeeAmount: parseNumber(row['Application Fee Amount'] || row['applicationFeeAmount']),
      applicationFeeCurrency: row['Application Fee Currency'] || row['applicationFeeCurrency'] || 'USD',
      applicationFeeWaived: parseBoolean(row['Application Fee Waived (Yes/No)'] || row['applicationFeeWaived']),
      requiredApplicationMaterials: row['Required Application Materials'] || row['requiredApplicationMaterials'],
      twelfthGradeRequirement: row['12th Grade Requirement'] || row['twelfthGradeRequirement'],
      undergraduateDegreeRequirement: row['Undergraduate Degree Requirement'] || row['undergraduateDegreeRequirement'],
      minimumIELTSScore: parseNumber(row['Minimum IELTS Score'] || row['minimumIELTSScore']),
      minimumTOEFLScore: parseNumber(row['Minimum TOEFL Score'] || row['minimumTOEFLScore']),
      minimumPTEScore: parseNumber(row['Minimum PTE Score'] || row['minimumPTEScore']),
      minimumDuolingoScore: parseNumber(row['Minimum Duolingo Score'] || row['minimumDuolingoScore']),
      minimumCambridgeEnglishScore: row['Minimum Cambridge English Score'] || row['minimumCambridgeEnglishScore'],
      otherEnglishTestsAccepted: row['Other English Tests Accepted'] || row['otherEnglishTestsAccepted'],
      greRequired: parseBoolean(row['GRE Required (Yes/No)'] || row['greRequired']),
      greScore: row['GRE Score'] || row['greScore'],
      gmatRequired: parseBoolean(row['GMAT Required (Yes/No)'] || row['gmatRequired']),
      gmatScore: row['GMAT Score'] || row['gmatScore'],
      satRequired: parseBoolean(row['SAT Required (Yes/No)'] || row['satRequired']),
      satScore: row['SAT Score'] || row['satScore'],
      actRequired: parseBoolean(row['ACT Required (Yes/No)'] || row['actRequired']),
      actScore: row['ACT Score'] || row['actScore'],
      waiverOptions: row['Waiver Options'] || row['waiverOptions'],
      partnerCourse: parseBoolean(row['Partner Course (Yes/No)'] || row['partnerCourse']),
      ftRanking2024: parseNumber(row['FT Ranking 2024'] || row['ftRanking2024']),
      acceptanceRate: parseNumber(row['Acceptance Rate'] || row['acceptanceRate']),
      domesticApplicationDeadline: row['Domestic Application Deadline'] || row['domesticApplicationDeadline'],
      internationalApplicationDeadline: row['International Application Deadline'] || row['internationalApplicationDeadline'],
      courseUrl: row['Course URL'] || row['courseUrl'],
    };
  } catch (error) {
    console.error('Error processing course row:', error);
    return null;
  }
};

module.exports = { parseCSV, processCourseRow };

