import axios from 'axios';
import { useAuthStore } from '../store/auth.store';
import { useUiStore } from '../store/ui.store';
import { getAuthPortal, getPortalTokenKey } from '../utils/authPortal';
import { normalizePersonNamesInPayload } from '../utils/formatName';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';

const api = axios.create({
    baseURL: API_URL,
    timeout: 20000,
    withCredentials: true,
    headers: {
        'Content-Type': 'application/json',
    },
});

// ─── REQUEST INTERCEPTOR ─────────────────────────────────────
api.interceptors.request.use(
    (config) => {
        const method = (config.method || 'get').toLowerCase();
        if (method !== 'get') {
            (config as any)._trackedLoading = true;
            useUiStore.getState().incrementLoading();
        }

        const portal = getAuthPortal();
        const state = useAuthStore.getState();
        const accessToken =
            state.sessions[portal]?.accessToken ||
            localStorage.getItem(getPortalTokenKey(portal));
        if (accessToken) {
            config.headers.Authorization = `Bearer ${accessToken}`;
        }
        return config;
    },
    (error) => {
        if ((error?.config as any)?._trackedLoading) {
            useUiStore.getState().decrementLoading();
        }
        return Promise.reject(error);
    }
);

// ─── RESPONSE INTERCEPTOR ────────────────────────────────────
let isRefreshing = false;
let failedQueue: Array<{
    resolve: (value: unknown) => void;
    reject: (reason: unknown) => void;
}> = [];

const processQueue = (error: unknown, token: string | null = null) => {
    failedQueue.forEach((prom) => {
        if (error) {
            prom.reject(error);
        } else {
            prom.resolve(token);
        }
    });
    failedQueue = [];
};

api.interceptors.response.use(
    (response) => {
        if ((response.config as any)?._trackedLoading) {
            useUiStore.getState().decrementLoading();
        }
        if (response.data) {
            normalizePersonNamesInPayload(response.data);
        }
        return response;
    },
    async (error) => {
        if ((error?.config as any)?._trackedLoading) {
            useUiStore.getState().decrementLoading();
        }

        const originalRequest = error.config;


        // Prevent infinite loops: Don't intercept 401s from refresh-token, logout, login or register calls
        if (
            originalRequest.url?.includes('/auth/refresh-token') ||
            originalRequest.url?.includes('/auth/logout') ||
            originalRequest.url?.includes('/auth/login') ||
            originalRequest.url?.includes('/auth/register')
        ) {
            return Promise.reject(error);
        }

        // If 401 and not already retried
        if (error.response?.status === 401 && !originalRequest._retry) {
            if (isRefreshing) {
                return new Promise((resolve, reject) => {
                    failedQueue.push({ resolve, reject });
                })
                    .then((token) => {
                        originalRequest.headers.Authorization = `Bearer ${token}`;
                        return api(originalRequest);
                    })
                    .catch((err) => Promise.reject(err));
            }

            originalRequest._retry = true;
            isRefreshing = true;

            const portal = getAuthPortal();
            try {
                const response = await axios.post(
                    `${API_URL}/auth/refresh-token?portal=${portal}`,
                    {},
                    { withCredentials: true }
                );

                const { accessToken } = response.data.data;
                useAuthStore.getState().setAccessToken(accessToken, portal);

                originalRequest.headers.Authorization = `Bearer ${accessToken}`;
                processQueue(null, accessToken);
                return api(originalRequest);
            } catch (refreshError) {
                processQueue(refreshError, null);

                useAuthStore.getState().clearAuth(portal);

                return Promise.reject(refreshError);
            } finally {
                isRefreshing = false;
            }
        }

        return Promise.reject(error);
    }
);

export default api;
