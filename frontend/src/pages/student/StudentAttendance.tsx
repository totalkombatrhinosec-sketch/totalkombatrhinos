import React, { useEffect, useMemo, useState } from 'react';
import { format, parseISO } from 'date-fns';
import { es } from 'date-fns/locale';
import { FiCheckCircle, FiClock, FiFileText, FiXCircle, FiChevronLeft, FiChevronRight } from 'react-icons/fi';
import { StudentLayout } from '../../components/layout/StudentLayout';
import { Skeleton } from '../../components/ui';
import { attendanceService } from '../../services/attendance.service';
import { Attendance, AttendanceStatus } from '../../types/attendance.types';

const STATUS_CONFIG: Record<string, { label: string; badge: string; icon: React.ComponentType<any> }> = {
    [AttendanceStatus.PRESENT]: {
        label: 'Presente',
        badge: 'bg-emerald-50 text-emerald-700 border-emerald-200',
        icon: FiCheckCircle,
    },
    [AttendanceStatus.LATE]: {
        label: 'Tardanza',
        badge: 'bg-amber-50 text-amber-700 border-amber-200',
        icon: FiClock,
    },
    [AttendanceStatus.EXCUSED]: {
        label: 'Justificado',
        badge: 'bg-blue-50 text-blue-700 border-blue-200',
        icon: FiFileText,
    },
    [AttendanceStatus.ABSENT]: {
        label: 'Falta',
        badge: 'bg-red-50 text-red-700 border-red-200',
        icon: FiXCircle,
    },
};

