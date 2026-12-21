import { create } from 'zustand';
import Swal from 'sweetalert2';
import { UserRole, type User } from '../types/auth.types';
import { authService } from '../services/auth.service';
import { invalidateCache } from '../utils/queryCache';
import { getAuthPortal, getPortalTokenKey, type AuthPortal } from '../utils/authPortal';

export interface PortalSession {
    user: User | null;
    accessToken: string | null;
    isAuthenticated: boolean;
    isAuthChecked: boolean;
}

const emptySession = (checked = false): PortalSession => ({
    user: null,
    accessToken: null,
    isAuthenticated: false,
    isAuthChecked: checked,
});

const roleToPortal = (role?: UserRole): AuthPortal =>
    role === UserRole.STUDENT_PARENT ? 'student' : 'club';

interface AuthState {
    user: User | null;
    accessToken: string | null;
    isAuthenticated: boolean;
    isLoading: boolean;
    isAuthChecked: boolean;
    sessions: Record<AuthPortal, PortalSession>;

    // Actions
    setAccessToken: (token: string, portal?: AuthPortal) => void;
    setUser: (user: User, portal?: AuthPortal) => void;
    clearAuth: (portal?: AuthPortal) => void;
    login: (email: string, password: string) => Promise<boolean>;
    register: (
        email: string,
        password: string,
        firstName: string,
        lastName: string,
        role?: string,
        clubId?: string
    ) => Promise<boolean>;
    logout: (portal?: AuthPortal) => Promise<void>;
    checkAuth: (portal?: AuthPortal) => Promise<void>;
}

