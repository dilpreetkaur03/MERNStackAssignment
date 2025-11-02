import { aiAPI } from './config';

/**
 * AI Recommendation API calls
 */

export interface RecommendationInput {
  description: string;
  preferences?: {
    topics?: string[];
    skillLevel?: string;
    duration?: string;
    budget?: number;
  };
  skillLevel?: string;
}

export interface Recommendation {
  courseName: string;
  universityName: string;
  matchScore: number;
  rationale: string;
}

export interface RecommendationResponse {
  success: boolean;
  suggestions: Recommendation[];
  mock?: boolean;
  message?: string;
}

/**
 * Get course recommendations from AI
 */
export const getRecommendations = async (
  data: RecommendationInput
): Promise<RecommendationResponse> => {
  const response = await aiAPI.post<RecommendationResponse>('/', data);
  return response.data;
};

/**
 * Check AI service status
 */
export const getAIStatus = async (): Promise<{
  success: boolean;
  geminiConfigured: boolean;
  message: string;
}> => {
  const response = await aiAPI.get('/status');
  return response.data;
};

