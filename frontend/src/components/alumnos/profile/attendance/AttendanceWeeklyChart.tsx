import React, { useMemo } from 'react';
import type { Attendance } from '../../../../types/attendance.types';
import { startOfWeek, format, parseISO, addWeeks, isWithinInterval, endOfWeek } from 'date-fns';
import { es } from 'date-fns/locale';

interface AttendanceWeeklyChartProps {
    attendance: Attendance[];
}

export const AttendanceWeeklyChart: React.FC<AttendanceWeeklyChartProps> = ({ attendance }) => {
    const chartData = useMemo(() => {
        // Build last 8 weeks
        const weeks = Array.from({ length: 8 }, (_, i) => {
            const weekStart = startOfWeek(addWeeks(new Date(), -(7 - i)), { weekStartsOn: 1 });
            const weekEnd = endOfWeek(weekStart, { weekStartsOn: 1 });
            return { start: weekStart, end: weekEnd };
        });

        return weeks.map(({ start, end }) => {
            const inWeek = attendance.filter(a => {
                if (!a.date) return false;
                try {
                    return isWithinInterval(parseISO(a.date), { start, end });
                } catch {
                    return false;
                }
            });

            const total = inWeek.length;
            const present = inWeek.filter(a => a.status === 'PRESENT').length;
            const rate = total > 0 ? Math.round((present / total) * 100) : 0;

            return {
                label: format(start, 'dd MMM', { locale: es }),
                value: rate,
                total,
                present,
            };
        });
    }, [attendance]);

    const maxValue = Math.max(...chartData.map(d => d.value), 1);

    return (
        <div className="theme-card-luxury p-6">
            <span
                className="pointer-events-none absolute top-0 left-0 h-[2.5px] w-24 bg-gradient-to-r from-[var(--theme-gold)] via-[var(--theme-primary)] to-transparent"
                aria-hidden="true"
            />
            <div className="flex justify-between items-center mb-6">
                <h3 className="text-base font-extrabold text-gray-900 flex items-center gap-2.5">
                    <span className="w-1 h-5 rounded-full bg-[var(--theme-primary)]" />
                    <span>Asistencia por semana</span>
                </h3>
                <span className="text-xs font-semibold text-gray-400">Últimas 8 semanas</span>
            </div>

            <div className="relative h-48 mt-4">
                {/* Y-Axis Labels */}
                <div className="absolute inset-y-0 left-0 w-8 flex flex-col justify-between text-[10px] text-gray-400 pb-6">
                    <span>100%</span>
                    <span>75%</span>
                    <span>50%</span>
                    <span>25%</span>
                    <span>0%</span>
                </div>

                {/* Grid Lines */}
                <div className="absolute inset-y-0 left-8 right-0 flex flex-col justify-between pb-6 -z-10">
                    {[0, 1, 2, 3, 4].map(i => (
                        <div key={i} className="w-full border-t border-gray-100" />
                    ))}
                </div>

                {/* Bars */}
                <div className="absolute inset-0 left-8 flex justify-between items-end pb-6 px-2 gap-1">
                    {chartData.map((d, i) => (
                        <div key={i} className="flex flex-col items-center flex-1 group cursor-pointer relative">
                            <span className="text-[10px] font-bold text-gray-600 mb-1 opacity-0 group-hover:opacity-100 transition-opacity absolute -top-4">
                                {d.value}%
                            </span>
                            <div
                                className={`w-full rounded-t-sm transition-all ${
                                    d.value >= 80 ? 'bg-green-400 group-hover:bg-green-500' :
                                    d.value >= 50 ? 'bg-amber-400 group-hover:bg-amber-500' :
                                    d.total === 0 ? 'bg-gray-100' : 'bg-red-400 group-hover:bg-red-500'
                                }`}
                                style={{ height: `${(d.value / maxValue) * 100}%`, minHeight: d.total > 0 ? '4px' : '0' }}
                            />
                            <span className="absolute -bottom-6 text-[9px] text-gray-400 text-center w-full leading-tight truncate">
                                {d.label}
                            </span>
                        </div>
                    ))}
                </div>
            </div>

            {/* Legend */}
            <div className="flex items-center gap-4 mt-8 text-[10px] text-gray-500">
                <span className="flex items-center gap-1"><span className="w-3 h-3 rounded-sm bg-green-400 inline-block" /> ≥80%</span>
                <span className="flex items-center gap-1"><span className="w-3 h-3 rounded-sm bg-amber-400 inline-block" /> 50–79%</span>
                <span className="flex items-center gap-1"><span className="w-3 h-3 rounded-sm bg-red-400 inline-block" /> &lt;50%</span>
            </div>
        </div>
    );
};
