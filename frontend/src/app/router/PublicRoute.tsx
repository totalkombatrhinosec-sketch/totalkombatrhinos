import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useCheckAuth } from '../../hooks/useCheckAuth';
import { Loader } from '../../components/ui';
import { UserRole } from '../../types/auth.types';
import { getAuthPortal, type AuthPortal } from '../../utils/authPortal';

interface PublicRouteProps {
    redirectIfRole?: UserRole;
    portal?: AuthPortal;
}

export const PublicRoute: React.FC<PublicRouteProps> = ({
    redirectIfRole,
    portal = getAuthPortal(),
}) => {
    const { user, isAuthenticated, isAuthChecked } = useCheckAuth(portal);

    if (!isAuthChecked) {
        return <Loader fullScreen size="lg" text="Cargando..." />;
    }

    if (isAuthenticated && user && (!redirectIfRole || user.role === redirectIfRole)) {
        // Redirect based on role
        switch (user.role) {
            case UserRole.CLUB_OWNER:
                return <Navigate to="/club/dashboard" replace />;
            case UserRole.STUDENT_PARENT:
                return <Navigate to="/student/dashboard" replace />;
            default:
                return <Navigate to="/unauthorized" replace />;
        }
    }

    return <Outlet />;
};
