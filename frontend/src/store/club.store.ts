import { create } from 'zustand';
import { settingsService } from '../services/settings.service';

const CLUB_TTL_MS = 60_000;

interface ClubState {
    clubDetails: any | null;
    isLoading: boolean;
    error: string | null;
    lastFetchedAt: number | null;
    fetchClubDetails: (force?: boolean) => Promise<void>;
}

export const useClubStore = create<ClubState>((set, get) => ({
    clubDetails: null,
    isLoading: false,
    error: null,
    lastFetchedAt: null,
    fetchClubDetails: async (force = false) => {
        const { clubDetails, lastFetchedAt } = get();
        if (!force && clubDetails && lastFetchedAt && Date.now() - lastFetchedAt < CLUB_TTL_MS) {
            return;
        }
        set({ isLoading: true, error: null });
        try {
            const data = await settingsService.getMyClub();
            set({ clubDetails: data, isLoading: false, lastFetchedAt: Date.now() });
        } catch (err: any) {
            set({ error: err?.message || 'Error al cargar el club', isLoading: false });
        }
    },
}));
