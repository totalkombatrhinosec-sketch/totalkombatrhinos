import React from 'react';
import { useNavigate } from 'react-router-dom';
import { FiCalendar, FiClock, FiEdit2, FiTrash2, FiUsers, FiUser, FiChevronRight } from 'react-icons/fi';
import type { ClassGroup } from '../../../../services/classes.service';

interface SchedulesCardGridProps {
    schedules: ClassGroup[];
    isLoading: boolean;
    onEdit: (schedule: ClassGroup) => void;
    onDelete: (schedule: ClassGroup) => void;
    onCreateNew: () => void;
}

const getDaysList = (cls: any): string[] => {
    const tpl = cls?.scheduleTemplate;
    if (tpl) {
        if (Array.isArray(tpl.daysOfWeek)) return tpl.daysOfWeek.filter(Boolean);
        if (typeof tpl.daysOfWeek === 'string') {
            return tpl.daysOfWeek.split(',').map((d: string) => d.trim()).filter(Boolean);
        }
        if (Array.isArray(tpl.days)) return tpl.days.filter(Boolean);
    }
    if (Array.isArray(cls?.schedules) && cls.schedules.length > 0) {
        return Array.from(new Set(cls.schedules.map((s: any) => s.dayOfWeek).filter(Boolean)));
    }
    return [];
};

const getStartMinutes = (cls: any): number => {
    const raw = cls?.scheduleTemplate?.startTime
        ?? (Array.isArray(cls?.schedules) && cls.schedules.length > 0 ? cls.schedules[0]?.startTime : undefined);
    if (!raw) return Number.POSITIVE_INFINITY;
    const parts = String(raw).slice(0, 5).split(':');
    const h = parseInt(parts[0], 10);
    const m = parseInt(parts[1] || '0', 10);
    if (Number.isNaN(h) || Number.isNaN(m)) return Number.POSITIVE_INFINITY;
    return h * 60 + m;
};

const getEndMinutes = (cls: any): number => {
    const raw = cls?.scheduleTemplate?.endTime
        ?? (Array.isArray(cls?.schedules) && cls.schedules.length > 0 ? cls.schedules[0]?.endTime : undefined);
    if (!raw) return Number.POSITIVE_INFINITY;
    const parts = String(raw).slice(0, 5).split(':');
    const h = parseInt(parts[0], 10);
    const m = parseInt(parts[1] || '0', 10);
    if (Number.isNaN(h) || Number.isNaN(m)) return Number.POSITIVE_INFINITY;
    return h * 60 + m;
};

const getTimeRange = (cls: any): string => {
    const tpl = cls?.scheduleTemplate;
    if (tpl?.startTime && tpl?.endTime) {
        return `${String(tpl.startTime).slice(0, 5)} – ${String(tpl.endTime).slice(0, 5)}`;
    }
    if (Array.isArray(cls?.schedules) && cls.schedules.length > 0) {
        const first = cls.schedules[0];
        if (first?.startTime && first?.endTime) {
            return `${String(first.startTime).slice(0, 5)} – ${String(first.endTime).slice(0, 5)}`;
        }
    }
    return 'Sin hora definida';
};

const getLevelBadgeClass = (level?: string) => {
    const l = (level || '').toLowerCase();
    if (l.includes('avanz')) return 'bg-red-50 text-[var(--theme-primary)] border-red-200';
    if (l.includes('interm')) return 'bg-amber-50 text-amber-800 border-amber-200';
    return 'bg-gray-100 text-gray-700 border-gray-200';
};

