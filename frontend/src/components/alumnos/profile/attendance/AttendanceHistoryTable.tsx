import React, { useEffect, useState } from 'react';
import { FiCalendar } from 'react-icons/fi';
import type { Attendance } from '../../../../types/attendance.types';
import { format, parseISO } from 'date-fns';
import { es } from 'date-fns/locale';

interface AttendanceHistoryTableProps {
    attendance: Attendance[];
    isLoading: boolean;
    hasActiveFilters?: boolean;
}

const PAGE_SIZE = 8;
const DEFAULT_RECENT_LIMIT = 5;

const STATUS_MAP: Record<string, { label: string; badge: string; dot: string }> = {
    PRESENT: {
        label: 'Presente',
        badge: 'bg-gradient-to-b from-[#065f46] to-[#022c22] border-[#10b981]/50 text-[#a7f3d0] shadow-[0_2px_10px_rgba(16,185,129,0.22)]',
        dot: 'bg-[#34d399] shadow-[0_0_6px_#34d399]',
    },
    ABSENT: {
        label: 'Ausente',
        badge: 'bg-gradient-to-b from-[#991b1b] to-[#450a0a] border-[#ef4444]/55 text-[#fecaca] shadow-[0_2px_10px_rgba(239,68,68,0.25)]',
        dot: 'bg-[#f87171] shadow-[0_0_6px_#f87171]',
    },
    LATE: {
        label: 'Tardanza',
        badge: 'bg-gradient-to-b from-[#78350f] to-[#451a03] border-[#f59e0b]/45 text-[#fde68a] shadow-[0_2px_10px_rgba(245,158,11,0.2)]',
        dot: 'bg-[#fbbf24] shadow-[0_0_6px_#fbbf24]',
    },
    EXCUSED: {
        label: 'Justificado',
        badge: 'bg-gradient-to-b from-[#1e293b] to-[#0f172a] border-[#64748b]/45 text-[#cbd5e1] shadow-[0_2px_10px_rgba(15,23,42,0.2)]',
        dot: 'bg-[#94a3b8] shadow-[0_0_6px_#94a3b8]',
    },
};

