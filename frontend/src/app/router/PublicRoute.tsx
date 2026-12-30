import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useCheckAuth } from '../../hooks/useCheckAuth';
import { Loader } from '../../components/ui';
import { UserRole } from '../../types/auth.types';
import { isClubStaffRole } from '../../config/permissions';
import { getAuthPortal, type AuthPortal } from '../../utils/authPortal';

interface PublicRouteProps {
    redirectIfRole?: UserRole;
    redirectIfRoles?: UserRole[];
    portal?: AuthPortal;
}

export const PublicRoute: React.FC<PublicRouteProps> = ({
    redirectIfRole,
    redirectIfRoles,
    portal = getAuthPortal(),
}) => {
    const { user, isAuthenticated, isAuthChecked } = useCheckAuth(portal);

    if (!isAuthChecked) {
        return <Loader fullScreen size="lg" text="Cargando..." />;
    }

    const matchesRole =
        (!redirectIfRole && !redirectIfRoles) ||
        (redirectIfRole && user?.role === redirectIfRole) ||
        (redirectIfRoles && user && redirectIfRoles.includes(user.role));

    if (isAuthenticated && user && matchesRole) {
        if (isClubStaffRole(user.role)) {
            return <Navigate to="/club/dashboard" replace />;
        }
        if (user.role === UserRole.STUDENT_PARENT) {
            return <Navigate to="/student/dashboard" replace />;
        }
        return <Navigate to="/unauthorized" replace />;
    }

    return <Outlet />;
};
