import React from 'react';
import { FiMonitor, FiCheckCircle, FiUsers, FiDollarSign, FiBarChart2 } from 'react-icons/fi';
import type { ClubDashboardMetrics } from '../../services/analytics.service';

interface ActivitySummaryProps {
    summary?: ClubDashboardMetrics['activitySummary'];
    isLoading?: boolean;
}

export const ActivitySummary: React.FC<ActivitySummaryProps> = ({ summary, isLoading = false }) => {
    const series = summary?.dailySeries || [];
    const maxAtt = Math.max(10, ...series.map(s => s.attendances));
    const maxPay = Math.max(100, ...series.map(s => s.payments));

    const chartTop = 25;
    const chartBottom = 210;
    const chartHeight = chartBottom - chartTop;

    const getX = (index: number) => {
        if (series.length <= 1) return 400;
        const leftPad = 65;
        const rightPad = 765;
        return leftPad + (index / (series.length - 1)) * (rightPad - leftPad);
    };

    const attPoints = series.map((s, i) => ({
        x: getX(i),
        y: chartBottom - Math.round((s.attendances / maxAtt) * chartHeight),
    }));
    const payPoints = series.map((s, i) => ({
        x: getX(i),
        y: chartBottom - Math.round((s.payments / maxPay) * chartHeight),
    }));

    const buildPath = (pts: { x: number; y: number }[]) =>
        pts.length > 0 ? pts.map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ') : '';

    const buildAreaPath = (pts: { x: number; y: number }[]) => {
        if (pts.length === 0) return '';
        const line = buildPath(pts);
        return `${line} L ${pts[pts.length - 1].x} ${chartBottom} L ${pts[0].x} ${chartBottom} Z`;
    };

    const yTicks = [0, 0.25, 0.5, 0.75, 1];

    return (
        <div className="theme-card-luxury p-6">
            <span
                className="pointer-events-none absolute top-0 left-0 h-[2.5px] w-28 bg-gradient-to-r from-[var(--theme-primary)] via-[var(--theme-gold)] to-transparent"
                aria-hidden="true"
            />

            <div className="flex flex-wrap justify-between items-center gap-3 mb-6">
                <h2 className="text-lg font-extrabold text-gray-900 flex items-center gap-2.5">
                    <span className="w-1 h-5 rounded-full bg-[var(--theme-primary)]" />
                    <span>Resumen de Actividad</span>
                </h2>
                <div className="flex items-center gap-1.5 text-xs font-semibold text-gray-600 bg-gray-50 border border-gray-200 px-3 py-1.5 rounded-lg">
                    <FiBarChart2 className="text-[var(--theme-primary)]" />
                    <span>Últimos {series.length || 7} días</span>
                </div>
            </div>

            {isLoading ? (
                <div className="animate-pulse space-y-6">
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pb-4 border-b border-gray-100">
                        {[1, 2, 3, 4].map((i) => (
                            <div key={i} className="flex flex-col items-center p-2 gap-2.5">
                                <div className="h-3 w-24 rounded bg-gray-200/80" />
                                <div className="h-7 w-14 rounded-md bg-gray-200" />
                            </div>
                        ))}
                    </div>
                    <div className="h-52 w-full rounded-2xl bg-gray-100/90" />
                </div>
            ) : (
                <>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6 pb-4 border-b border-gray-100">
                <div className="text-center p-2">
                    <p className="text-xs font-medium text-gray-500 mb-2">Nuevos Alumnos</p>
                    <div className="flex items-center justify-center space-x-2">
                        <FiMonitor className="text-[var(--theme-primary)] text-lg" />
                        <span className="text-2xl font-extrabold text-gray-900">{summary?.newStudents7d ?? 0}</span>
                    </div>
                </div>
                <div className="text-center p-2 sm:border-l border-gray-100">
                    <p className="text-xs font-medium text-gray-500 mb-2">Clases Activas</p>
                    <div className="flex items-center justify-center space-x-2">
                        <FiCheckCircle className="text-[#b47b16] text-lg" />
                        <span className="text-2xl font-extrabold text-gray-900">{summary?.classesCount ?? 0}</span>
                    </div>
                </div>
                <div className="text-center p-2 sm:border-l border-gray-100">
                    <p className="text-xs font-medium text-gray-500 mb-2">Asistencias Registradas</p>
                    <div className="flex items-center justify-center space-x-2">
                        <FiUsers className="text-[var(--theme-primary)] text-lg" />
                        <span className="text-2xl font-extrabold text-gray-900">{summary?.attendances7d ?? 0}</span>
                    </div>
                </div>
                <div className="text-center p-2 sm:border-l border-gray-100">
                    <p className="text-xs font-medium text-gray-500 mb-2">Pagos Recibidos</p>
                    <div className="flex items-center justify-center space-x-2">
                        <FiDollarSign className="text-[var(--theme-gold)] text-lg" />
                        <span className="text-2xl font-extrabold text-gray-900">${Number(summary?.payments7d ?? 0).toLocaleString()}</span>
                    </div>
                </div>
            </div>

            {/* Line / Area Chart */}
            <div className="w-full">
                <div className="relative h-56 w-full">
                    <svg className="w-full h-full overflow-visible" viewBox="0 0 800 245" preserveAspectRatio="none">
                        <defs>
                            <linearGradient id="attCrimsonFill" x1="0%" y1="0%" x2="0%" y2="100%">
                                <stop offset="0%" stopColor="rgba(220, 38, 38, 0.22)" />
                                <stop offset="100%" stopColor="rgba(220, 38, 38, 0.0)" />
                            </linearGradient>
                        </defs>

                        {yTicks.map((ratio, i) => {
                            const y = chartBottom - Math.round(ratio * chartHeight);
                            const labelVal = Math.round(ratio * maxAtt);
                            return (
                                <g key={i}>
                                    <line x1="45" y1={y} x2="780" y2={y} stroke={i === 0 ? '#e2e8f0' : '#f1f5f9'} strokeWidth="1" />
                                    <text x="34" y={y + 3} textAnchor="end" className="fill-gray-400 text-[10px]">
                                        {labelVal}
                                    </text>
                                </g>
                            );
                        })}

                        {series.map((s, i) => (
                            <text key={i} x={getX(i)} y="236" textAnchor="middle" className="fill-gray-400 text-[10px]">
                                {s.label}
                            </text>
                        ))}

                        {payPoints.length > 0 && (
                            <>
                                <path d={buildPath(payPoints)} fill="none" stroke="#d49a2a" strokeWidth="2" strokeDasharray="4 3" />
                                {payPoints.map((pt, i) => (
                                    <circle key={`p2-${i}`} cx={pt.x} cy={pt.y} r="3.5" fill="#d49a2a" stroke="#fff" strokeWidth="1.5" />
                                ))}
                            </>
                        )}

                        {attPoints.length > 0 && (
                            <>
                                <path d={buildAreaPath(attPoints)} fill="url(#attCrimsonFill)" />
                                <path d={buildPath(attPoints)} fill="none" stroke="#dc2626" strokeWidth="2.5" />
                                {attPoints.map((pt, i) => (
                                    <circle key={`p1-${i}`} cx={pt.x} cy={pt.y} r="4.2" fill="#ffffff" stroke="#dc2626" strokeWidth="2.5" />
                                ))}
                            </>
                        )}
                    </svg>
                </div>

                <div className="mt-3 flex justify-center space-x-6">
                    <div className="flex items-center space-x-2">
                        <div className="w-4 h-1 bg-[#dc2626] rounded"></div>
                        <span className="text-xs text-gray-500 font-medium">Asistencias</span>
                    </div>
                    <div className="flex items-center space-x-2">
                        <div className="w-4 h-1 bg-[#d49a2a] rounded"></div>
                        <span className="text-xs text-gray-500 font-medium">Pagos (USD)</span>
                    </div>
                </div>
            </div>
                </>
            )}
        </div>
    );
};
