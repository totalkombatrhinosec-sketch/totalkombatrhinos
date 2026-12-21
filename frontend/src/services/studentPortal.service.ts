import api from './api';
import { cachedFetch, invalidateCache } from '../utils/queryCache';
import type { Student } from '../types/students.types';

export const studentPortalService = {
    getMe: async (force = false): Promise<Student> => {
        return cachedFetch(
            'student:me',
            async () => {
                const { data } = await api.get('/students/me');
                return data.data;
            },
            60_000,
            force
        );
    },

    getMyClasses: async (force = false): Promise<any[]> => {
        return cachedFetch(
            'student:me:classes',
            async () => {
                const { data } = await api.get('/students/me/classes');
                return data.data || [];
            },
            60_000,
            force
        );
    },

    getMyDocuments: async (force = false): Promise<any[]> => {
        return cachedFetch(
            'student:me:documents',
            async () => {
                const { data } = await api.get('/students/me/documents');
                return data.data || [];
            },
            60_000,
            force
        );
    },

    getMyNotes: async (force = false): Promise<any[]> => {
        return cachedFetch(
            'student:me:notes',
            async () => {
                const { data } = await api.get('/students/me/notes');
                return data.data || [];
            },
            60_000,
            force
        );
    },

    getMyCertificates: async (force = false): Promise<any[]> => {
        return cachedFetch(
            'student:me:certificates',
            async () => {
                const { data } = await api.get('/certificates/my');
                return data.data || [];
            },
            60_000,
            force
        );
    },

    getMyEventParticipations: async (force = false): Promise<any[]> => {
        return cachedFetch(
            'student:me:events',
            async () => {
                const { data } = await api.get('/events/my-participations');
                return Array.isArray(data) ? data : data.data || [];
            },
            30_000,
            force
        );
    },

    registerForEvent: async (eventId: string, payload?: { role?: string; category?: string }): Promise<any> => {
        const { data } = await api.post(`/events/${eventId}/register`, payload || {});
        invalidateCache('student:me:events');
        return data;
    },

    getMyPointsHistory: async (studentId: string, force = false): Promise<any[]> => {
        return cachedFetch(
            `student:me:points:${studentId}`,
            async () => {
                const { data } = await api.get(`/points/history/${studentId}`);
                return data.data || [];
            },
            30_000,
            force
        );
    },

    uploadMyPhoto: async (file: File): Promise<{ profileImage: string }> => {
        const formData = new FormData();
        formData.append('photo', file);
        const { data } = await api.post('/students/me/photo', formData, {
            headers: { 'Content-Type': 'multipart/form-data' },
        });
        invalidateCache('student:me');
        return data.data;
    },
};