const StudentAttendance: React.FC = () => {
    const [attendances, setAttendances] = useState<Attendance[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [statusFilter, setStatusFilter] = useState<string>('');
    const [page, setPage] = useState(1);
    const pageSize = 15;

    useEffect(() => {
        setIsLoading(true);
        attendanceService
            .getByStudent('me', { page: 1, limit: 100 })
            .then((response) => {
                let data: Attendance[] = [];
                if (response.data && Array.isArray(response.data)) {
                    data = response.data;
                } else if ((response as any).success && Array.isArray((response as any).data)) {
                    data = (response as any).data;
                }
                setAttendances(data);
            })
            .catch((error) => console.error('Error fetching attendance:', error))
            .finally(() => setIsLoading(false));
    }, []);

    const stats = useMemo(() => {
        const present = attendances.filter((a) => a.status === AttendanceStatus.PRESENT).length;
        const late = attendances.filter((a) => a.status === AttendanceStatus.LATE).length;
        const excused = attendances.filter((a) => a.status === AttendanceStatus.EXCUSED).length;
        const absent = attendances.filter((a) => a.status === AttendanceStatus.ABSENT).length;
        const total = attendances.length;
        const rate = total > 0 ? Math.round(((present + late) / total) * 100) : 0;
        return { present, late, excused, absent, total, rate };
    }, [attendances]);

    const filtered = useMemo(() => {
        if (!statusFilter) return attendances;
        return attendances.filter((a) => a.status === statusFilter);
    }, [attendances, statusFilter]);

    const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
    const paginated = filtered.slice((page - 1) * pageSize, page * pageSize);

    return (
        <StudentLayout>
            <div className="space-y-5">
                {/* Header */}
                <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                        <h1 className="text-xl sm:text-2xl font-extrabold text-gray-900">Mis Asistencias</h1>
                        <p className="text-xs sm:text-sm text-gray-500 mt-0.5">
                            Registro completo de tus asistencias, tardanzas y justificaciones.
                        </p>
                    </div>
                    <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-emerald-50 border border-emerald-200 self-start sm:self-auto">
                        <span className="text-xs font-bold text-emerald-700">Asistencia general:</span>
                        <span className="text-base font-extrabold text-emerald-800">{stats.rate}%</span>
                    </div>
                </div>

                {/* 4 Status Cards (2x2 Mobile/Tablet, 4-col Desktop) */}
                {isLoading ? (
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
                        {[1, 2, 3, 4].map((i) => (
                            <Skeleton key={i} className="h-24 w-full rounded-2xl" />
                        ))}
                    </div>
                ) : (
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
                        <div className="bg-white rounded-2xl p-4 border border-gray-100 shadow-sm">
                            <p className="text-xs font-bold text-emerald-600 uppercase">Presentes</p>
                            <p className="text-2xl sm:text-3xl font-extrabold text-gray-900 mt-1">{stats.present}</p>
                        </div>
                        <div className="bg-white rounded-2xl p-4 border border-gray-100 shadow-sm">
                            <p className="text-xs font-bold text-amber-600 uppercase">Tardanzas</p>
                            <p className="text-2xl sm:text-3xl font-extrabold text-gray-900 mt-1">{stats.late}</p>
                        </div>
                        <div className="bg-white rounded-2xl p-4 border border-gray-100 shadow-sm">
                            <p className="text-xs font-bold text-blue-600 uppercase">Justificadas</p>
                            <p className="text-2xl sm:text-3xl font-extrabold text-gray-900 mt-1">{stats.excused}</p>
                        </div>
                        <div className="bg-white rounded-2xl p-4 border border-gray-100 shadow-sm">
                            <p className="text-xs font-bold text-red-600 uppercase">Faltas</p>
                            <p className="text-2xl sm:text-3xl font-extrabold text-gray-900 mt-1">{stats.absent}</p>
                        </div>
                    </div>
                )}

                {/* Filter Pills */}
                <div className="flex items-center gap-2 overflow-x-auto pb-1 hide-scrollbar">
                    {[
                        { value: '', label: 'Todas' },
                        { value: AttendanceStatus.PRESENT, label: 'Presente' },
                        { value: AttendanceStatus.LATE, label: 'Tardanza' },
                        { value: AttendanceStatus.EXCUSED, label: 'Justificado' },
                        { value: AttendanceStatus.ABSENT, label: 'Falta' },
                    ].map((opt) => (
                        <button
                            key={opt.value || 'all'}
                            type="button"
                            onClick={() => {
                                setStatusFilter(opt.value);
                                setPage(1);
                            }}
                            className={`px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                                statusFilter === opt.value
                                    ? 'bg-red-600 text-white shadow-sm'
                                    : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'
                            }`}
                        >
                            {opt.label}
                        </button>
                    ))}
                </div>

                {/* Attendance History List */}
                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                    {isLoading ? (
                        <div className="p-5 space-y-3">
                            {[1, 2, 3, 4].map((i) => (
                                <Skeleton key={i} className="h-14 w-full rounded-xl" />
                            ))}
                        </div>
                    ) : paginated.length === 0 ? (
                        <div className="p-8 text-center text-sm text-gray-500">
                            No hay registros de asistencia para este filtro.
                        </div>
                    ) : (
                        <div className="divide-y divide-gray-100">
                            {paginated.map((record) => {
                                const rawDate = record.date || record.createdAt || new Date().toISOString();
                                const dateObj = typeof rawDate === 'string' ? parseISO(rawDate) : new Date(rawDate);
                                const pointsEarned = record.pointsEarned ?? 0;
                                const cfg = STATUS_CONFIG[record.status] || STATUS_CONFIG[AttendanceStatus.ABSENT];
                                const Icon = cfg.icon;
                                return (
                                    <div
                                        key={record.id}
                                        className="p-4 flex items-center justify-between gap-3 hover:bg-gray-50/70 transition-colors"
                                    >
                                        <div className="flex items-center gap-3 min-w-0">
                                            <div className="w-12 h-12 rounded-xl bg-gray-100 flex flex-col items-center justify-center shrink-0">
                                                <span className="text-[10px] font-bold uppercase text-gray-500">
                                                    {format(dateObj, 'MMM', { locale: es })}
                                                </span>
                                                <span className="text-base font-extrabold text-gray-900 leading-none">
                                                    {format(dateObj, 'dd')}
                                                </span>
                                            </div>
                                            <div className="min-w-0">
                                                <p className="text-sm font-bold text-gray-900 capitalize truncate">
                                                    {format(dateObj, 'EEEE, d MMMM yyyy', { locale: es })}
                                                </p>
                                                <p className="text-xs text-gray-500">
                                                    {pointsEarned > 0 ? `+${pointsEarned} puntos obtenidos` : 'Sin puntos'}
                                                </p>
                                            </div>
                                        </div>

                                        <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border shrink-0 ${cfg.badge}`}>
                                            <Icon className="text-xs" />
                                            <span>{cfg.label}</span>
                                        </span>
                                    </div>
                                );
                            })}
                        </div>
                    )}

                    {/* Pagination */}
                    {totalPages > 1 && (
                        <div className="px-4 py-3 border-t border-gray-100 flex items-center justify-between text-xs text-gray-600">
                            <span>
                                Página {page} de {totalPages}
                            </span>
                            <div className="flex items-center gap-2">
                                <button
                                    type="button"
                                    disabled={page <= 1}
                                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                                    className="p-2 rounded-lg border border-gray-200 disabled:opacity-40"
                                >
                                    <FiChevronLeft />
                                </button>
                                <button
                                    type="button"
                                    disabled={page >= totalPages}
                                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                                    className="p-2 rounded-lg border border-gray-200 disabled:opacity-40"
                                >
                                    <FiChevronRight />
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </StudentLayout>
    );
};

export default StudentAttendance;
