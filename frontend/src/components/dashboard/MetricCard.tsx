import React, { useMemo } from 'react';

interface MetricCardProps {
    title: string;
    value: string | number;
    trend?: {
        value: string;
        isPositive: boolean;
        text: string;
    };
    icon: React.ReactNode;
    iconBgColor?: string;
    chartColor?: string;
    sparklineData?: number[];
    variant?: 'red' | 'gold' | 'dark';
}

export const MetricCard: React.FC<MetricCardProps> = ({
    title,
    value,
    trend,
    icon,
    chartColor = 'stroke-red-600',
    sparklineData,
    variant,
}) => {
    const resolvedVariant: 'red' | 'gold' | 'dark' =
        variant ||
        (chartColor.includes('yellow') || chartColor.includes('green') || chartColor.includes('amber')
            ? 'gold'
            : chartColor.includes('blue') || chartColor.includes('slate') || chartColor.includes('gray')
                ? 'dark'
                : 'red');

    const squircleClass =
        resolvedVariant === 'gold'
            ? 'theme-squircle-gold'
            : resolvedVariant === 'dark'
                ? 'theme-squircle-dark'
                : 'theme-squircle-red';

    const topLineGradient =
        resolvedVariant === 'gold'
            ? 'from-[#d49a2a] via-[#f5c451]/60 to-transparent'
            : resolvedVariant === 'dark'
                ? 'from-[#1e293b] via-[#475569]/50 to-transparent'
                : 'from-[#dc2626] via-[#ef4444]/50 to-transparent';

    const barColor =
        resolvedVariant === 'gold'
            ? 'bg-gradient-to-r from-[#c48a24] to-[#f5c451]'
            : resolvedVariant === 'dark'
                ? 'bg-gradient-to-r from-[#1e293b] to-[#0f172a]'
                : 'bg-gradient-to-r from-[#b91c1c] to-[#ef4444]';

    const strokeColor =
        resolvedVariant === 'gold'
            ? '#d49a2a'
            : resolvedVariant === 'dark'
                ? '#1e293b'
                : '#dc2626';

    const hasVariation = useMemo(() => {
        if (!sparklineData || sparklineData.length < 2) return false;
        return Math.max(...sparklineData) !== Math.min(...sparklineData);
    }, [sparklineData]);

    const { linePath, areaPath } = useMemo(() => {
        const series = sparklineData && sparklineData.length >= 2 ? sparklineData : [0, 0, 0, 0, 0, 0, 0];
        const max = Math.max(...series);
        const min = Math.min(...series);
        const range = max - min;

        const points = series.map((val, idx) => {
            const x = (idx / (series.length - 1)) * 100;
            const y = range === 0 ? 22 : 24 - ((val - min) / range) * 18;
            return { x: Number(x.toFixed(1)), y: Number(y.toFixed(1)) };
        });

        const line = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
        const area = `${line} L 100 30 L 0 30 Z`;
        return { linePath: line, areaPath: area };
    }, [sparklineData]);

    return (
        <div className="theme-card-luxury shrink-0 p-5 sm:p-6 flex flex-col justify-between transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg">
            {/* Refined top-left gradient accent hairline */}
            <span
                className={`pointer-events-none absolute top-0 left-0 h-[2.5px] w-24 bg-gradient-to-r ${topLineGradient}`}
                aria-hidden="true"
            />

            {/* Right subtle ghost watermark icon */}
            <div
                className="pointer-events-none absolute right-5 top-1/2 -translate-y-1/2 text-gray-900/[0.045] scale-[2.1]"
                aria-hidden="true"
            >
                {icon}
            </div>

            <div className="flex items-center space-x-4 mb-5 relative z-10">
                <div
                    className={`w-12 h-12 rounded-2xl flex items-center justify-center text-white -rotate-6 shrink-0 ${squircleClass}`}
                >
                    {icon}
                </div>
                <div className="min-w-0">
                    <p className="text-gray-500 text-xs font-semibold tracking-wide mb-1 truncate">{title}</p>
                    <div className="flex items-baseline space-x-2">
                        <h3 className="text-3xl font-extrabold text-gray-900 tracking-tight leading-none">{value}</h3>
                        {trend && (
                            <span className={`text-xs font-bold ${trend.isPositive ? 'text-emerald-600' : 'text-red-600'}`}>
                                {trend.isPositive ? '+' : ''}{trend.value}
                            </span>
                        )}
                    </div>
                </div>
            </div>

            {/* Bottom Comparison Row + Sleek Theme Bar / Sparkline */}
            <div className="pt-1 flex items-center gap-3 relative z-10">
                {trend && (
                    <p className="text-[11px] font-medium text-gray-400 whitespace-nowrap shrink-0">
                        vs. {trend.text}
                    </p>
                )}
                {hasVariation ? (
                    <svg className="w-full h-5" preserveAspectRatio="none" viewBox="0 0 100 30" fill="none" aria-hidden="true">
                        <path d={linePath} stroke={strokeColor} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                        <path d={areaPath} fill={strokeColor} fillOpacity="0.1" />
                    </svg>
                ) : (
                    <div className="flex-1 h-1.5 rounded-full bg-gray-100 overflow-hidden">
                        <div className={`h-full w-full rounded-full ${barColor}`} />
                    </div>
                )}
            </div>
        </div>
    );
};
