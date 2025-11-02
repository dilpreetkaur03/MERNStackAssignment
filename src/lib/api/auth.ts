import { authAPI } from './config';

/**
 * Authentication API calls
 */

export interface SignupData {
  name: string;
  email: string;
  password: string;
  role?: 'admin' | 'super_admin';
}

export interface LoginData {
  email: string;
  password: string;
}

export interface AuthResponse {
  success: boolean;
  token: string;
  admin: {
    id: string;
    name: string;
    email: string;
    role: string;
  };
}

/**
 * Admin signup
 */
export const signup = async (data: SignupData): Promise<AuthResponse> => {
  const response = await authAPI.post<AuthResponse>('/signup', data);
  return response.data;
};

/**
 * Admin login
 */
export const login = async (data: LoginData): Promise<AuthResponse> => {
  const response = await authAPI.post<AuthResponse>('/login', data);
  return response.data;
};

/**
 * Verify JWT token
 */
export const verifyToken = async (): Promise<{
  success: boolean;
  admin: {
    id: string;
    name: string;
    email: string;
    role: string;
  };
}> => {
  const response = await authAPI.get('/verify');
  return response.data;
};

/**
 * Get current admin user
 */
export const getMe = async () => {
  const response = await authAPI.get('/me');
  return response.data;
};

/**
 * Test protected route
 */
export const testAdminRoute = async () => {
  const response = await authAPI.get('/admin-only');
  return response.data;
};

