import api from './api';

export const communicationService = {
    getCampaigns: async (): Promise<{ data: any[] }> => {
        const { data } = await api.get('/communication/campaigns');
        return data;
    },

    createCampaign: async (payload: {
        title: string;
        channel: string;
        audience: string;
        message: string;
        recipientUserIds?: string[];
    }): Promise<any> => {
        const { data } = await api.post('/communication/campaigns', payload);
        return data.data;
    },

    getTemplates: async (): Promise<{ data: any[] }> => {
        const { data } = await api.get('/communication/templates');
        return data;
    },

    createTemplate: async (payload: {
        name: string;
        subject: string;
        content: string;
        category: string;
    }): Promise<any> => {
        const { data } = await api.post('/communication/templates', payload);
        return data.data;
    },

    deleteTemplate: async (id: string): Promise<void> => {
        await api.delete(`/communication/templates/${id}`);
    },
};
