import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import * as authAPI from '@/lib/api/auth';

/**
 * Authentication Store using Zustand
 * Manages user authentication state and provides login/logout methods
 */

interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: string;
}

interface AuthState {
  // State
  isAuthenticated: boolean;
  user: AdminUser | null;
  token: string | null;
  isLoading: boolean;
  error: string | null;

  // Actions
  login: (email: string, password: string) => Promise<void>;
  signup: (name: string, email: string, password: string) => Promise<void>;
  logout: () => void;
  verifyToken: () => Promise<boolean>;
  clearError: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      // Initial state
      isAuthenticated: false,
      user: null,
      token: null,
      isLoading: false,
      error: null,

      // Login action
      login: async (email: string, password: string) => {
        set({ isLoading: true, error: null });
        try {
          const response = await authAPI.login({ email, password });
          
          // Store token in localStorage
          if (typeof window !== 'undefined') {
            localStorage.setItem('authToken', response.token);
          }

          set({
            isAuthenticated: true,
            user: response.admin,
            token: response.token,
            isLoading: false,
            error: null,
          });
        } catch (error: any) {
          const errorMessage = error.response?.data?.message || 'Login failed';
          set({
            isAuthenticated: false,
            user: null,
            token: null,
            isLoading: false,
            error: errorMessage,
          });
          throw error;
        }
      },

      // Signup action
      signup: async (name: string, email: string, password: string) => {
        set({ isLoading: true, error: null });
        try {
          const response = await authAPI.signup({ name, email, password });
          
          // Store token in localStorage
          if (typeof window !== 'undefined') {
            localStorage.setItem('authToken', response.token);
          }

          set({
            isAuthenticated: true,
            user: response.admin,
            token: response.token,
            isLoading: false,
            error: null,
          });
        } catch (error: any) {
          const errorMessage = error.response?.data?.message || 'Signup failed';
          set({
            isAuthenticated: false,
            user: null,
            token: null,
            isLoading: false,
            error: errorMessage,
          });
          throw error;
        }
      },

      // Logout action
      logout: () => {
        if (typeof window !== 'undefined') {
          localStorage.removeItem('authToken');
        }
        
        set({
          isAuthenticated: false,
          user: null,
          token: null,
          error: null,
        });
      },

      // Verify token action
      verifyToken: async () => {
        const token = get().token;
        
        if (!token) {
          set({ isAuthenticated: false, user: null });
          return false;
        }

        try {
          const response = await authAPI.verifyToken();
          set({
            isAuthenticated: true,
            user: response.admin,
          });
          return true;
        } catch (error) {
          set({
            isAuthenticated: false,
            user: null,
            token: null,
          });
          if (typeof window !== 'undefined') {
            localStorage.removeItem('authToken');
          }
          return false;
        }
      },

      // Clear error action
      clearError: () => set({ error: null }),
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({
        isAuthenticated: state.isAuthenticated,
        user: state.user,
        token: state.token,
      }),
    }
  )
);

