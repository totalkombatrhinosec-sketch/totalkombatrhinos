import React from 'react';
import { FiCalendar, FiUsers, FiTrendingUp, FiPieChart, FiClock } from 'react-icons/fi';
import { ClassGroup } from '../../../../services/classes.service';

interface Props {
    classes: ClassGroup[];
}

const normalizeDay = (day?: string) =>
    (day || '').trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

export const ClassesMetrics: React.FC<Props> = ({ classes }) => {
    const activeSchedules = classes.filter(c => !c.status || c.status === 'Activa').length;

    const todayRaw = new Date().toLocaleDateString('es-ES', { weekday: 'long' });
    const todayNorm = normalizeDay(todayRaw);
    const schedulesToday = classes.filter(c => {
        const tplDays = c.scheduleTemplate?.daysOfWeek || [];
        const arr = Array.isArray(tplDays) ? tplDays : String(tplDays).split(',');
        return arr.some((d: string) => normalizeDay(d) === todayNorm);
    }).length;

    const totalCapacity = classes.reduce((acc, c) => acc + (c.capacity || 0), 0);
    const totalEnrolled = classes.reduce((acc, c) => acc + (c.enrolled || 0), 0);
    const capacityPercentage = totalCapacity > 0 ? Math.round((totalEnrolled / totalCapacity) * 100) : 0;

    const validRates = classes
        .map(c => c.attendanceRate)
        .filter((r): r is number => typeof r === 'number' && !Number.isNaN(r));
    const avgAttendance = validRates.length > 0
        ? `${Math.round(validRates.reduce((a, b) => a + b, 0) / validRates.length)}%`
        : '—';

    return (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 mb-5">
            {/* Horarios activos */}
            <div className="theme-card-luxury relative overflow-hidden px-4 py-3 flex items-center gap-3 min-w-0">
                <span className="pointer-events-none absolute top-0 left-0 h-[2px] w-16 bg-gradient-to-r from-[var(--theme-primary)] via-[var(--theme-gold)] to-transparent" aria-hidden="true" />
                <div className="theme-squircle-red w-9 h-9 rounded-xl text-white flex items-center justify-center shrink-0">
                    <FiClock className="text-sm" />
                </div>
                <div className="min-w-0">
                    <p className="text-[11px] font-semibold text-gray-500 truncate">Horarios activos</p>
                    <p className="text-xl font-black text-gray-900 leading-tight">{activeSchedules}</p>
                </div>
            </div>

            {/* Horarios de hoy */}
            <div className="theme-card-luxury relative overflow-hidden px-4 py-3 flex items-center gap-3 min-w-0">
                <span className="pointer-events-none absolute top-0 left-0 h-[2px] w-16 bg-gradient-to-r from-[var(--theme-gold)] via-[var(--theme-primary)] to-transparent" aria-hidden="true" />
                <div className="theme-squircle-gold w-9 h-9 rounded-xl text-gray-950 flex items-center justify-center shrink-0">
                    <FiCalendar className="text-sm" />
                </div>
                <div className="min-w-0">
                    <p className="text-[11px] font-semibold text-gray-500 truncate capitalize">Hoy ({todayRaw})</p>
                    <p className="text-xl font-black text-gray-900 leading-tight">{schedulesToday}</p>
                </div>
            </div>

            {/* Alumnos inscritos */}
            <div className="theme-card-luxury relative overflow-hidden px-4 py-3 flex items-center gap-3 min-w-0">
                <span className="pointer-events-none absolute top-0 left-0 h-[2px] w-16 bg-gradient-to-r from-[var(--theme-obsidian)] via-[var(--theme-gold)] to-transparent" aria-hidden="true" />
                <div className="theme-squircle-dark w-9 h-9 rounded-xl text-white flex items-center justify-center shrink-0">
                    <FiUsers className="text-sm" />
                </div>
                <div className="min-w-0">
                    <p className="text-[11px] font-semibold text-gray-500 truncate">Inscritos</p>
                    <p className="text-xl font-black text-gray-900 leading-tight">{totalEnrolled}</p>
                </div>
            </div>

            {/* Asistencia promedio */}
            <div className="theme-card-luxury relative overflow-hidden px-4 py-3 flex items-center gap-3 min-w-0">
                <span className="pointer-events-none absolute top-0 left-0 h-[2px] w-16 bg-gradient-to-r from-[var(--theme-gold)] via-[var(--theme-primary)] to-transparent" aria-hidden="true" />
                <div className="theme-squircle-gold w-9 h-9 rounded-xl text-gray-950 flex items-center justify-center shrink-0">
                    <FiTrendingUp className="text-sm" />
                </div>
                <div className="min-w-0">
                    <p className="text-[11px] font-semibold text-gray-500 truncate">Asistencia prom.</p>
                    <p className="text-xl font-black text-gray-900 leading-tight">{avgAttendance}</p>
                </div>
            </div>

            {/* Capacidad ocupada */}
            <div className="theme-card-luxury relative overflow-hidden px-4 py-3 flex items-center gap-3 min-w-0 col-span-2 sm:col-span-1">
                <span className="pointer-events-none absolute top-0 left-0 h-[2px] w-16 bg-gradient-to-r from-[var(--theme-primary)] via-[var(--theme-gold)] to-transparent" aria-hidden="true" />
                <div className="theme-squircle-red w-9 h-9 rounded-xl text-white flex items-center justify-center shrink-0">
                    <FiPieChart className="text-sm" />
                </div>
                <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                        <p className="text-[11px] font-semibold text-gray-500 truncate">Capacidad</p>
                        <span className="text-[10px] font-bold text-gray-400">{totalEnrolled}/{totalCapacity}</span>
                    </div>
                    <p className="text-xl font-black text-gray-900 leading-tight">{capacityPercentage}%</p>
                </div>
            </div>
        </div>
    );
};