export const SchedulesCardGrid: React.FC<SchedulesCardGridProps> = ({
    schedules,
    isLoading,
    onEdit,
    onDelete,
    onCreateNew,
}) => {
    const navigate = useNavigate();

    if (isLoading) {
        return (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {[1, 2, 3, 4, 5, 6].map((i) => (
                    <div key={i} className="theme-card-luxury p-5 animate-pulse space-y-4">
                        <div className="flex justify-between items-start gap-3">
                            <div className="h-5 w-44 rounded bg-gray-200/80" />
                            <div className="flex gap-1.5">
                                <div className="w-7 h-7 rounded-lg bg-gray-100" />
                                <div className="w-7 h-7 rounded-lg bg-gray-100" />
                            </div>
                        </div>
                        <div className="flex gap-2">
                            <div className="h-6 w-16 rounded-lg bg-gray-100" />
                            <div className="h-6 w-20 rounded-lg bg-gray-100" />
                            <div className="h-6 w-16 rounded-lg bg-gray-100" />
                        </div>
                        <div className="h-4 w-28 rounded bg-gray-100" />
                        <div className="h-2 w-full rounded-full bg-gray-100" />
                    </div>
                ))}
            </div>
        );
    }

    if (schedules.length === 0) {
        return (
            <div className="theme-card-luxury relative overflow-hidden p-14 flex flex-col items-center justify-center text-center">
                <span
                    className="pointer-events-none absolute top-0 left-0 h-[2.5px] w-28 bg-gradient-to-r from-[var(--theme-primary)] via-[var(--theme-gold)] to-transparent"
                    aria-hidden="true"
                />
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-red-50 via-white to-amber-50 border border-amber-200/80 shadow-sm flex items-center justify-center mb-4">
                    <FiClock className="text-3xl text-[var(--theme-primary)]" />
                </div>
                <h3 className="text-lg font-extrabold text-gray-900 mb-1">Aún no hay horarios creados</h3>
                <p className="text-sm text-gray-500 max-w-sm mb-5">
                    Crea tu primer horario con días, horas y cupos para comenzar a inscribir alumnos y tomar asistencia.
                </p>
                <button
                    onClick={onCreateNew}
                    className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[var(--theme-primary)] to-[var(--theme-primary-dark)] hover:brightness-110 text-white text-sm font-bold shadow-sm transition-all"
                >
                    + Nuevo Horario
                </button>
            </div>
        );
    }

    const sortedSchedules = [...schedules].sort((a, b) => {
        const startDiff = getStartMinutes(a) - getStartMinutes(b);
        if (startDiff !== 0) return startDiff;
        const endDiff = getEndMinutes(a) - getEndMinutes(b);
        if (endDiff !== 0) return endDiff;
        return (a.name || '').localeCompare(b.name || '', 'es');
    });

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {sortedSchedules.map((item) => {
                const days = getDaysList(item);
                const timeRange = getTimeRange(item);
                const enrolled = Number(item.enrolled ?? 0);
                const capacity = Number(item.capacity ?? 0);
                const pct = capacity > 0 ? Math.min(100, Math.round((enrolled / capacity) * 100)) : 0;

                return (
                    <div
                        key={item.id}
                        className="theme-card-luxury relative overflow-hidden p-5 flex flex-col gap-3.5 hover:shadow-md transition-all group"
                    >
                        <span
                            className="pointer-events-none absolute top-0 left-0 h-[2.5px] w-24 bg-gradient-to-r from-[var(--theme-primary)] via-[var(--theme-gold)] to-transparent"
                            aria-hidden="true"
                        />

                        {/* Title + Actions */}
                        <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                                <h3 className="text-sm sm:text-base font-extrabold text-gray-900 uppercase tracking-tight leading-snug line-clamp-2">
                                    {item.name}
                                </h3>
                                {item.level && (
                                    <span className={`inline-block mt-1.5 px-2.5 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider border ${getLevelBadgeClass(item.level)}`}>
                                        {item.level}
                                    </span>
                                )}
                            </div>
                            <div className="flex items-center gap-1 shrink-0">
                                <button
                                    type="button"
                                    onClick={() => onEdit(item)}
                                    title="Editar horario"
                                    className="p-2 rounded-lg text-gray-400 hover:text-gray-800 hover:bg-gray-100 transition-colors"
                                >
                                    <FiEdit2 className="text-sm" />
                                </button>
                                <button
                                    type="button"
                                    onClick={() => onDelete(item)}
                                    title="Eliminar horario"
                                    className="p-2 rounded-lg text-gray-400 hover:text-gray-800 hover:bg-gray-100 transition-colors"
                                >
                                    <FiTrash2 className="text-sm" />
                                </button>
                            </div>
                        </div>

                        {/* Days */}
                        <div className="flex items-center gap-2 flex-wrap">
                            <FiCalendar className="text-[var(--theme-primary)] text-xs shrink-0" />
                            {days.length > 0 ? (
                                days.map((day) => (
                                    <span
                                        key={day}
                                        className="px-2.5 py-0.5 rounded-lg bg-gray-50 border border-gray-200/80 text-xs font-semibold text-gray-700"
                                    >
                                        {day}
                                    </span>
                                ))
                            ) : (
                                <span className="text-xs text-gray-400">Sin días asignados</span>
                            )}
                        </div>

                        {/* Time & Instructor */}
                        <div className="space-y-1.5">
                            <p className="text-xs font-semibold text-gray-700 flex items-center gap-2">
                                <FiClock className="text-[var(--theme-primary)] text-xs shrink-0" />
                                <span>{timeRange}</span>
                            </p>
                            {item.instructorName && (
                                <p className="text-xs text-gray-500 flex items-center gap-2 truncate">
                                    <FiUser className="text-gray-400 text-xs shrink-0" />
                                    <span className="truncate">{item.instructorName}</span>
                                </p>
                            )}
                        </div>

                        {/* Capacity + Detail Button */}
                        <div className="mt-auto pt-3 border-t border-gray-100 flex items-center justify-between gap-3">
                            <div className="flex-1 min-w-0">
                                <div className="flex items-center justify-between text-[11px] font-semibold text-gray-500 mb-1">
                                    <span className="flex items-center gap-1">
                                        <FiUsers className="text-xs" /> Cupos
                                    </span>
                                    <span className="font-bold text-gray-800">
                                        {enrolled}{capacity > 0 ? ` / ${capacity}` : ''}
                                    </span>
                                </div>
                                {capacity > 0 && (
                                    <div className="w-full h-1.5 bg-gray-100 rounded-full overflow-hidden">
                                        <div
                                            className={`h-full rounded-full transition-all ${
                                                pct >= 100
                                                    ? 'bg-red-600'
                                                    : 'bg-gradient-to-r from-[var(--theme-primary)] to-[var(--theme-gold)]'
                                            }`}
                                            style={{ width: `${pct}%` }}
                                        />
                                    </div>
                                )}
                            </div>

                            <button
                                type="button"
                                onClick={() => navigate(`/club/courses/${item.id}`)}
                                className="px-3 py-1.5 rounded-xl bg-gray-50 hover:bg-gray-100 border border-gray-200 text-xs font-bold text-gray-800 flex items-center gap-1 transition-colors shrink-0 whitespace-nowrap"
                            >
                                Ver alumnos <FiChevronRight className="text-xs" />
                            </button>
                        </div>
                    </div>
                );
            })}
        </div>
    );
};
