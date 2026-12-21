import { create } from 'zustand';

interface UiState {
    isGlobalLoading: boolean;
    pendingRequests: number;
    isSidebarOpen: boolean;

    // Actions
    setGlobalLoading: (loading: boolean) => void;
    incrementLoading: () => void;
    decrementLoading: () => void;
    toggleSidebar: () => void;
    setSidebarOpen: (open: boolean) => void;
}

export const useUiStore = create<UiState>((set) => ({
    isGlobalLoading: false,
    pendingRequests: 0,
    isSidebarOpen: false,

    setGlobalLoading: (loading: boolean) =>
        set({ isGlobalLoading: loading, pendingRequests: loading ? 1 : 0 }),
    incrementLoading: () =>
        set((state) => {
            const next = state.pendingRequests + 1;
            return { pendingRequests: next, isGlobalLoading: next > 0 };
        }),
    decrementLoading: () =>
        set((state) => {
            const next = Math.max(0, state.pendingRequests - 1);
            return { pendingRequests: next, isGlobalLoading: next > 0 };
        }),
    toggleSidebar: () => set((state) => ({ isSidebarOpen: !state.isSidebarOpen })),
    setSidebarOpen: (open: boolean) => set({ isSidebarOpen: open }),
}));
