import { create } from 'zustand';
import { rankingService } from '../services/ranking.service';
import type { GlobalRankingItem } from '../types/ranking.types';

const RANKING_TTL_MS = 30_000;

interface RankingState {
    globalRanking: GlobalRankingItem[];
    isLoading: boolean;
    error: string | null;
    lastFetchedAt: number | null;
    fetchGlobalRanking: (page?: number, limit?: number, force?: boolean) => Promise<void>;
}

export const useRankingStore = create<RankingState>((set, get) => ({
    globalRanking: [],
    isLoading: false,
    error: null,
    lastFetchedAt: null,
    fetchGlobalRanking: async (page = 1, limit = 50, force = false) => {
        const { globalRanking, lastFetchedAt } = get();
        if (!force && globalRanking.length > 0 && lastFetchedAt && Date.now() - lastFetchedAt < RANKING_TTL_MS) {
            return;
        }
        set({ isLoading: true, error: null });
        try {
            const res = await rankingService.getGlobalRanking(page, limit);
            set({ globalRanking: res.data || [], isLoading: false, lastFetchedAt: Date.now() });
        } catch (err: any) {
            set({ error: err?.message || 'Error al cargar ranking', isLoading: false });
        }
    },
}));
