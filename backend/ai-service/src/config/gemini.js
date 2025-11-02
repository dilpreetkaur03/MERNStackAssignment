const { GoogleGenerativeAI } = require('@google/generative-ai');

/**
 * Initialize Google Gemini AI
 * Note: In production, ensure GEMINI_API_KEY is set in environment variables
 */
let genAI = null;
let model = null;

const initializeGemini = () => {
  try {
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey || apiKey === 'your_gemini_api_key_here') {
      console.warn('⚠️  GEMINI_API_KEY not configured - AI recommendations will use mock data');
      return false;
    }

    genAI = new GoogleGenerativeAI(apiKey);
    model = genAI.getGenerativeModel({ model: 'gemini-pro' });
    
    console.log('✅ Google Gemini AI initialized');
    return true;
  } catch (error) {
    console.error('❌ Failed to initialize Gemini AI:', error.message);
    return false;
  }
};

/**
 * Get the Gemini model instance
 */
const getModel = () => {
  return model;
};

/**
 * Check if Gemini is initialized and ready
 */
const isGeminiReady = () => {
  return model !== null;
};

module.exports = {
  initializeGemini,
  getModel,
  isGeminiReady,
};

