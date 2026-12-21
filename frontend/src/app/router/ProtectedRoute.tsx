import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useCheckAuth } from '../../hooks/useCheckAuth';
import { Loader } from '../../components/ui';
import type { UserRole } from '../../types/auth.types';
import { getAuthPortal, type AuthPortal } from '../../utils/authPortal';

interface ProtectedRouteProps {
    allowedRoles?: UserRole[];
    redirectTo?: string;
    portal?: AuthPortal;
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
    allowedRoles,
    redirectTo = '/club/login',
    portal = getAuthPortal(),
}) => {
    const { user, isAuthenticated, isLoading, isAuthChecked } = useCheckAuth(portal);

    if (!isAuthChecked || isLoading) {
        return <Loader fullScreen size="lg" text="Verificando sesión..." />;
    }

    if (!isAuthenticated) {
        return <Navigate to={redirectTo} replace />;
    }

    if (allowedRoles && user && !allowedRoles.includes(user.role)) {
        return <Navigate to="/unauthorized" replace />;
    }

    return <Outlet />;
};
