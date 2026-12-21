import api from './api';
import { GlobalRankingItem, ClubRankingItem, StudentRankingItem } from '../types/ranking.types';

export const rankingService = {
    getGlobalRanking: async (page = 1, limit = 10): Promise<{ data: GlobalRankingItem[], pagination: any }> => {
        const response = await api.get('/ranking/global', { params: { page, limit } });
        return response.data;
    },

    getTopClubsRanking: async (page = 1, limit = 10): Promise<{ data: ClubRankingItem[], pagination: any }> => {
        const response = await api.get('/ranking/clubs', { params: { page, limit } });
        return response.data;
    },

    getMyClubRanking: async (page = 1, limit = 10): Promise<{ data: StudentRankingItem[], pagination: any }> => {
        const response = await api.get('/ranking/club', { params: { page, limit } });
        return response.data;
    }
};
