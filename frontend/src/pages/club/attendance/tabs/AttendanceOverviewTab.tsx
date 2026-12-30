import React, { useEffect, useState } from 'react';
import { format } from 'date-fns';
import { FiUserCheck, FiUsers, FiUserX, FiClock, FiActivity } from 'react-icons/fi';
import { attendanceService } from '../../../../services/attendance.service';
import { PremiumSelect } from '../../../../components/ui/PremiumSelect';

interface Props {
    selectedDate?: string;
}

export const AttendanceOverviewTab: React.FC<Props> = ({ selectedDate }) => {
    const [stats, setStats] = useState<any>(null);
    const [days, setDays] = useState<number>(7);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        setIsLoading(true);
        const now = new Date();
        const todayStr = format(now, 'yyyy-MM-dd');
        const targetStr = (selectedDate || todayStr).split('T')[0];

        const maybeClose = targetStr === todayStr
            ? attendanceService.autoCloseFinished(todayStr, format(now, 'HH:mm'), 0).catch(() => null)
            : Promise.resolve(null);

        maybeClose
            .then(() => attendanceService.getStats({ date: selectedDate, days }))
            .then(setStats)
            .catch(err => console.error('Error loading attendance stats:', err))
            .finally(() => setIsLoading(false));
    }, [selectedDate, days]);

    const today = stats?.today || { total: 0, present: 0, absent: 0, rate: 0 };
    const month = stats?.month || { total: 0, present: 0, absent: 0, rate: 0 };
    const series = stats?.dailySeries || [];

    const maxTotal = Math.max(10, ...series.map((s: any) => s.total || 0));

    return (
        <div className="space-y-6">
            {/* Top KPIs Row */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                <div className="theme-card-luxury p-5 flex flex-col justify-between min-w-0">
                    <span className="pointer-events-none absolute top-0 left-0 h-[2.5px] w-20 bg-gradient-to-r from-[var(--theme-gold)] via-[var(--theme-primary)] to-transparent" aria-hidden="true" />
                    <div className="flex items-center gap-2.5 mb-3">
                        <div className="theme-squircle-gold w-9 h-9 rounded-xl text-gray-950 flex items-center justify-center -rotate-3 shrink-0">
                            <FiUserCheck className="text-base" />
                        </div>
                        <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">Asistencia hoy</p>
                    </div>
                    <div className="flex items-end gap-2">
                        {isLoading ? (
                            <div className="h-8 w-16 rounded-lg bg-gray-200 animate-pulse" />
                        ) : (
                            <p className="text-3xl font-black text-gray-900">{today.rate}%</p>
                        )}
                        <p className="text-xs font-semibold text-gray-500 mb-1">tasa del día</p>
                    </div>
                </div>

                <div className="theme-card-luxury p-5 flex flex-col justify-between min-w-0">
                    <span className="pointer-events-none absolute top-0 left-0 h-[2.5px] w-20 bg-gradient-to-r from-[var(--theme-obsidian)] via-[var(--theme-gold)] to-transparent" aria-hidden="true" />
                    <div className="flex items-center gap-2.5 mb-3">
                        <div className="theme-squircle-dark w-9 h-9 rounded-xl text-white flex items-center justify-center -rotate-3 shrink-0">
                            <FiUsers className="text-base" />
                        </div>
                        <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">Registrados hoy</p>
                    </div>
                    <div className="flex items-end gap-2">
                        {isLoading ? (
                            <div className="h-8 w-12 rounded-lg bg-gray-200 animate-pulse" />
                        ) : (
                            <p className="text-3xl font-black text-gray-900">{today.present}</p>
                        )}
                        <p className="text-xs font-semibold text-gray-500 mb-1">presentes</p>
                    </div>
                </div>

                <div className="theme-card-luxury p-5 flex flex-col justify-between min-w-0">
                    <span className="pointer-events-none absolute top-0 left-0 h-[2.5px] w-20 bg-gradient-to-r from-[var(--theme-primary)] via-[var(--theme-gold)] to-transparent" aria-hidden="true" />
                    <div className="flex items-center gap-2.5 mb-3">
                        <div className="theme-squircle-red w-9 h-9 rounded-xl text-white flex items-center justify-center -rotate-3 shrink-0">
                            <FiUserX className="text-base" />
                        </div>
                        <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">Ausencias hoy</p>
                    </div>
                    <div className="flex items-end gap-2">
                        {isLoading ? (
                            <div className="h-8 w-12 rounded-lg bg-gray-200 animate-pulse" />
                        ) : (
                            <p className="text-3xl font-black text-gray-900">{today.absent}</p>
                        )}
                        <p className="text-xs font-semibold text-gray-500 mb-1">faltas</p>
                    </div>
                </div>

                <div className="theme-card-luxury p-5 flex flex-col justify-between min-w-0">
                    <span className="pointer-events-none absolute top-0 left-0 h-[2.5px] w-20 bg-gradient-to-r from-[var(--theme-gold)] via-[var(--theme-obsidian)] to-transparent" aria-hidden="true" />
                    <div className="flex items-center gap-2.5 mb-3">
                        <div className="theme-squircle-gold w-9 h-9 rounded-xl text-gray-950 flex items-center justify-center -rotate-3 shrink-0">
                            <FiClock className="text-base" />
                        </div>
                        <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">Total alumnos</p>
                    </div>
                    <div className="flex items-end gap-2">
                        {isLoading ? (
                            <div className="h-8 w-12 rounded-lg bg-gray-200 animate-pulse" />
                        ) : (
                            <p className="text-3xl font-black text-gray-900">{stats?.studentCount ?? 0}</p>
                        )}
                        <p className="text-xs font-semibold text-gray-500 mb-1">en club</p>
                    </div>
                </div>

                <div className="theme-card-luxury p-5 flex flex-col justify-between min-w-0">
                    <span className="pointer-events-none absolute top-0 left-0 h-[2.5px] w-20 bg-gradient-to-r from-[var(--theme-primary)] via-[var(--theme-gold)] to-transparent" aria-hidden="true" />
                    <div className="flex items-center gap-2.5 mb-3">
                        <div className="theme-squircle-red w-9 h-9 rounded-xl text-white flex items-center justify-center -rotate-3 shrink-0">
                            <FiActivity className="text-base" />
                        </div>
                        <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">Prom. mensual</p>
                    </div>
                    <div className="flex items-end gap-2">
                        <p className="text-3xl font-black text-gray-900">{isLoading ? '...' : `${month.rate}%`}</p>
                        <p className="text-xs font-semibold text-gray-500 mb-1">{month.present}/{month.total}</p>
                    </div>
                </div>
            </div>

            {/* Evolution Chart */}
            <div className="theme-card-luxury p-6 flex flex-col">
                <span className="pointer-events-none absolute top-0 left-0 h-[2.5px] w-28 bg-gradient-to-r from-[var(--theme-primary)] via-[var(--theme-gold)] to-transparent" aria-hidden="true" />
                <div className="flex justify-between items-center mb-6">
                    <h3 className="text-lg font-extrabold text-gray-900 flex items-center gap-2">
                        <span className="w-1 h-4 rounded-full bg-[var(--theme-primary)]" />
                        <span>Evolución de asistencia</span>
                    </h3>
                    <PremiumSelect
                        value={days}
                        onChange={(e) => setDays(Number(e.target.value))}
                        className="text-sm bg-gray-50 border border-gray-200 rounded-lg px-3 py-1.5 font-semibold text-gray-600 outline-none"
                    >
                        <option value={7}>Últimos 7 días</option>
                        <option value={14}>Últimos 14 días</option>
                    </PremiumSelect>
                </div>

                {series.length === 0 ? (
                    <div className="py-12 rounded-2xl border border-dashed border-gray-200 bg-gray-50/40 flex flex-col items-center justify-center text-center">
                        <div className="theme-squircle-gold w-11 h-11 rounded-xl text-gray-950 flex items-center justify-center mb-3 -rotate-3">
                            <FiActivity className="text-lg" />
                        </div>
                        <p className="text-sm font-bold text-gray-700">No hay registros en este periodo</p>
                        <p className="text-xs text-gray-400 mt-1">Registra asistencias para visualizar la evolución diaria.</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-7 md:grid-cols-14 gap-2 items-end h-56 pt-4">
                        {series.map((item: any, idx: number) => {
                            const heightPct = Math.max(8, Math.round((item.present / maxTotal) * 100));
                            return (
                                <div key={idx} className="flex flex-col items-center justify-end h-full gap-2">
                                    <span className="text-[10px] font-bold text-gray-600">{item.present}</span>
                                    <div
                                        style={{ height: `${heightPct}%` }}
                                        className="w-full max-w-[32px] bg-gradient-to-t from-[var(--theme-primary)] to-[var(--theme-gold)] rounded-t-lg transition-all shadow-sm"
                                        title={`${item.label}: ${item.present} presentes (${item.rate}%)`}
                                    ></div>
                                    <span className="text-[10px] text-gray-400 truncate max-w-full">{item.label}</span>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
};
