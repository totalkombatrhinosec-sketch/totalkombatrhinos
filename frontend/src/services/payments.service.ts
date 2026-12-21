import api from './api';
import type { Payment, PaymentStatus } from '../types/payments.types';

export const paymentsService = {
    // Para el Club Admin (ver todos los pagos)
    getAll: async (params?: {
        studentId?: string;
        status?: PaymentStatus;
        page?: number;
        limit?: number;
    }): Promise<{ data: Payment[]; pagination: any }> => {
        const { data } = await api.get('/payments', { params });
        return data;
    },

    // Pagos de un alumno específico
    getByStudent: async (studentId: string, page = 1, limit = 20): Promise<{ data: Payment[]; pagination: any }> => {
        const { data } = await api.get('/payments', { params: { studentId, page, limit } });
        return data;
    },

    // Crear un cobro
    create: async (payload: {
        studentId: string;
        amount: number;
        concept: string;
        dueDate: string;
    }): Promise<Payment> => {
        const { data } = await api.post('/payments', payload);
        return data.data;
    },

    // Marcar como pagado
    markAsPaid: async (id: string, method?: string): Promise<Payment> => {
        const { data } = await api.patch(`/payments/${id}/pay`, { method });
        return data.data;
    },

    // Pagos vencidos
    getOverdue: async (page = 1, limit = 10): Promise<{ data: Payment[]; pagination: any }> => {
        const { data } = await api.get('/payments/overdue', { params: { page, limit } });
        return data;
    },

    // Resumen financiero (analytics)
    getSummary: async (): Promise<any> => {
        const { data } = await api.get('/analytics/payments');
        return data.data;
    },
};
