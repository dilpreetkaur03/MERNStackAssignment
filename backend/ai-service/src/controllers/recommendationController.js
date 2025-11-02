const { validationResult } = require('express-validator');
const { getModel, isGeminiReady } = require('../config/gemini');
const { generateMockRecommendations } = require('../utils/mockRecommendations');

/**
 * @desc    Generate course recommendations using Gemini AI
 * @route   POST /api/recommendations
 * @access  Public
 */
exports.getRecommendations = async (req, res) => {
  // Validate request
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      errors: errors.array(),
    });
  }

  try {
    const { description, preferences, skillLevel } = req.body;

    // Check if description is provided
    if (!description || description.trim() === '') {
      return res.status(400).json({
        success: false,
        message: 'Description is required for generating recommendations',
      });
    }

    // Check if Gemini AI is ready
    if (!isGeminiReady()) {
      console.log('Using mock recommendations (Gemini API not configured)');
      const mockRecommendations = generateMockRecommendations(description, preferences);
      
      return res.status(200).json({
        success: true,
        mock: true,
        message: 'Recommendations generated using mock data (Gemini API not configured)',
        suggestions: mockRecommendations,
      });
    }

    // Generate recommendations using Gemini AI
    const model = getModel();

    // Construct prompt for Gemini
    const prompt = `You are an expert academic advisor specializing in course recommendations.

Student Description: ${description}
${preferences ? `Preferences: ${JSON.stringify(preferences)}` : ''}
${skillLevel ? `Skill Level: ${skillLevel}` : ''}

Based on this information, recommend 4 relevant courses or programs of study. For each recommendation, provide:
1. Course Name (specific and realistic)
2. University Name (can be well-known or fictional)
3. Match Score (0-100, how well it matches the student's profile)
4. Rationale (brief explanation of why this is a good match)

Format your response as a JSON array with objects containing: courseName, universityName, matchScore, rationale

Example format:
[
  {
    "courseName": "Bachelor of Science in Computer Science",
    "universityName": "Tech University",
    "matchScore": 95,
    "rationale": "Perfect match for your coding interests..."
  }
]

Provide ONLY the JSON array, no additional text.`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();

    // Parse the AI response
    let suggestions;
    try {
      // Try to extract JSON from the response
      const jsonMatch = text.match(/\[[\s\S]*\]/);
      if (jsonMatch) {
        suggestions = JSON.parse(jsonMatch[0]);
      } else {
        // Fallback to mock if parsing fails
        console.warn('Could not parse Gemini response, using mock data');
        suggestions = generateMockRecommendations(description, preferences);
      }
    } catch (parseError) {
      console.error('Error parsing Gemini response:', parseError.message);
      suggestions = generateMockRecommendations(description, preferences);
    }

    // Validate and clean suggestions
    suggestions = suggestions.map(s => ({
      courseName: s.courseName || 'Unknown Course',
      universityName: s.universityName || 'Unknown University',
      matchScore: Math.min(100, Math.max(0, parseInt(s.matchScore) || 70)),
      rationale: s.rationale || 'Good match based on your profile.',
    }));

    res.status(200).json({
      success: true,
      mock: false,
      suggestions,
    });
  } catch (error) {
    console.error('Recommendation generation error:', error);
    
    // Fallback to mock recommendations on error
    try {
      const mockRecommendations = generateMockRecommendations(
        req.body.description || '',
        req.body.preferences
      );
      
      res.status(200).json({
        success: true,
        mock: true,
        message: 'Using fallback recommendations due to AI service error',
        suggestions: mockRecommendations,
      });
    } catch (fallbackError) {
      res.status(500).json({
        success: false,
        message: 'Error generating recommendations',
        error: error.message,
      });
    }
  }
};

/**
 * @desc    Health check for AI service
 * @route   GET /api/recommendations/status
 * @access  Public
 */
exports.getStatus = async (req, res) => {
  res.status(200).json({
    success: true,
    geminiConfigured: isGeminiReady(),
    message: isGeminiReady() 
      ? 'Gemini AI is configured and ready' 
      : 'Using mock recommendations (Gemini API not configured)',
  });
};

