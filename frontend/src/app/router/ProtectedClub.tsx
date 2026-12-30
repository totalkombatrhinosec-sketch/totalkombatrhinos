
import React from 'react';
import { ProtectedRoute } from './ProtectedRoute';
import { CLUB_STAFF_ROLES } from '../../config/permissions';

export const ProtectedClub: React.FC = () => {
    return <ProtectedRoute allowedRoles={CLUB_STAFF_ROLES} redirectTo="/club/login" portal="club" />;
};
