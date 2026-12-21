import api from './api';
import type { AuthPortal } from '../utils/authPortal';
import type {
    AuthResponse,
    ApiResponse,
    LoginCredentials,
    RegisterCredentials,
    ForgotPasswordData,
    ResetPasswordData,
    User,
} from '../types/auth.types';

export const authService = {
    async login(credentials: LoginCredentials): Promise<AuthResponse> {
        const { data } = await api.post<AuthResponse>('/auth/login', credentials);
        return data;
    },

    async register(credentials: RegisterCredentials): Promise<AuthResponse> {
        const { data } = await api.post<AuthResponse>('/auth/register', credentials);
        return data;
    },

    async logout(portal?: AuthPortal): Promise<ApiResponse> {
        const { data } = await api.post<ApiResponse>('/auth/logout', {}, {
            params: portal ? { portal } : undefined,
        });
        return data;
    },

    async refreshToken(portal?: AuthPortal): Promise<AuthResponse> {
        const { data } = await api.post<AuthResponse>('/auth/refresh-token', {}, {
            params: portal ? { portal } : undefined,
        });
        return data;
    },

    async forgotPassword(payload: ForgotPasswordData): Promise<ApiResponse> {
        const { data } = await api.post<ApiResponse>('/auth/forgot-password', payload);
        return data;
    },

    async resetPassword(payload: ResetPasswordData): Promise<ApiResponse> {
        const { data } = await api.post<ApiResponse>('/auth/reset-password', payload);
        return data;
    },

    async getProfile(): Promise<ApiResponse<User>> {
        const { data } = await api.get<ApiResponse<User>>('/auth/me');
        return data;
    },
};
