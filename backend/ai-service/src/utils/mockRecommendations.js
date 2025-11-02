/**
 * Mock recommendations for when Gemini API is not configured
 * This allows the system to function during development/assessment
 */

const generateMockRecommendations = (description, preferences) => {
  // Parse the description to determine what type of courses to recommend
  const descLower = description.toLowerCase();
  
  const recommendations = [];

  // AI/Computer Science related
  if (descLower.includes('ai') || descLower.includes('artificial intelligence') || 
      descLower.includes('computer') || descLower.includes('coding') || descLower.includes('programming')) {
    recommendations.push({
      courseName: 'Bachelor of Science in Computer Science - AI Specialization',
      universityName: 'Innovate University',
      matchScore: 95,
      rationale: 'Perfect match for your interest in artificial intelligence and programming. This program offers comprehensive coverage of AI fundamentals, machine learning, and practical coding skills.',
    });
    recommendations.push({
      courseName: 'Master of Science in Artificial Intelligence',
      universityName: 'Tech Institute of Advanced Studies',
      matchScore: 88,
      rationale: 'Advanced program focusing specifically on AI technologies including neural networks, deep learning, and natural language processing.',
    });
  }

  // Business/Analytics related
  if (descLower.includes('business') || descLower.includes('analytics') || 
      descLower.includes('data') || descLower.includes('management')) {
    recommendations.push({
      courseName: 'Master of Business Analytics',
      universityName: 'Innovate University',
      matchScore: 92,
      rationale: 'Combines business strategy with data analytics. Learn to drive business decisions using statistical methods and machine learning.',
    });
    recommendations.push({
      courseName: 'MBA with Data Science Concentration',
      universityName: 'Global Business School',
      matchScore: 85,
      rationale: 'Perfect blend of business management and data science skills for modern business leaders.',
    });
  }

  // Arts/Creative related
  if (descLower.includes('art') || descLower.includes('design') || 
      descLower.includes('creative') || descLower.includes('painting') || descLower.includes('visual')) {
    recommendations.push({
      courseName: 'Bachelor of Fine Arts - Painting',
      universityName: 'Global Arts College',
      matchScore: 90,
      rationale: 'Studio-based program that nurtures artistic expression and contemporary art practice with emphasis on painting techniques.',
    });
    recommendations.push({
      courseName: 'Master of Arts in Digital Design',
      universityName: 'Creative Arts Institute',
      matchScore: 87,
      rationale: 'Innovative program combining traditional art with digital tools and modern design methodologies.',
    });
  }

  // Literature/Humanities related
  if (descLower.includes('literature') || descLower.includes('writing') || 
      descLower.includes('english') || descLower.includes('humanities')) {
    recommendations.push({
      courseName: 'Master of Arts in Modern Literature',
      universityName: 'Global Arts College',
      matchScore: 93,
      rationale: 'Deep dive into 20th and 21st century literature with focus on critical analysis and scholarly research.',
    });
  }

  // Engineering related
  if (descLower.includes('engineering') || descLower.includes('robot') || 
      descLower.includes('mechanical') || descLower.includes('electrical')) {
    recommendations.push({
      courseName: 'Bachelor of Engineering - Robotics',
      universityName: 'Tech Institute of Engineering',
      matchScore: 94,
      rationale: 'Hands-on robotics program covering mechanical design, control systems, and AI integration for autonomous systems.',
    });
  }

  // If no specific matches, provide general recommendations
  if (recommendations.length === 0) {
    recommendations.push({
      courseName: 'Bachelor of Science in Computer Science',
      universityName: 'Innovate University',
      matchScore: 75,
      rationale: 'Versatile program that opens doors to multiple career paths in technology and innovation.',
    });
    recommendations.push({
      courseName: 'Master of Business Administration',
      universityName: 'Global Business School',
      matchScore: 72,
      rationale: 'Comprehensive business program suitable for various professional backgrounds and career goals.',
    });
    recommendations.push({
      courseName: 'Bachelor of Arts in Liberal Studies',
      universityName: 'Liberal Arts College',
      matchScore: 70,
      rationale: 'Broad-based education that develops critical thinking and adaptable skills across disciplines.',
    });
  }

  // Limit to top 4 recommendations
  return recommendations.slice(0, 4);
};

module.exports = { generateMockRecommendations };

