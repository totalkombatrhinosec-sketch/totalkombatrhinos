import React from 'react';

interface StudentStatusBadgeProps {
    status?: string | null;
    className?: string;
}

/**
 * Reusable luxury status pill for student states (Activo, Inactivo, Suspendido).
 */
export const StudentStatusBadge: React.FC<StudentStatusBadgeProps> = ({ status, className = '' }) => {
    const statusRaw = (status ?? '').toLowerCase();

    const config =
        statusRaw.includes('activ') && !statusRaw.includes('inactiv')
            ? {
                  label: 'Activo',
                  badge: 'bg-gradient-to-b from-[#065f46] to-[#022c22] border-[#10b981]/50 text-white shadow-[0_2px_10px_rgba(16,185,129,0.22)]',
                  dot: 'bg-[#34d399] shadow-[0_0_6px_#34d399]',
              }
            : statusRaw.includes('suspend')
              ? {
                    label: 'Suspendido',
                    badge: 'bg-gradient-to-b from-[#991b1b] to-[#450a0a] border-[#ef4444]/55 text-[#fecaca] shadow-[0_2px_10px_rgba(239,68,68,0.25)]',
                    dot: 'bg-[#f87171] shadow-[0_0_6px_#f87171]',
                }
              : {
                    label: 'Inactivo',
                    badge: 'bg-gradient-to-b from-[#78350f] to-[#451a03] border-[#f59e0b]/45 text-[#fde68a] shadow-[0_2px_10px_rgba(245,158,11,0.2)]',
                    dot: 'bg-[#fbbf24] shadow-[0_0_6px_#fbbf24]',
                };

    return (
        <span
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-[11px] font-bold tracking-wide shrink-0 ${config.badge} ${className}`}
        >
            <span className={`w-1.5 h-1.5 rounded-full ${config.dot}`} />
            {config.label}
        </span>
    );
};
