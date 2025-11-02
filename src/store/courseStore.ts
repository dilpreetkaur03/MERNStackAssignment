import { create } from 'zustand';
import type { Course } from '@/lib/types';

/**
 * Course Store using Zustand
 * Manages course search state and filters
 */

interface CourseState {
  // State
  searchQuery: string;
  selectedCategory: string;
  selectedLevel: string;
  selectedUniversity: string;
  courses: Course[];
  isLoading: boolean;

  // Actions
  setSearchQuery: (query: string) => void;
  setSelectedCategory: (category: string) => void;
  setSelectedLevel: (level: string) => void;
  setSelectedUniversity: (university: string) => void;
  setCourses: (courses: Course[]) => void;
  setIsLoading: (isLoading: boolean) => void;
  clearFilters: () => void;
}

export const useCourseStore = create<CourseState>((set) => ({
  // Initial state
  searchQuery: '',
  selectedCategory: '',
  selectedLevel: '',
  selectedUniversity: '',
  courses: [],
  isLoading: false,

  // Actions
  setSearchQuery: (query) => set({ searchQuery: query }),
  setSelectedCategory: (category) => set({ selectedCategory: category }),
  setSelectedLevel: (level) => set({ selectedLevel: level }),
  setSelectedUniversity: (university) => set({ selectedUniversity: university }),
  setCourses: (courses) => set({ courses }),
  setIsLoading: (isLoading) => set({ isLoading }),
  
  clearFilters: () =>
    set({
      searchQuery: '',
      selectedCategory: '',
      selectedLevel: '',
      selectedUniversity: '',
    }),
}));

