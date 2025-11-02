import { courseAPI } from './config';
import type { Course } from '../types';

/**
 * Course API calls
 */

export interface CoursesResponse {
  success: boolean;
  courses: Course[];
  total: number;
  page: number;
  totalPages: number;
  cached?: boolean;
}

export interface SearchParams {
  query?: string;
  category?: string;
  instructor?: string;
  courseLevel?: string;
  page?: number;
  limit?: number;
}

export interface UploadResponse {
  success: boolean;
  message: string;
  count: number;
  data: Course[];
}

/**
 * Upload CSV file with course data
 */
export const uploadCourses = async (file: File): Promise<UploadResponse> => {
  const formData = new FormData();
  formData.append('file', file);

  const response = await courseAPI.post<UploadResponse>('/upload', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });

  return response.data;
};

/**
 * Search courses using Elasticsearch
 */
export const searchCourses = async (params: SearchParams): Promise<CoursesResponse> => {
  const response = await courseAPI.get<CoursesResponse>('/search', {
    params,
  });
  return response.data;
};

/**
 * Get all courses with pagination
 */
export const getAllCourses = async (params: {
  page?: number;
  limit?: number;
  courseLevel?: string;
  universityCode?: string;
}): Promise<CoursesResponse> => {
  const response = await courseAPI.get<CoursesResponse>('/', {
    params,
  });
  return response.data;
};

/**
 * Get single course by ID
 */
export const getCourseById = async (id: string): Promise<{
  success: boolean;
  data: Course;
  cached?: boolean;
}> => {
  const response = await courseAPI.get(`/${id}`);
  return response.data;
};

/**
 * Delete a course
 */
export const deleteCourse = async (id: string): Promise<{
  success: boolean;
  message: string;
}> => {
  const response = await courseAPI.delete(`/${id}`);
  return response.data;
};

