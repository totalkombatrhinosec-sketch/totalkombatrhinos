import api from './api';
import { cachedFetch } from '../utils/queryCache';

export interface ClubDashboardMetrics {
    totalStudents: number;
    activeStudents: number;
    classesCount: number;
    attendancePercentage: number;
    attendanceRate: string | number;
    upcomingExamsCount: number;
    financials: {
        projected: number;
        collected: number;
        currency: string;
    };
    atRiskCount: number;
    growthHeader: {
        newStudents: number;
        rate: string;
    };
    avgPoints: string | number;
    beltDistribution: {
        label: string;
        value: number;
        percentage: string;
        color: string;
    }[];
    upcomingClasses: {
        id: string;
        name: string;
        belt: string;
        beltColor: string;
        instructor: string;
        location: string;
        timeStart: string;
        timeEnd: string;
    }[];
    reminders: {
        upcomingExamsCount: number;
        nextExamDate: string | null;
        expiringMembershipsCount: number;
        pendingPaymentsCount: number;
        pendingExamsCount: number;
    };
    activitySummary: {
        newStudents7d: number;
        classesCount: number;
        attendances7d: number;
        payments7d: number;
        dailySeries: {
            label: string;
            attendances: number;
            payments: number;
            students?: number;
        }[];
    };
    recentActivities: {
        id: string;
        type: 'student' | 'payment' | 'attendance';
        title: string;
        desc: string;
        timestamp: string;
    }[];
}

export interface StudentDashboardMetrics {
    points: number;
    beltLevel: string;
    attendanceCount: number;
    nextPaymentDate: string | null;
    nextPaymentAmount: number;
}

export const analyticsService = {
    getClubMetrics: async (days?: number, force = false): Promise<ClubDashboardMetrics> => {
        return cachedFetch(
            `analytics:club:${days ?? 'default'}`,
            async () => {
                const { data } = await api.get('/analytics/club', { params: days ? { days } : undefined });
                return data.data;
            },
            30_000,
            force
        );
    },

    getStudentMetrics: async (force = false): Promise<StudentDashboardMetrics> => {
        return cachedFetch(
            'analytics:student',
            async () => {
                const { data } = await api.get('/analytics/student');
                return data.data;
            },
            30_000,
            force
        );
    },

    getReports: async (force = false): Promise<any> => {
        return cachedFetch(
            'analytics:reports',
            async () => {
                const { data } = await api.get('/analytics/reports');
                return data.data;
            },
            30_000,
            force
        );
    },
};
