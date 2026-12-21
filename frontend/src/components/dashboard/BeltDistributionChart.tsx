import React, { useEffect, useState } from 'react';
import { analyticsService } from '../../services/analytics.service';
import { SkeletonDonutChart } from '../ui';

interface BeltItem {
    label: string;
    value: number;
    percentage: string;
    color: string;
}

interface BeltDistributionChartProps {
    distribution?: BeltItem[];
    total?: number;
    isLoading?: boolean;
}

const BELT_HEX_MAP: Record<string, string> = {
    blanco: '#e2e8f0',
    amarillo: '#facc15',
    naranja: '#f97316',
    verde: '#22c55e',
    azul: '#3b82f6',
    rojo: '#ef4444',
    negro: '#18181b',
    dan: '#18181b',
    poom: '#ef4444',
};

function resolveBeltColors(label: string, fallback?: string): [string, string?] {
    const normalized = label.toLowerCase().trim();
    const parts = normalized.split(/[\/\-]/).map(p => p.trim()).filter(Boolean);

    const matchKeyword = (text: string): string | undefined => {
        for (const [key, hex] of Object.entries(BELT_HEX_MAP)) {
            if (text.includes(key)) return hex;
        }
        return undefined;
    };

    if (parts.length >= 2) {
        const c1 = matchKeyword(parts[0]);
        const c2 = matchKeyword(parts[1]);
        if (c1 && c2 && c1 !== c2) return [c1, c2];
        if (c1 || c2) return [c1 || c2!];
    }

    const single = matchKeyword(normalized);
    if (single) return [single];

    return [fallback || '#94a3b8'];
}

export const BeltDistributionChart: React.FC<BeltDistributionChartProps> = ({ distribution, total, isLoading: externalLoading }) => {
    const [items, setItems] = useState<BeltItem[]>(distribution || []);
    const [totalCount, setTotalCount] = useState<number>(total ?? 0);
    const [internalLoading, setInternalLoading] = useState<boolean>(!distribution && externalLoading === undefined);

    useEffect(() => {
        if (distribution) {
            setItems(distribution);
            setTotalCount(total ?? distribution.reduce((s, i) => s + i.value, 0));
            setInternalLoading(false);
            return;
        }
        if (externalLoading !== undefined) {
            return;
        }
        setInternalLoading(true);
        analyticsService.getClubMetrics()
            .then(m => {
                setItems(m.beltDistribution || []);
                setTotalCount(m.totalStudents ?? 0);
            })
            .catch(() => {})
            .finally(() => setInternalLoading(false));
    }, [distribution, total, externalLoading]);

    const showSkeleton = externalLoading ?? internalLoading;

    let cumulative = 0;

    return (
        <div className="theme-card-luxury p-6 flex flex-col">
            <span
                className="pointer-events-none absolute top-0 left-0 h-[2.5px] w-24 bg-gradient-to-r from-[var(--theme-primary)] via-[var(--theme-gold)] to-transparent"
                aria-hidden="true"
            />

            <h2 className="text-base font-extrabold text-gray-900 mb-6 flex items-center gap-2.5">
                <span className="w-1 h-5 rounded-full bg-[var(--theme-primary)]" />
                <span>Distribución de Alumnos por Cinturón</span>
            </h2>

            {showSkeleton ? (
                <SkeletonDonutChart legendRows={3} />
            ) : (
                <div className="flex-1 flex items-center justify-between gap-4">
                {/* SVG Donut Chart */}
                <div className="relative w-36 h-36 flex-shrink-0">
                    <svg viewBox="-2.5 -2.5 41 41" className="w-full h-full transform -rotate-90">
                        <defs>
                            {items.map((item, idx) => {
                                const [c1, c2] = resolveBeltColors(item.label, item.color);
                                if (!c2) return null;
                                return (
                                    <linearGradient key={`grad-${idx}`} id={`belt-grad-${idx}`} x1="0%" y1="0%" x2="100%" y2="100%">
                                        <stop offset="45%" stopColor={c1} />
                                        <stop offset="55%" stopColor={c2} />
                                    </linearGradient>
                                );
                            })}
                        </defs>
                        {items.length === 0 ? (
                            <circle cx="18" cy="18" r="15.91549430918954" fill="transparent" stroke="#f1f5f9" strokeWidth="7"></circle>
                        ) : (
                            items.map((item, idx) => {
                                const pct = totalCount > 0 ? (item.value / totalCount) * 100 : 0;
                                const offset = -cumulative;
                                cumulative += pct;
                                const [c1, c2] = resolveBeltColors(item.label, item.color);
                                const strokeColor = c2 ? `url(#belt-grad-${idx})` : c1;
                                return (
                                    <circle
                                        key={idx}
                                        cx="18"
                                        cy="18"
                                        r="15.91549430918954"
                                        fill="transparent"
                                        stroke={strokeColor}
                                        strokeWidth="7"
                                        strokeDasharray={`${pct} 100`}
                                        strokeDashoffset={offset}
                                    />
                                );
                            })
                        )}
                    </svg>
                    {/* Inner Text */}
                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                        <span className="text-2xl font-black text-gray-900 leading-none">{totalCount}</span>
                        <span className="text-[11px] font-medium text-gray-500 mt-1">Alumnos</span>
                    </div>
                </div>

                {/* Legend */}
                <div className="flex-1 space-y-2.5 min-w-0">
                    {items.length === 0 ? (
                        <p className="text-xs text-gray-400">Sin alumnos registrados</p>
                    ) : (
                        items.map((item, index) => {
                            const [c1, c2] = resolveBeltColors(item.label, item.color);
                            const dotStyle = c2
                                ? { background: `linear-gradient(135deg, ${c1} 50%, ${c2} 50%)` }
                                : { backgroundColor: c1 };
                            return (
                                <div key={index} className="flex items-center justify-between text-xs gap-2">
                                    <div className="flex items-center space-x-2 min-w-0">
                                        <div
                                            className="w-3 h-3 rounded-full shrink-0 ring-1 ring-black/15 shadow-xs"
                                            style={dotStyle}
                                        ></div>
                                        <span className="text-gray-700 font-semibold truncate">{item.label}</span>
                                    </div>
                                    <div className="flex items-center space-x-3 shrink-0">
                                        <span className="font-bold text-gray-900">{item.value}</span>
                                        <span className="text-gray-400 w-12 text-right">({item.percentage})</span>
                                    </div>
                                </div>
                            );
                        })
                    )}
                </div>
                </div>
            )}
        </div>
    );
};
