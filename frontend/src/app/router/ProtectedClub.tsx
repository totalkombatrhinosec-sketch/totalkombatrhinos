
import React from 'react';
import { ProtectedRoute } from './ProtectedRoute';
import { UserRole } from '../../types/auth.types';

export const ProtectedClub: React.FC = () => {
    return <ProtectedRoute allowedRoles={[UserRole.CLUB_OWNER]} redirectTo="/club/login" portal="club" />;
};