export const useAuthStore = create<AuthState>((set, get) => ({
    user: null,
    accessToken: null,
    isAuthenticated: false,
    isLoading: false,
    isAuthChecked: false,
    sessions: {
        club: emptySession(false),
        student: emptySession(false),
    },

    setAccessToken: (token: string, portal = getAuthPortal()) => {
        localStorage.setItem(getPortalTokenKey(portal), token);
        set((state) => {
            const nextSession = { ...state.sessions[portal], accessToken: token };
            const isCurrent = portal === getAuthPortal();
            return {
                sessions: { ...state.sessions, [portal]: nextSession },
                ...(isCurrent ? { accessToken: token } : {}),
            };
        });
    },

    setUser: (user: User, portal = roleToPortal(user.role)) => {
        set((state) => {
            const nextSession: PortalSession = {
                ...state.sessions[portal],
                user,
                isAuthenticated: true,
                isAuthChecked: true,
            };
            const isCurrent = portal === getAuthPortal();
            return {
                sessions: { ...state.sessions, [portal]: nextSession },
                ...(isCurrent
                    ? { user, isAuthenticated: true, isAuthChecked: true }
                    : {}),
            };
        });
    },

    clearAuth: (portal = getAuthPortal()) => {
        localStorage.removeItem(getPortalTokenKey(portal));
        localStorage.removeItem('token');
        invalidateCache();
        set((state) => {
            const cleared = emptySession(true);
            const isCurrent = portal === getAuthPortal();
            return {
                sessions: { ...state.sessions, [portal]: cleared },
                ...(isCurrent
                    ? {
                          user: null,
                          accessToken: null,
                          isAuthenticated: false,
                          isAuthChecked: true,
                      }
                    : {}),
            };
        });
    },

    login: async (email: string, password: string): Promise<boolean> => {
        set({ isLoading: true });
        try {
            const response = await authService.login({ email, password });
            if (response.success) {
                const targetPortal = roleToPortal(response.data.user.role);
                localStorage.setItem(getPortalTokenKey(targetPortal), response.data.accessToken);
                const nextSession: PortalSession = {
                    user: response.data.user,
                    accessToken: response.data.accessToken,
                    isAuthenticated: true,
                    isAuthChecked: true,
                };
                set((state) => ({
                    user: response.data.user,
                    accessToken: response.data.accessToken,
                    isAuthenticated: true,
                    isAuthChecked: true,
                    sessions: { ...state.sessions, [targetPortal]: nextSession },
                }));
                await Swal.fire({
                    icon: 'success',
                    title: '¡Bienvenido!',
                    text: response.message,
                    timer: 1500,
                    showConfirmButton: false,
                    background: '#1a1a2e',
                    color: '#e0e0e0',
                });
                return true;
            }
            return false;
        } catch (error: unknown) {
            const axiosError = error as { response?: { data?: { message?: string }; status?: number } };
            const message = axiosError.response?.data?.message || 'Error al iniciar sesión';
            const status = axiosError.response?.status;

            if (status === 423) {
                await Swal.fire({
                    icon: 'warning',
                    title: 'Cuenta bloqueada',
                    text: message,
                    background: '#1a1a2e',
                    color: '#e0e0e0',
                    confirmButtonColor: '#e94560',
                });
            } else if (status === 403) {
                await Swal.fire({
                    icon: 'error',
                    title: 'Acceso denegado',
                    text: message,
                    background: '#1a1a2e',
                    color: '#e0e0e0',
                    confirmButtonColor: '#e94560',
                });
            } else {
                await Swal.fire({
                    icon: 'error',
                    title: 'Error',
                    text: message,
                    background: '#1a1a2e',
                    color: '#e0e0e0',
                    confirmButtonColor: '#e94560',
                });
            }
            return false;
        } finally {
            set({ isLoading: false });
        }
    },

    register: async (
        email: string,
        password: string,
        firstName: string,
        lastName: string,
        role?: string,
        clubId?: string
    ): Promise<boolean> => {
        set({ isLoading: true });
        try {
            const response = await authService.register({
                email,
                password,
                firstName,
                lastName,
                ...(role ? { role: role as User['role'] } : {}),
                ...(clubId ? { clubId } : {}),
            });

            if (response.success) {
                const targetPortal = roleToPortal(response.data.user.role);
                localStorage.setItem(getPortalTokenKey(targetPortal), response.data.accessToken);
                const nextSession: PortalSession = {
                    user: response.data.user,
                    accessToken: response.data.accessToken,
                    isAuthenticated: true,
                    isAuthChecked: true,
                };
                set((state) => ({
                    user: response.data.user,
                    accessToken: response.data.accessToken,
                    isAuthenticated: true,
                    isAuthChecked: true,
                    sessions: { ...state.sessions, [targetPortal]: nextSession },
                }));
                await Swal.fire({
                    icon: 'success',
                    title: '¡Registro exitoso!',
                    text: response.message,
                    timer: 1500,
                    showConfirmButton: false,
                    background: '#1a1a2e',
                    color: '#e0e0e0',
                });
                return true;
            }
            return false;
        } catch (error: unknown) {
            const axiosError = error as { response?: { data?: { message?: string } } };
            const message = axiosError.response?.data?.message || 'Error al registrarse';
            await Swal.fire({
                icon: 'error',
                title: 'Error',
                text: message,
                background: '#1a1a2e',
                color: '#e0e0e0',
                confirmButtonColor: '#e94560',
            });
            return false;
        } finally {
            set({ isLoading: false });
        }
    },

    logout: async (portal = getAuthPortal()) => {
        try {
            await authService.logout(portal);
        } catch {
            // Silent fail
        } finally {
            get().clearAuth(portal);
        }
    },

    checkAuth: async (portal = getAuthPortal()) => {
        set({ isLoading: true });
        try {
            const response = await authService.refreshToken(portal);
            if (response.success) {
                localStorage.setItem(getPortalTokenKey(portal), response.data.accessToken);
                const nextSession: PortalSession = {
                    user: response.data.user,
                    accessToken: response.data.accessToken,
                    isAuthenticated: true,
                    isAuthChecked: true,
                };
                set((state) => {
                    const isCurrent = portal === getAuthPortal();
                    return {
                        sessions: { ...state.sessions, [portal]: nextSession },
                        ...(isCurrent
                            ? {
                                  user: response.data.user,
                                  accessToken: response.data.accessToken,
                                  isAuthenticated: true,
                                  isAuthChecked: true,
                              }
                            : {}),
                    };
                });
            }
        } catch {
            get().clearAuth(portal);
        } finally {
            set((state) => ({
                isLoading: false,
                isAuthChecked: true,
                sessions: {
                    ...state.sessions,
                    [portal]: { ...state.sessions[portal], isAuthChecked: true },
                },
            }));
        }
    },
}));
