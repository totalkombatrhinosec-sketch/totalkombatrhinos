import api from './api';

export interface ScheduleTemplate {
    id: string;
    clubId: string;
    name: string;
    daysOfWeek: string[];
    days?: string[];
    startTime: string;
    endTime: string;
}

export interface CreateScheduleTemplateDto {
    name: string;
    daysOfWeek: string[];
    startTime: string;
    endTime: string;
}

export const schedulesService = {
    getAll: () => api.get<{ success: boolean; data: ScheduleTemplate[] }>('/schedules'),
    create: (data: CreateScheduleTemplateDto) => api.post<{ success: boolean; data: ScheduleTemplate; message: string }>('/schedules', data),
    update: (id: string, data: Partial<CreateScheduleTemplateDto>) => api.put<{ success: boolean; data: ScheduleTemplate; message: string }>(`/schedules/${id}`, data),
    delete: (id: string) => api.delete<{ success: boolean; message: string }>(`/schedules/${id}`),
};
