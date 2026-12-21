import api from './api';
import { Course } from '../types/courses.types';

export const coursesService = {
    // For Students
    getAvailableCourses: async (): Promise<Course[]> => {
        const { data } = await api.get('/courses/available');
        const courses = data.data || [];
        return courses.map((course: any) => ({
            ...course,
            price: Number(course.price),
        }));
    },

    // For Club Owners/Admin
    getAll: async (page = 1, limit = 50): Promise<{ data: Course[]; pagination: any }> => {
        const { data } = await api.get('/courses', { params: { page, limit } });
        const courses = data.data || [];
        return {
            ...data,
            data: courses.map((course: any) => ({
                ...course,
                price: Number(course.price),
            })),
        };
    },

    create: async (payload: Partial<Course>): Promise<Course> => {
        const { data } = await api.post('/courses', payload);
        return { ...data.data, price: Number(data.data.price) };
    },

    update: async (id: string, payload: Partial<Course>): Promise<Course> => {
        const { data } = await api.patch(`/courses/${id}`, payload);
        return { ...data.data, price: Number(data.data.price) };
    },

    delete: async (id: string): Promise<void> => {
        await api.delete(`/courses/${id}`);
    },

    // Enrollments
    getEnrollments: async (params?: { courseId?: string; studentId?: string; page?: number; limit?: number }): Promise<{ data: any[]; pagination?: any }> => {
        const { data } = await api.get('/enrollments', { params });
        return data;
    },

    createEnrollment: async (payload: { courseId: string; studentId?: string }): Promise<any> => {
        const { data } = await api.post('/enrollments', payload);
        return data.data;
    },

    completeEnrollment: async (id: string): Promise<any> => {
        const { data } = await api.patch(`/enrollments/${id}/complete`);
        return data.data;
    },
};
