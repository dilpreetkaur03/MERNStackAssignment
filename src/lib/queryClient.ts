import { QueryClient } from '@tanstack/react-query';

/**
 * React Query Client Configuration
 * 
 * Benefits of client-side caching with React Query:
 * 1. Automatic caching: Query results are cached automatically
 * 2. Background refetching: Stale data is refetched in the background
 * 3. Request deduplication: Multiple components requesting same data triggers single request
 * 4. Optimistic updates: UI updates before server confirms
 * 5. Automatic garbage collection: Unused cached data is removed
 * 6. Window focus refetching: Refetch data when user returns to tab
 */

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // Time before data is considered stale (5 minutes)
      staleTime: 5 * 60 * 1000,
      
      // Time before inactive queries are garbage collected (10 minutes)
      gcTime: 10 * 60 * 1000,
      
      // Retry failed requests 2 times
      retry: 2,
      
      // Refetch on window focus
      refetchOnWindowFocus: true,
      
      // Refetch on reconnect
      refetchOnReconnect: true,
      
      // Don't refetch on mount if data is fresh
      refetchOnMount: false,
    },
    mutations: {
      // Retry mutations once on failure
      retry: 1,
    },
  },
});

/**
 * Query Keys Factory
 * Centralized location for all query keys used in the application
 */
export const queryKeys = {
  // Courses
  courses: {
    all: ['courses'] as const,
    lists: () => [...queryKeys.courses.all, 'list'] as const,
    list: (filters: any) => [...queryKeys.courses.lists(), filters] as const,
    details: () => [...queryKeys.courses.all, 'detail'] as const,
    detail: (id: string) => [...queryKeys.courses.details(), id] as const,
    search: (query: string, filters: any) => [...queryKeys.courses.all, 'search', query, filters] as const,
  },
  
  // Auth
  auth: {
    user: ['auth', 'user'] as const,
    verify: ['auth', 'verify'] as const,
  },
  
  // Recommendations
  recommendations: {
    generate: (description: string) => ['recommendations', description] as const,
    status: ['recommendations', 'status'] as const,
  },
};

