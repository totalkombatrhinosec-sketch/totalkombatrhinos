
export enum PaymentStatus {
    PAID = 'PAID',
    PENDING = 'PENDING',
    OVERDUE = 'OVERDUE',
    LATE = 'LATE',
    CANCELLED = 'CANCELLED',
}

export interface Payment {
    id: string;
    studentId: string;
    clubId?: string;
    amount: string | number; // Decimal from API
    status: string; // Keep as string to handle any new status from backend
    concept?: string;
    dueDate?: string;
    paidAt?: string;
    method?: string;
    pointsEarned?: number;
    createdAt: string;
    student?: {
        id: string;
        user?: {
            firstName: string;
            lastName: string;
        }
    }
}
