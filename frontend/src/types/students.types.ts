
export enum StudentStatus {
    ACTIVE = 'ACTIVE',
    INACTIVE = 'INACTIVE',
    SUSPENDED = 'SUSPENDED'
}

export interface StudentUser {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    profileImage?: string;
}

export interface Student {
    id: string;
    userId?: string;
    // Direct fields (older API shape)
    firstName?: string;
    lastName?: string;
    email?: string;
    age?: number;
    // Nested user relation (newer API shape)
    user?: StudentUser;
    beltLevel?: string;
    status?: string;
    points?: number;
    birthDate?: string;
    joinDate?: string;
    profileImage?: string;
    phone?: string;
    emergencyContact?: string;
    gender?: string;
    address?: string;
    customId?: string;
    cedula?: string | null;
    createdAt?: string;
}

export interface StudentDocument {
    id: string;
    studentId?: string;
    name: string;
    type?: string;
    fileName?: string;
    fileUrl?: string;
    url?: string;
    createdAt?: string;
}

export interface StudentFilters {
    search?: string;
    beltLevel?: string;
    status?: StudentStatus;
    page?: number;
    limit?: number;
}
