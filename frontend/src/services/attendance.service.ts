import api from './api';
import { Attendance, AttendanceStatus } from '../types/attendance.types';

export const attendanceService = {
    // Historial de asistencia de un alumno específico
    getByStudent: async (
        studentId: string,
        params?: { page?: number; limit?: number; startDate?: string; endDate?: string; status?: string }
    ): Promise<{ data: Attendance[]; pagination: any }> => {
        const { data } = await api.get('/attendance', { params: { studentId, ...params } });
        return data;
    },

    // Historial general del club (para AttendanceDashboard)
    getClubAttendance: async (params?: {
        date?: string;
        startDate?: string;
        endDate?: string;
        status?: string;
        search?: string;
        page?: number;
        limit?: number;
    }): Promise<{ data: Attendance[]; pagination: any }> => {
        const { data } = await api.get('/attendance', { params });
        return data;
    },

    // Estadísticas de asistencia
    getStats: async (params?: { date?: string; days?: number; reportType?: string }): Promise<any> => {
        const { data } = await api.get('/attendance/stats', { params });
        return data.data;
    },

    // Registro en lote (para AttendanceDashboard)
    registerBatch: async (
        date: string,
        studentIds: string[],
        status: AttendanceStatus = AttendanceStatus.PRESENT
    ): Promise<any> => {
        const { data } = await api.post('/attendance/batch', { date, studentIds, status });
        return data;
    },

    // Registrar asistencia individual
    register: async (studentId: string, date: string, status: AttendanceStatus): Promise<Attendance> => {
        const { data } = await api.post('/attendance', { studentId, date, status });
        return data.data;
    },

    // Actualizar estado de asistencia
    updateStatus: async (id: string, status: AttendanceStatus): Promise<Attendance> => {
        const { data } = await api.patch(`/attendance/${id}`, { status });
        return data.data;
    },

    // Eliminar registro de asistencia
    remove: async (id: string): Promise<void> => {
        await api.delete(`/attendance/${id}`);
    },
};
