export enum UserRole {
    CLUB_OWNER = 'CLUB_OWNER',
    CLUB_ADMIN = 'CLUB_ADMIN',
    INSTRUCTOR = 'INSTRUCTOR',
    RECEPTIONIST = 'RECEPTIONIST',
    STUDENT_PARENT = 'STUDENT_PARENT',
}

export interface User {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
    role: UserRole;
    clubId: string | null;
    clubName?: string | null;
    profileImage?: string | null;
    isVerified: boolean;
    createdAt: string;
}

export interface AuthResponse {
    success: boolean;
    message: string;
    data: {
        user: User;
        accessToken: string;
    };
}

export interface ApiResponse<T = null> {
    success: boolean;
    message: string;
    data: T;
}

export interface LoginCredentials {
    email: string;
    password: string;
}

export interface RegisterCredentials {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    role?: UserRole;
    clubId?: string;
}

export interface ForgotPasswordData {
    email: string;
}

export interface ResetPasswordData {
    token: string;
    newPassword: string;
}
