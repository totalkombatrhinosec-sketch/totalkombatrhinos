import React from 'react';
import { FiCalendar, FiCheckCircle, FiUser, FiClock, FiShield, FiZap } from 'react-icons/fi';
import type { Attendance } from '../../../../types/attendance.types';

interface AttendanceMetricsRowProps {
    attendance: Attendance[];
    isLoading: boolean;
}

const MetricCard = ({ icon, squircleClass, accentClass, title, value, sub }: {
    icon: React.ReactNode;
    squircleClass: string;
    accentClass: string;
    title: string;
    value: string | number;
    sub: string;
}) => (
    <div className="theme-card-luxury p-4 flex flex-col justify-between min-w-0">
        <span
            className={`pointer-events-none absolute top-0 left-0 h-[2.5px] w-20 bg-gradient-to-r ${accentClass}`}
            aria-hidden="true"
        />
        <div>
            <div className="flex items-center gap-2.5 mb-2.5">
                <div className={`${squircleClass} w-9 h-9 rounded-xl text-white flex items-center justify-center -rotate-3 shrink-0`}>
                    {icon}
                </div>
                <h3 className="text-xs font-bold text-gray-500 leading-tight">{title}</h3>
            </div>
            <p className="text-xl font-black text-gray-900 leading-snug">{value}</p>
        </div>
        <p className="text-[11px] text-gray-500 mt-2.5 pt-2 border-t border-gray-100 leading-snug">{sub}</p>
    </div>
);

const Skeleton = () => (
    <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm flex items-start gap-4 animate-pulse">
        <div className="w-12 h-12 bg-gray-100 rounded-xl flex-shrink-0" />
        <div className="space-y-2 flex-1">
            <div className="w-24 h-2.5 bg-gray-100 rounded" />
            <div className="w-12 h-6 bg-gray-100 rounded" />
            <div className="w-20 h-2 bg-gray-100 rounded" />
        </div>
    </div>
);

export const AttendanceMetricsRow: React.FC<AttendanceMetricsRowProps> = ({ attendance, isLoading }) => {
    if (isLoading) {
        return (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-5">
                {[1, 2, 3, 4, 5, 6].map(i => <Skeleton key={i} />)}
            </div>
        );
    }

    const total = attendance.length;
    const present = attendance.filter(a => a.status === 'PRESENT').length;
    const absent = attendance.filter(a => a.status === 'ABSENT').length;
    const late = attendance.filter(a => a.status === 'LATE').length;
    const excused = attendance.filter(a => a.status === 'EXCUSED').length;
    const rate = total > 0 ? Math.round((present / total) * 100) : 0;

    // Calculate current streak (consecutive present days)
    let streak = 0;
    const sorted = [...attendance].sort((a, b) =>
        new Date(b.date ?? b.createdAt).getTime() - new Date(a.date ?? a.createdAt).getTime()
    );
    for (const record of sorted) {
        if (record.status === 'PRESENT') streak++;
        else break;
    }

    return (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-5">
            <MetricCard
                icon={<FiCalendar className="text-base" />}
                squircleClass="theme-squircle-red"
                accentClass="from-[var(--theme-primary)] via-[var(--theme-gold)] to-transparent"
                title="Tasa de asistencia"
                value={`${rate}%`}
                sub={`${present} de ${total} clases`}
            />
            <MetricCard
                icon={<FiCheckCircle className="text-base" />}
                squircleClass="theme-squircle-gold"
                accentClass="from-[var(--theme-gold)] via-[var(--theme-primary)] to-transparent"
                title="Clases asistidas"
                value={present}
                sub={`de ${total} clases totales`}
            />
            <MetricCard
                icon={<FiUser className="text-base" />}
                squircleClass="theme-squircle-dark"
                accentClass="from-[var(--theme-obsidian)] via-[var(--theme-gold)] to-transparent"
                title="Ausencias"
                value={absent}
                sub={total > 0 ? `${Math.round((absent / total) * 100)}% del total` : '0% del total'}
            />
            <MetricCard
                icon={<FiClock className="text-base" />}
                squircleClass="theme-squircle-gold"
                accentClass="from-[var(--theme-gold)] via-[var(--theme-primary)] to-transparent"
                title="Tardanzas"
                value={late}
                sub={total > 0 ? `${Math.round((late / total) * 100)}% del total` : '0% del total'}
            />
            <MetricCard
                icon={<FiShield className="text-base" />}
                squircleClass="theme-squircle-dark"
                accentClass="from-[var(--theme-obsidian)] via-[var(--theme-gold)] to-transparent"
                title="Justificadas"
                value={excused}
                sub={total > 0 ? `${Math.round((excused / total) * 100)}% del total` : '0% del total'}
            />
            <MetricCard
                icon={<FiZap className="text-base" />}
                squircleClass="theme-squircle-red"
                accentClass="from-[var(--theme-primary)] via-[var(--theme-gold)] to-transparent"
                title="Racha actual"
                value={`${streak} clases`}
                sub="de asistencia consecutiva"
            />
        </div>
    );
};
