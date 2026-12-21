import { create } from 'zustand';
import { coursesService } from '../services/courses.service';
import type { Course } from '../types/courses.types';

const COURSES_TTL_MS = 60_000;

interface CoursesState {
    courses: Course[];
    isLoading: boolean;
    error: string | null;
    lastFetchedAt: number | null;
    fetchCourses: (force?: boolean) => Promise<void>;
}

export const useCoursesStore = create<CoursesState>((set, get) => ({
    courses: [],
    isLoading: false,
    error: null,
    lastFetchedAt: null,
    fetchCourses: async (force = false) => {
        const { courses, lastFetchedAt } = get();
        if (!force && courses.length > 0 && lastFetchedAt && Date.now() - lastFetchedAt < COURSES_TTL_MS) {
            return;
        }
        set({ isLoading: true, error: null });
        try {
            const data = await coursesService.getAvailableCourses();
            set({ courses: data, isLoading: false, lastFetchedAt: Date.now() });
        } catch (err: any) {
            set({ error: err?.message || 'Error al cargar cursos', isLoading: false });
        }
    },
}));
