
import React from 'react';
import { ProtectedRoute } from './ProtectedRoute';
import { UserRole } from '../../types/auth.types';

export const ProtectedStudent: React.FC = () => {
    return <ProtectedRoute allowedRoles={[UserRole.STUDENT_PARENT]} redirectTo="/student/login" portal="student" />;
};
