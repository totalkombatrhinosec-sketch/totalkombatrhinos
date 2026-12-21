import api from './api';

export interface NotificationItem {
    id: string;
    title: string;
    message: string;
    type: string;
    isRead: boolean;
    createdAt: string;
}

export const notificationsService = {
    getAll: async (page = 1, limit = 10): Promise<{ notifications: NotificationItem[]; total: number }> => {
        const { data } = await api.get('/notifications', { params: { page, limit } });
        return data;
    },

    markAsRead: async (id: string): Promise<void> => {
        await api.patch(`/notifications/${id}/read`);
    },

    markAllAsRead: async (): Promise<void> => {
        await api.patch('/notifications/read-all');
    },
};
