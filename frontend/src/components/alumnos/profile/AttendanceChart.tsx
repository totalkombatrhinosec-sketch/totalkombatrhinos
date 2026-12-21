import React, { useEffect, useState } from 'react';
import { attendanceService } from '../../../services/attendance.service';
import { AttendanceStatus } from '../../../types/attendance.types';
import { SkeletonDonutChart } from '../../ui';

interface AttendanceChartProps {
    studentId?: string;
    attendances?: any[];
    isLoading?: boolean;
}

export const AttendanceChart: React.FC<AttendanceChartProps> = ({
    studentId,
    attendances,
    isLoading: externalLoading,
}) => {
    const [present, setPresent] = useState(0);
    const [absent, setAbsent] = useState(0);
    const [internalLoading, setInternalLoading] = useState(attendances === undefined);

    useEffect(() => {
        if (attendances !== undefined) {
            setPresent(attendances.filter(a => a.status === AttendanceStatus.PRESENT).length);
            setAbsent(attendances.filter(a => a.status === AttendanceStatus.ABSENT).length);
            setInternalLoading(false);
            return;
        }
        if (!studentId) return;
        setInternalLoading(true);
        attendanceService.getByStudent(studentId, { page: 1, limit: 100 })
            .then(res => {
                const list = res.data || [];
                setPresent(list.filter(a => a.status === AttendanceStatus.PRESENT).length);
                setAbsent(list.filter(a => a.status === AttendanceStatus.ABSENT).length);
            })
            .catch(() => {})
            .finally(() => setInternalLoading(false));
    }, [studentId, attendances]);

    const isLoading = externalLoading ?? internalLoading;

    const total = present + absent;
    const presentPct = total > 0 ? Math.round((present / total) * 100) : 0;
    const absentPct = total > 0 ? 100 - presentPct : 0;
    const circumference = 251.2;
    const presentDashOffset = circumference - (circumference * presentPct) / 100;

    return (
        <div className="theme-card-luxury p-6 h-full flex flex-col justify-between">
            <span
                className="pointer-events-none absolute top-0 left-0 h-[2.5px] w-24 bg-gradient-to-r from-[var(--theme-gold)] via-[var(--theme-primary)] to-transparent"
                aria-hidden="true"
            />
            <div className="flex justify-between items-center mb-6">
                <h3 className="text-base font-extrabold text-gray-900 flex items-center gap-2.5">
                    <span className="w-1 h-5 rounded-full bg-[var(--theme-primary)]" />
                    <span>Resumen de asistencia</span>
                </h3>
                <span className="text-xs font-semibold text-gray-400">Historial</span>
            </div>

            {isLoading ? (
                <SkeletonDonutChart legendRows={2} />
            ) : (
                <div className="flex items-center gap-6">
                    <div className="relative w-24 h-24 flex-shrink-0">
                        <svg viewBox="-5 -5 110 110" className="w-full h-full transform -rotate-90">
                            <circle cx="50" cy="50" r="40" fill="transparent" stroke="#f1f5f9" strokeWidth="18" />
                            {present > 0 && (
                                <circle
                                    cx="50"
                                    cy="50"
                                    r="40"
                                    fill="transparent"
                                    stroke="#10b981"
                                    strokeWidth="18"
                                    strokeDasharray={circumference}
                                    strokeDashoffset={presentDashOffset}
                                />
                            )}
                        </svg>
                        <div className="absolute inset-0 flex flex-col items-center justify-center">
                            <span className="text-xl font-black text-gray-900 leading-none">{presentPct}%</span>
                            <span className="text-[10px] font-medium text-gray-400 mt-1">Asistencia</span>
                        </div>
                    </div>

                    <div className="flex-1 space-y-3">
                        <div className="flex justify-between items-center text-xs">
                            <div className="flex items-center gap-2">
                                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
                                <span className="text-gray-600 font-semibold">Presentes</span>
                            </div>
                            <span className="text-gray-900 font-bold">{present} ({presentPct}%)</span>
                        </div>
                        <div className="flex justify-between items-center text-xs">
                            <div className="flex items-center gap-2">
                                <span className="w-2.5 h-2.5 rounded-full bg-[#d49a2a]"></span>
                                <span className="text-gray-600 font-semibold">Ausencias</span>
                            </div>
                            <span className="text-gray-900 font-bold">{absent} ({absentPct}%)</span>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};
