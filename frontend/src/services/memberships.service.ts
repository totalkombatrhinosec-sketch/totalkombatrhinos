import api from './api';

export interface MembershipPlan {
    id: string;
    name: string;
    price: number;
    billingCycle: string;
    benefits: string[];
    isActive: boolean;
}

export interface StudentMembership {
    id: string;
    studentId: string;
    planId: string;
    plan: MembershipPlan;
    startDate: string;
    endDate: string | null;
    status: 'ACTIVO' | 'PAUSADO' | 'FINALIZADO';
}

export const membershipsService = {
    // Planes (Catálogo global)
    getPlans: async (): Promise<{ data: MembershipPlan[] }> => {
        const { data } = await api.get('/taekwondo/membership-plans');
        return data;
    },

    createPlan: async (payload: Partial<MembershipPlan>): Promise<{ data: MembershipPlan }> => {
        const { data } = await api.post('/taekwondo/membership-plans', payload);
        return data;
    },

    updatePlan: async (id: string, payload: Partial<MembershipPlan>): Promise<{ data: MembershipPlan }> => {
        const { data } = await api.put(`/taekwondo/membership-plans/${id}`, payload);
        return data;
    },

    deletePlan: async (id: string): Promise<void> => {
        await api.delete(`/taekwondo/membership-plans/${id}`);
    },

    // Membresías de estudiantes
    getStudentMemberships: async (studentId?: string): Promise<{ data: StudentMembership[] }> => {
        const { data } = await api.get(`/taekwondo/student-memberships`, {
            params: studentId ? { studentId } : undefined,
        });
        return data;
    },

    assignPlan: async (payload: { studentId: string; planId: string; startDate?: string }): Promise<{ data: StudentMembership }> => {
        const { data } = await api.post('/taekwondo/student-memberships', payload);
        return data;
    },

    updateStatus: async (id: string, status: 'ACTIVO' | 'PAUSADO' | 'FINALIZADO'): Promise<{ data: StudentMembership }> => {
        const { data } = await api.patch(`/taekwondo/student-memberships/${id}/status`, { status });
        return data;
    }
};
