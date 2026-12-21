import api from './api';
import type { BeltPromotion, Exam, ExamStatus } from '../types/taekwondo.types';

export interface Instructor {
    id: string;
    name: string;
    degree: string;
    photo: string;
    status: string;
}

export const taekwondoService = {
    // Promotions
    getPromotions: async (studentId?: string): Promise<{ data: BeltPromotion[] }> => {
        const { data } = await api.get('/taekwondo/promotions', { params: { studentId } });
        return data;
    },

    createPromotion: async (payload: { studentId: string; toBeltName: string; date: string; notes?: string }): Promise<BeltPromotion> => {
        const { data } = await api.post('/taekwondo/promotions', payload);
        return data.data;
    },

    // Exams
    getExams: async (studentId?: string): Promise<{ data: any[] }> => {
        const { data } = await api.get('/taekwondo/exams', { params: { studentId } });
        return data;
    },

    getExamById: async (id: string): Promise<{ data: any }> => {
        const { data } = await api.get(`/taekwondo/exams/${id}`);
        return data;
    },

    createExam: async (payload: { 
        studentId: string; 
        targetBeltId: string; 
        date: string; 
        status?: ExamStatus;
        score?: number;
        evaluator?: string;
        notes?: string;
    }): Promise<Exam> => {
        const { data } = await api.post('/taekwondo/exams', payload);
        return data.data;
    },

    updateExam: async (id: string, payload: {
        status?: string;
        score?: number;
        evaluator?: string;
        notes?: string;
    }): Promise<Exam> => {
        const { data } = await api.patch(`/taekwondo/exams/${id}`, payload);
        return data.data;
    },

    deleteExam: async (id: string): Promise<void> => {
        await api.delete(`/taekwondo/exams/${id}`);
    },

    // Certificates
    getCertificates: async (): Promise<{ data: any[] }> => {
        const { data } = await api.get('/certificates');
        return data;
    },

    verifyCertificate: async (code: string): Promise<any> => {
        const { data } = await api.get(`/certificates/verify/${code}`);
        return data;
    },

    // Instructors
    getInstructors: async (): Promise<{ data: Instructor[] }> => {
        const { data } = await api.get('/taekwondo/instructors');
        return data;
    },

    createInstructor: async (payload: Partial<Instructor>): Promise<{ data: Instructor }> => {
        const { data } = await api.post('/taekwondo/instructors', payload);
        return data;
    },

    updateInstructor: async (id: string, payload: Partial<Instructor>): Promise<{ data: Instructor }> => {
        const { data } = await api.put(`/taekwondo/instructors/${id}`, payload);
        return data;
    },

    deleteInstructor: async (id: string): Promise<void> => {
        await api.delete(`/taekwondo/instructors/${id}`);
    },
};