export const AttendanceHistoryTable: React.FC<AttendanceHistoryTableProps> = ({
    attendance,
    isLoading,
    hasActiveFilters = false,
}) => {
    const [page, setPage] = useState(1);

    useEffect(() => {
        setPage(1);
    }, [attendance, hasActiveFilters]);

    const totalRecords = attendance.length;
    const totalPages = hasActiveFilters ? Math.max(1, Math.ceil(totalRecords / PAGE_SIZE)) : 1;
    const visibleRecords = hasActiveFilters
        ? attendance.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)
        : attendance.slice(0, DEFAULT_RECENT_LIMIT);

    return (
        <div className="theme-card-luxury overflow-hidden flex flex-col min-w-0">
            <span
                className="pointer-events-none absolute top-0 left-0 h-[2.5px] w-28 bg-gradient-to-r from-[var(--theme-primary)] via-[var(--theme-gold)] to-transparent"
                aria-hidden="true"
            />
            <div className="p-5 border-b border-gray-100 flex justify-between items-center">
                <h3 className="text-base font-extrabold text-gray-900 flex items-center gap-2.5">
                    <span className="w-1 h-5 rounded-full bg-[var(--theme-primary)]" />
                    <span>Historial de asistencia</span>
                </h3>
                <span className="text-xs font-semibold text-gray-400">
                    {hasActiveFilters
                        ? `${totalRecords} registros filtrados`
                        : totalRecords > DEFAULT_RECENT_LIMIT
                            ? `Últimos ${DEFAULT_RECENT_LIMIT} de ${totalRecords}`
                            : `${totalRecords} registros`}
                </span>
            </div>

            <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse min-w-[600px]">
                    <thead>
                        <tr className="border-b border-gray-100 text-[10px] uppercase tracking-wider text-gray-400 font-semibold">
                            <th className="p-4">Fecha</th>
                            <th className="p-4">Clase / Grupo</th>
                            <th className="p-4">Estado</th>
                            <th className="p-4">Puntos</th>
                            <th className="p-4">Nota</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50 text-sm">
                        {isLoading ? (
                            Array.from({ length: 6 }).map((_, i) => (
                                <tr key={i} className="animate-pulse">
                                    <td className="p-4"><div className="w-20 h-3 bg-gray-100 rounded" /></td>
                                    <td className="p-4"><div className="w-28 h-3 bg-gray-100 rounded" /></td>
                                    <td className="p-4"><div className="w-16 h-5 bg-gray-100 rounded-full" /></td>
                                    <td className="p-4"><div className="w-10 h-3 bg-gray-100 rounded" /></td>
                                    <td className="p-4"><div className="w-10 h-3 bg-gray-100 rounded" /></td>
                                </tr>
                            ))
                        ) : visibleRecords.length === 0 ? (
                            <tr>
                                <td colSpan={5} className="py-16 text-center text-gray-400">
                                    <FiCalendar className="text-3xl mx-auto mb-2 opacity-40" />
                                    <p className="font-semibold text-sm">Sin registros de asistencia</p>
                                    <p className="text-xs mt-1">Aún no se han registrado clases para este alumno.</p>
                                </td>
                            </tr>
                        ) : (
                            visibleRecords.map((record) => {
                                const statusStyle = STATUS_MAP[record.status] ?? STATUS_MAP['PRESENT'];
                                const dateStr = record.date
                                    ? format(new Date(`${record.date.split('T')[0]}T12:00:00`), 'dd MMM yyyy', { locale: es })
                                    : '—';
                                const dayStr = record.date
                                    ? format(new Date(`${record.date.split('T')[0]}T12:00:00`), 'EEEE', { locale: es })
                                    : '';
                                
                                let timeStr = '';
                                if (record.createdAt) {
                                    const dateObj = parseISO(record.createdAt);
                                    // Reverse the double-timezone shift caused by Postgres 'timestamp without time zone'
                                    const correctedTime = new Date(dateObj.getTime() - (dateObj.getTimezoneOffset() * 60000));
                                    timeStr = format(correctedTime, 'HH:mm');
                                }

                                return (
                                    <tr key={record.id} className="hover:bg-gray-50/50 transition-colors">
                                        <td className="p-4">
                                            <p className="font-semibold text-gray-800 capitalize">{dateStr}</p>
                                            <p className="text-xs text-gray-500 capitalize">{dayStr} {timeStr ? `• ${timeStr}` : ''}</p>
                                        </td>
                                        <td className="p-4">
                                            <p className="font-semibold text-gray-800">
                                                {record.class?.name ?? 'Clase general'}
                                            </p>
                                        </td>
                                        <td className="p-4">
                                            <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-[11px] font-bold tracking-wide ${statusStyle.badge}`}>
                                                <span className={`w-1.5 h-1.5 rounded-full ${statusStyle.dot}`} />
                                                {statusStyle.label}
                                            </span>
                                        </td>
                                        <td className="p-4 text-sm font-extrabold text-[var(--theme-primary)]">
                                            {record.pointsEarned ? `+${record.pointsEarned}` : '—'}
                                        </td>
                                        <td className="p-4 text-gray-500 text-xs">
                                            {record.notes ?? '—'}
                                        </td>
                                    </tr>
                                );
                            })
                        )}
                    </tbody>
                </table>
            </div>

            <div className="p-4 border-t border-gray-100 flex flex-wrap items-center justify-between gap-3 text-sm bg-white">
                <span className="text-xs text-gray-500">
                    {hasActiveFilters
                        ? `Mostrando ${visibleRecords.length} de ${totalRecords} registros`
                        : `Mostrando ${visibleRecords.length} de ${totalRecords} registros (últimos ${DEFAULT_RECENT_LIMIT})`}
                </span>
                {hasActiveFilters && totalRecords > 0 && (
                    <div className="flex items-center gap-1">
                        <button
                            type="button"
                            onClick={() => setPage((p) => Math.max(1, p - 1))}
                            disabled={page <= 1}
                            className="w-8 h-8 flex items-center justify-center rounded-lg border border-gray-200 text-gray-500 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed"
                        >
                            &lt;
                        </button>
                        {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => i + 1).map((p) => (
                            <button
                                key={p}
                                type="button"
                                onClick={() => setPage(p)}
                                className={`w-8 h-8 flex items-center justify-center rounded-lg text-xs font-semibold transition-colors ${
                                    p === page
                                        ? 'bg-[var(--theme-primary)] text-white shadow-sm'
                                        : 'hover:bg-gray-50 text-gray-600'
                                }`}
                            >
                                {p}
                            </button>
                        ))}
                        <button
                            type="button"
                            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                            disabled={page >= totalPages}
                            className="w-8 h-8 flex items-center justify-center rounded-lg border border-gray-200 text-gray-500 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed"
                        >
                            &gt;
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};
