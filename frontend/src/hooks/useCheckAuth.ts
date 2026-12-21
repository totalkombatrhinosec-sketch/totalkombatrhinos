import { useEffect } from 'react';
import { useAuthStore } from '../store/auth.store';
import { getAuthPortal, type AuthPortal } from '../utils/authPortal';

export const useCheckAuth = (portal: AuthPortal = getAuthPortal()) => {
    const { checkAuth, sessions, isLoading } = useAuthStore();
    const session = sessions[portal];

    useEffect(() => {
        if (!session.isAuthenticated && !session.isAuthChecked) {
            checkAuth(portal);
        }
    }, [portal, session.isAuthenticated, session.isAuthChecked, checkAuth]);

    return {
        user: session.user,
        isAuthenticated: session.isAuthenticated,
        isAuthChecked: session.isAuthChecked,
        isLoading,
    };
};
