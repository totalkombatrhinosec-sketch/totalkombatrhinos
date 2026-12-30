import { create } from 'zustand';
import { settingsService } from '../services/settings.service';
import api from '../services/api';

const CLUB_TTL_MS = 60_000;
const BRANDING_CACHE_KEY = 'tkd_club_branding';

const readCachedBranding = (): any | null => {
    try {
        const raw = localStorage.getItem(BRANDING_CACHE_KEY);
        return raw ? JSON.parse(raw) : null;
    } catch {
        return null;
    }
};

interface ClubState {
    clubDetails: any | null;
    isLoading: boolean;
    error: string | null;
    lastFetchedAt: number | null;
    fetchClubDetails: (force?: boolean) => Promise<void>;
    fetchPublicBranding: () => Promise<void>;
}

export const useClubStore = create<ClubState>((set, get) => ({
    clubDetails: readCachedBranding(),
    isLoading: false,
    error: null,
    lastFetchedAt: null,
    fetchPublicBranding: async () => {
        try {
            const { data } = await api.get('/clubs/public-branding');
            const branding = data?.data;
            if (branding) {
                try {
                    localStorage.setItem(
                        BRANDING_CACHE_KEY,
                        JSON.stringify({ name: branding.name, logoUrl: branding.logoUrl })
                    );
                } catch {
                    // ignore storage quota errors
                }
                set((state) => ({
                    clubDetails: state.clubDetails
                        ? { ...state.clubDetails, name: branding.name, logoUrl: branding.logoUrl }
                        : branding,
                }));
            }
        } catch {
            // keep cached branding on offline/public error
        }
    },
    fetchClubDetails: async (force = false) => {
        const { clubDetails, lastFetchedAt } = get();
        if (!force && clubDetails && lastFetchedAt && Date.now() - lastFetchedAt < CLUB_TTL_MS) {
            return;
        }
        set({ isLoading: true, error: null });
        try {
            const data = await settingsService.getMyClub();
            try {
                if (data) {
                    localStorage.setItem(
                        BRANDING_CACHE_KEY,
                        JSON.stringify({ id: data.id, name: data.name, logoUrl: data.logoUrl })
                    );
                }
            } catch {
                // ignore storage quota errors
            }
            set({ clubDetails: data, isLoading: false, lastFetchedAt: Date.now() });
        } catch (err: any) {
            set({ error: err?.message || 'Error al cargar el club', isLoading: false });
        }
    },
}));
