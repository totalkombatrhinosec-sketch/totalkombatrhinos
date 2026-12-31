import api from './api';
import type { Student, StudentFilters, StudentStatus } from '../types/students.types';

export interface StudentDocument {
    id: string;
    studentId: string;
    title: string;
    fileName: string;
    fileSize: number;
    mimeType: string;
    uploadedAt: string;
}

export interface StudentClassGroup {
    id: string;
    studentId: string;
    classGroupId: string;
    status: string;
    enrolledAt: string;
    classGroup?: any; // The fully joined classGroup
}

export const studentsService = {
    getAll: async (filters: StudentFilters = {}): Promise<{ data: Student[]; pagination: any }> => {
        const { data } = await api.get('/students', { params: filters });
        return data;
    },

    getById: async (id: string): Promise<Student> => {
        const { data } = await api.get(`/students/${id}`);
        return data.data;
    },

    getByCustomId: async (customId: string): Promise<Student> => {
        const { data } = await api.get(`/students/custom-id/${customId}`);
        return data.data;
    },

    create: async (payload: Partial<Student>): Promise<Student> => {
        const { data } = await api.post('/students', payload);
        return data.data;
    },

    update: async (id: string, payload: Partial<Student>): Promise<Student> => {
        const { data } = await api.patch(`/students/${id}`, payload);
        return data.data;
    },

    changeStatus: async (id: string, status: StudentStatus): Promise<Student> => {
        const { data } = await api.patch(`/students/${id}/status`, { status });
        return data.data;
    },

    getDeleteCheck: async (id: string): Promise<{
        canDelete: boolean;
        totalRecords: number;
        dependencies: { key: string; label: string; count: number }[];
    }> => {
        const { data } = await api.get(`/students/${id}/delete-check`);
        return data.data;
    },

    delete: async (id: string, password?: string): Promise<void> => {
        await api.delete(`/students/${id}`, { data: { password } });
    },

    // --- DOCUMENTS ---
    getDocuments: async (studentId: string): Promise<StudentDocument[]> => {
        const { data } = await api.get(`/students/${studentId}/documents`);
        return data.data;
    },

    uploadDocument: async (studentId: string, title: string, file: File): Promise<StudentDocument> => {
        const formData = new FormData();
        formData.append('title', title);
        formData.append('file', file);

        const { data } = await api.post(`/students/${studentId}/documents`, formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        });
        return data.data;
    },

    deleteDocument: async (studentId: string, docId: string): Promise<void> => {
        await api.delete(`/students/${studentId}/documents/${docId}`);
    },

    // --- CLASSES / GROUPS ---
    getClasses: async (studentId: string): Promise<StudentClassGroup[]> => {
        const { data } = await api.get(`/students/${studentId}/classes`);
        return data.data;
    },

    assignClass: async (studentId: string, classGroupId: string): Promise<StudentClassGroup> => {
        const { data } = await api.post(`/students/${studentId}/classes`, { classGroupId });
        return data.data;
    },

    removeClass: async (studentId: string, classId: string): Promise<void> => {
        await api.delete(`/students/${studentId}/classes/${classId}`);
    },

    // --- SUMMARY ---
    getSummary: async (): Promise<{ total: number; active: number; inactive: number; trial: number }> => {
        const { data } = await api.get('/students/summary');
        return data.data;
    },

    // --- NOTES ---
    getNotes: async (studentId: string, category?: string): Promise<any[]> => {
        const { data } = await api.get(`/students/${studentId}/notes`, {
            params: category && category !== 'Todas' ? { category } : undefined,
        });
        return data.data;
    },

    createNote: async (studentId: string, payload: { category: string; content: string; isPinned?: boolean }): Promise<any> => {
        const { data } = await api.post(`/students/${studentId}/notes`, payload);
        return data.data;
    },

    updateNote: async (studentId: string, noteId: string, payload: { category?: string; content?: string; isPinned?: boolean }): Promise<any> => {
        const { data } = await api.patch(`/students/${studentId}/notes/${noteId}`, payload);
        return data.data;
    },

    deleteNote: async (studentId: string, noteId: string): Promise<void> => {
        await api.delete(`/students/${studentId}/notes/${noteId}`);
    },

    importStudents: async (students: any[]): Promise<{ createdCount: number; skippedCount: number; errors: any[] }> => {
        const { data } = await api.post('/students/import', { students });
        return data.data;
    },

    updateCredentials: async (
        studentId: string,
        payload: { email?: string; password?: string; portalAccess?: boolean }
    ): Promise<{ studentId: string; customId: string; email: string; portalAccess: boolean }> => {
        const { data } = await api.patch(`/students/${studentId}/credentials`, payload);
        return data.data;
    },

    uploadPhoto: async (studentId: string, file: File): Promise<{ profileImage: string }> => {
        const formData = new FormData();
        formData.append('photo', file);
        const { data } = await api.post(`/students/${studentId}/photo`, formData, {
            headers: { 'Content-Type': 'multipart/form-data' },
        });
        return data.data;
    },
};
