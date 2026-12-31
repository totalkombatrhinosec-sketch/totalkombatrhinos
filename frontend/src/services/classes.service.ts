import api from './api';

import { ScheduleTemplate } from './schedules.service';

export interface ClassGroup {
    id: string;
    name: string;
    subtitle: string;
    level: string;
    beltColor: string;
    instructorName: string;
    instructorDegree: string;
    capacity: number;
    location: string;
    status: string;
    scheduleTemplateId?: string;
    scheduleTemplate?: ScheduleTemplate;
    daysOfWeek?: string[];
    startTime?: string;
    endTime?: string;
    enrolled?: number;
    attendanceRate?: number | null;
    enrolledStudents?: any[];
}

export const classesService = {
    getAll: async (): Promise<{ data: ClassGroup[] }> => {
        const { data } = await api.get('/classes');
        return data;
    },

    getById: async (id: string): Promise<{ data: ClassGroup }> => {
        const { data } = await api.get(`/classes/${id}`);
        return data;
    },

    create: async (payload: Partial<ClassGroup>): Promise<{ data: ClassGroup }> => {
        const { data } = await api.post('/classes', payload);
        return data;
    },

    update: async (id: string, payload: Partial<ClassGroup>): Promise<{ data: ClassGroup }> => {
        const { data } = await api.patch(`/classes/${id}`, payload);
        return data;
    },

    delete: async (id: string): Promise<void> => {
        await api.delete(`/classes/${id}`);
    }
};
