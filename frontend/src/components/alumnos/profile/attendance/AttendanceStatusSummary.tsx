import React from 'react';
import { FiCheckCircle, FiClock, FiXCircle, FiShield } from 'react-icons/fi';
import type { Attendance } from '../../../../types/attendance.types';

interface AttendanceStatusSummaryProps {
    attendance: Attendance[];
    isLoading: boolean;
}

export const AttendanceStatusSummary: React.FC<AttendanceStatusSummaryProps> = ({ attendance, isLoading }) => {
    const present = attendance.filter(a => a.status === 'PRESENT').length;
    const late = attendance.filter(a => a.status === 'LATE').length;
    const absent = attendance.filter(a => a.status === 'ABSENT').length;
    const excused = attendance.filter(a => a.status === 'EXCUSED').length;

    const items = [
        { icon: <FiCheckCircle className="text-base" />, squircleClass: 'theme-squircle-gold', count: present, label: 'Presentes' },
        { icon: <FiClock className="text-base" />, squircleClass: 'theme-squircle-dark', count: late, label: 'Tardanzas' },
        { icon: <FiXCircle className="text-base" />, squircleClass: 'theme-squircle-red', count: absent, label: 'Ausencias' },
        { icon: <FiShield className="text-base" />, squircleClass: 'theme-squircle-dark', count: excused, label: 'Justificadas' },
    ];

    return (
        <div className="theme-card-luxury p-6">
            <span
                className="pointer-events-none absolute top-0 left-0 h-[2.5px] w-24 bg-gradient-to-r from-[var(--theme-primary)] via-[var(--theme-gold)] to-transparent"
                aria-hidden="true"
            />
            <h3 className="text-base font-extrabold text-gray-900 mb-5 flex items-center gap-2.5">
                <span className="w-1 h-5 rounded-full bg-[var(--theme-primary)]" />
                <span>Estado de asistencia</span>
            </h3>

            {isLoading ? (
                <div className="grid grid-cols-2 gap-4 animate-pulse">
                    {[1, 2, 3, 4].map(i => (
                        <div key={i} className="flex items-center gap-3">
                            <div className="w-9 h-9 bg-gray-100 rounded-xl" />
                            <div className="space-y-1.5">
                                <div className="w-6 h-4 bg-gray-100 rounded" />
                                <div className="w-14 h-2.5 bg-gray-100 rounded" />
                            </div>
                        </div>
                    ))}
                </div>
            ) : (
                <div className="grid grid-cols-2 gap-4">
                    {items.map((item) => (
                        <div key={item.label} className="flex items-center gap-3 p-2.5 rounded-xl bg-gray-50/60 border border-gray-100/80">
                            <div className={`${item.squircleClass} w-9 h-9 rounded-xl text-white flex items-center justify-center shrink-0`}>
                                {item.icon}
                            </div>
                            <div className="min-w-0">
                                <p className="text-lg font-black text-gray-900 leading-tight">{item.count}</p>
                                <p className="text-[11px] text-gray-500 font-semibold truncate">{item.label}</p>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};
