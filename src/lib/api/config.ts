import axios from 'axios';

/**
 * API Configuration
 * Base URLs for all microservices
 */

// Microservice base URLs - configure based on environment
export const API_BASE_URLS = {
  auth: process.env.NEXT_PUBLIC_AUTH_SERVICE_URL || 'http://localhost:5001',
  courses: process.env.NEXT_PUBLIC_COURSE_SERVICE_URL || 'http://localhost:5002',
  ai: process.env.NEXT_PUBLIC_AI_SERVICE_URL || 'http://localhost:5003',
};

/**
 * Create axios instance for Auth Service
 */
export const authAPI = axios.create({
  baseURL: `${API_BASE_URLS.auth}/api/auth`,
  headers: {
    'Content-Type': 'application/json',
  },
});

/**
 * Create axios instance for Course Service
 */
export const courseAPI = axios.create({
  baseURL: `${API_BASE_URLS.courses}/api/courses`,
  headers: {
    'Content-Type': 'application/json',
  },
});

/**
 * Create axios instance for AI Service
 */
export const aiAPI = axios.create({
  baseURL: `${API_BASE_URLS.ai}/api/recommendations`,
  headers: {
    'Content-Type': 'application/json',
  },
});

/**
 * Request interceptor to add auth token to requests
 */
const addAuthInterceptor = (axiosInstance: typeof axios) => {
  axiosInstance.interceptors.request.use(
    (config) => {
      // Get token from localStorage
      const token = typeof window !== 'undefined' ? localStorage.getItem('authToken') : null;
      
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      
      return config;
    },
    (error) => {
      return Promise.reject(error);
    }
  );
};

/**
 * Response interceptor for error handling
 */
const addErrorInterceptor = (axiosInstance: typeof axios) => {
  axiosInstance.interceptors.response.use(
    (response) => response,
    (error) => {
      if (error.response) {
        // The request was made and the server responded with a status code
        // that falls out of the range of 2xx
        console.error('API Error:', error.response.data);
        
        // Handle 401 Unauthorized
        if (error.response.status === 401) {
          if (typeof window !== 'undefined') {
            localStorage.removeItem('authToken');
            localStorage.removeItem('adminUser');
            // Optionally redirect to login
            // window.location.href = '/admin/login';
          }
        }
      } else if (error.request) {
        // The request was made but no response was received
        console.error('Network Error:', error.request);
      } else {
        // Something happened in setting up the request that triggered an Error
        console.error('Error:', error.message);
      }
      
      return Promise.reject(error);
    }
  );
};

// Add interceptors to all API instances
addAuthInterceptor(authAPI);
addAuthInterceptor(courseAPI);
addAuthInterceptor(aiAPI);

addErrorInterceptor(authAPI);
addErrorInterceptor(courseAPI);
addErrorInterceptor(aiAPI);

