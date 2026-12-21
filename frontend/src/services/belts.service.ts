import api from './api';

export interface Belt {
    id: string;
    name: string;
    order: number;
    color: string;
    secondaryColor?: string;
    level: string;
    reqs: string;
    kup: string;
    clubId: string;
    createdAt: string;
}

export const beltsService = {
    getAll: async (): Promise<{ data: Belt[] }> => {
        const { data } = await api.get('/belts');
        return data;
    },

    create: async (payload: Partial<Belt>): Promise<{ data: Belt }> => {
        const { data } = await api.post('/belts', payload);
        return data;
    },

    update: async (id: string, payload: Partial<Belt>): Promise<{ data: Belt }> => {
        const { data } = await api.patch(`/belts/${id}`, payload);
        return data;
    },

    delete: async (id: string): Promise<void> => {
        await api.delete(`/belts/${id}`);
    }
};
