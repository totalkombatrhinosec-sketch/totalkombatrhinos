import api from './api';
import { cachedFetch, invalidateCache } from '../utils/queryCache';

export const settingsService = {
    getMyClub: async (force = false): Promise<any> => {
        return cachedFetch(
            'settings:my-club',
            async () => {
                const { data } = await api.get('/clubs/my-club');
                return data.data;
            },
            60_000,
            force
        );
    },

    updateClub: async (id: string, payload: {
        name?: string;
        email?: string;
        phone?: string;
        address?: string;
        logoUrl?: string;
        monthlyFee?: number;
        enrollmentFee?: number;
        payphoneStoreId?: string;
        payphoneToken?: string;
    }): Promise<any> => {
        const { data } = await api.patch(`/clubs/${id}`, payload);
        invalidateCache('settings:my-club');
        return data.data;
    },

    uploadFile: async (file: File): Promise<string> => {
        const formData = new FormData();
        formData.append('file', file);
        const { data } = await api.post('/upload', formData, {
            headers: { 'Content-Type': 'multipart/form-data' },
        });
        return data.data.url;
    },

    getStaff: async (): Promise<any[]> => {
        const { data } = await api.get('/users/staff');
        return data.data || [];
    },

    createStaff: async (payload: {
        email: string;
        firstName: string;
        lastName: string;
        password: string;
    }): Promise<any> => {
        const { data } = await api.post('/users/staff', payload);
        return data.data;
    },

    removeStaff: async (id: string): Promise<void> => {
        await api.delete(`/users/staff/${id}`);
    },

    getSubscription: async (): Promise<any> => {
        const { data } = await api.get('/subscriptions/current');
        return data.data;
    },

    updatePlan: async (planType: 'BASIC' | 'PRO' | 'ELITE'): Promise<any> => {
        const { data } = await api.patch('/subscriptions/plan', { planType });
        return data.data;
    },
};
