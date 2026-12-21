export enum ExamStatus {
    PASSED = 'PASSED',
    FAILED = 'FAILED',
    PENDING = 'PENDING'
}

export interface Belt {
    id: string;
    name: string;
    order: number;
    color?: string;
    secondaryColor?: string;
    clubId: string;
}

export interface BeltPromotion {
    id: string;
    studentId: string;
    clubId: string;
    fromBeltId?: string;
    toBeltId: string;
    date: string;
    notes?: string;
    createdAt: string;
    fromBelt?: Belt;
    toBelt?: Belt;
}

export interface Exam {
    id: string;
    studentId: string;
    clubId: string;
    targetBeltId: string;
    date: string;
    status: ExamStatus;
    score?: number;
    evaluator?: string;
    notes?: string;
    createdAt: string;
    targetBelt?: Belt;
}
