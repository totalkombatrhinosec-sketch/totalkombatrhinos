import { create } from 'zustand';
import { studentsService } from '../services/students.service';
import type { Student, StudentFilters } from '../types/students.types';

const STUDENTS_TTL_MS = 30_000;

interface StudentState {
    students: Student[];
    isLoading: boolean;
    error: string | null;
    lastFetchedAt: number | null;
    lastFiltersKey: string | null;
    fetchStudents: (filters?: StudentFilters, force?: boolean) => Promise<void>;
}

export const useStudentStore = create<StudentState>((set, get) => ({
    students: [],
    isLoading: false,
    error: null,
    lastFetchedAt: null,
    lastFiltersKey: null,
    fetchStudents: async (filters = { page: 1, limit: 50 }, force = false) => {
        const filtersKey = JSON.stringify(filters);
        const { students, lastFetchedAt, lastFiltersKey } = get();
        if (
            !force &&
            students.length > 0 &&
            lastFiltersKey === filtersKey &&
            lastFetchedAt &&
            Date.now() - lastFetchedAt < STUDENTS_TTL_MS
        ) {
            return;
        }
        set({ isLoading: true, error: null });
        try {
            const res = await studentsService.getAll(filters);
            set({
                students: res.data || [],
                isLoading: false,
                lastFetchedAt: Date.now(),
                lastFiltersKey: filtersKey,
            });
        } catch (err: any) {
            set({ error: err?.message || 'Error al cargar alumnos', isLoading: false });
        }
    },
}));
