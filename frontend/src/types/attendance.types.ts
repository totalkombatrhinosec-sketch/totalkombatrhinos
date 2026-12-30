
export enum AttendanceStatus {
    PRESENT = 'PRESENT',
    ABSENT = 'ABSENT',
    LATE = 'LATE',
    EXCUSED = 'EXCUSED',
}

export interface Attendance {
    id: string;
    studentId: string;
    clubId?: string;
    date?: string;
    status: string;
    pointsEarned?: number;
    autoMarked?: boolean;
    classGroupId?: string | null;
    notes?: string;
    createdAt: string;
    class?: {
        id: string;
        name: string;
    };
    student?: {
        id: string;
        beltLevel?: string;
        user?: {
            firstName: string;
            lastName: string;
            email: string;
            profileImage?: string;
        };
    };
}
