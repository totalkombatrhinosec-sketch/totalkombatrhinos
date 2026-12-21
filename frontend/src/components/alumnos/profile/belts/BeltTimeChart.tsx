import React, { useMemo } from 'react';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts';
import type { BeltPromotion } from '../../../../types/taekwondo.types';
import { differenceInDays, parseISO } from 'date-fns';

interface BeltTimeChartProps {
    promotions: BeltPromotion[];
    isLoading: boolean;
}

export const BeltTimeChart: React.FC<BeltTimeChartProps> = ({ promotions, isLoading }) => {
    const data = useMemo(() => {
        if (!promotions || promotions.length === 0) return null;
        
        // Sort promotions ascending by date
        const sorted = [...promotions].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
        
        const chartData = [];
        let totalDays = 0;

        for (let i = 0; i < sorted.length; i++) {
            const currentPromo = sorted[i];
            const beltName = currentPromo.toBelt?.name || 'Cinturón';
            const beltColor = currentPromo.toBelt?.color || '#cbd5e1'; // default gray

            // Time spent is difference between next promotion and this one, 
            // or if it's the current belt, difference between today and this promotion.
            let days = 0;
            if (i < sorted.length - 1) {
                days = differenceInDays(parseISO(sorted[i + 1].date), parseISO(currentPromo.date));
            } else {
                days = differenceInDays(new Date(), parseISO(currentPromo.date));
            }
            
            // To ensure it shows up on chart even if days is 0 (promoted today), give it a min value of 1 day
            const displayDays = Math.max(1, days);
            totalDays += displayDays;

            let finalColor = beltColor;
            if (finalColor.toUpperCase() === '#FFFFFF' || finalColor.toUpperCase() === '#FFF') {
                finalColor = '#f1f5f9'; // Slightly gray so it doesn't blend with background
            }

            chartData.push({
                name: beltName,
                value: displayDays,
                actualDays: days,
                color: finalColor,
                secondaryColor: currentPromo.toBelt?.secondaryColor
            });
        }

        return { chartData, totalDays };
    }, [promotions]);

    if (isLoading) {
        return (
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 min-h-[300px] flex flex-col justify-between animate-pulse">
                <div className="h-4 w-40 rounded bg-gray-200" />
                <div className="flex items-end justify-around gap-3 h-44 my-4">
                    {[60, 85, 45, 95, 70].map((h, i) => (
                        <div key={i} className="w-10 rounded-t-lg bg-gray-200/80" style={{ height: `${h}%` }} />
                    ))}
                </div>
                <div className="h-3 w-28 rounded bg-gray-100 mx-auto" />
            </div>
        );
    }

    if (!data || data.chartData.length === 0) {
        return (
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 flex flex-col items-center justify-center min-h-[300px] text-gray-400">
                <p className="text-sm font-semibold mb-1">Sin historial de grados</p>
                <p className="text-xs text-gray-400 text-center">Registra una promoción para ver el progreso.</p>
            </div>
        );
    }

    const { chartData, totalDays } = data;

    const CustomTooltip = ({ active, payload }: any) => {
        if (active && payload && payload.length) {
            const dataPayload = payload[0].payload;
            const actualDays = Math.max(0, dataPayload.actualDays || 0);
            
            let timeString = '';
            if (actualDays === 0) {
                timeString = 'Reciente';
            } else {
                const months = Math.floor(actualDays / 30);
                const days = actualDays % 30;
                if (months > 0) timeString += `${months} mes${months > 1 ? 'es' : ''} `;
                if (days > 0) timeString += `${days} día${days !== 1 ? 's' : ''}`;
            }

            return (
                <div className="bg-gray-800 text-white text-xs px-3 py-2 rounded-lg shadow-lg border border-gray-700">
                    <p className="font-bold mb-1">{dataPayload.name}</p>
                    <p className="text-gray-300">Tiempo: <span className="text-white font-medium">{timeString}</span></p>
                </div>
            );
        }
        return null;
    };

    return (
        <div className="theme-card-luxury p-6">
            <span
                className="pointer-events-none absolute top-0 left-0 h-[2.5px] w-24 bg-gradient-to-r from-[var(--theme-gold)] via-[var(--theme-primary)] to-transparent"
                aria-hidden="true"
            />
            <h3 className="text-base font-extrabold text-gray-900 mb-6 flex items-center gap-2.5">
                <span className="w-1 h-5 rounded-full bg-[var(--theme-primary)]" />
                <span>Tiempo en cada cinturón</span>
            </h3>
            
            <div className="relative h-[220px] w-full flex items-center justify-center">
                {/* Center text for Total - rendered first so it's behind the tooltip */}
                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none z-0">
                    <span className="text-2xl font-black text-gray-800 leading-none">{totalDays}</span>
                    <span className="text-[10px] text-gray-500 font-semibold uppercase tracking-wider mt-1">Días total</span>
                </div>

                <div className="relative z-10 w-full h-full">
                    <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                            <defs>
                                {chartData.map((entry: any, index: number) => {
                                    if (entry.secondaryColor) {
                                        return (
                                            <linearGradient id={`grad-${index}`} key={`grad-${index}`} x1="0" y1="0" x2="1" y2="1">
                                                <stop offset="0%" stopColor={entry.color} />
                                                <stop offset="100%" stopColor={entry.secondaryColor} />
                                            </linearGradient>
                                        );
                                    }
                                    return null;
                                })}
                            </defs>
                            <Pie
                                data={chartData}
                                cx="50%"
                                cy="50%"
                                innerRadius={60}
                                outerRadius={85}
                                paddingAngle={2}
                                dataKey="value"
                                stroke="#f8fafc"
                                strokeWidth={2}
                            >
                                {chartData.map((entry: any, index: number) => (
                                    <Cell key={`cell-${index}`} fill={entry.secondaryColor ? `url(#grad-${index})` : entry.color} />
                                ))}
                            </Pie>
                            <Tooltip content={<CustomTooltip />} wrapperStyle={{ zIndex: 100 }} />
                        </PieChart>
                    </ResponsiveContainer>
                </div>
            </div>
            
            <div className="mt-4 flex flex-wrap justify-center gap-x-4 gap-y-2">
                {chartData.map((entry: any, i: number) => (
                    <div key={i} className="flex items-center gap-1.5">
                        <span 
                            className="w-3 h-3 rounded-full shadow-sm border border-black/10" 
                            style={{ 
                                background: entry.secondaryColor 
                                    ? `linear-gradient(to right, ${entry.color} 50%, ${entry.secondaryColor} 50%)`
                                    : entry.color 
                            }} 
                        />
                        <span className="text-[10px] font-medium text-gray-600">{entry.name}</span>
                    </div>
                ))}
            </div>
        </div>
    );
};
