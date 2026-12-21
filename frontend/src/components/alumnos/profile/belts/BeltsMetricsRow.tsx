import React from 'react';
import { FiTrendingUp, FiCalendar, FiStar, FiAward } from 'react-icons/fi';
import type { BeltPromotion } from '../../../../types/taekwondo.types';
import { format, parseISO, differenceInMonths } from 'date-fns';
import { es } from 'date-fns/locale';
import { BeltIcon, SkeletonMetricCard } from '../../../ui';

interface BeltsMetricsRowProps {
    promotions: BeltPromotion[];
    currentBelt?: string;
    isLoading: boolean;
}

export const BeltsMetricsRow: React.FC<BeltsMetricsRowProps> = ({ promotions, currentBelt, isLoading }) => {
    if (isLoading) {
        return (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-4 mb-5">
                {[1, 2, 3, 4, 5].map(i => <SkeletonMetricCard key={i} />)}
            </div>
        );
    }

    const lastPromo = promotions[0]; // sorted DESC from backend
    const lastPromoDate = lastPromo?.date ? parseISO(lastPromo.date) : null;
    const monthsInGrade = lastPromoDate ? Math.max(0, differenceInMonths(new Date(), lastPromoDate)) : null;

    const avgMonths = promotions.length > 1
        ? `${Math.max(0, Math.round(differenceInMonths(new Date(), parseISO(promotions[promotions.length - 1]?.date ?? new Date().toISOString())) / promotions.length))} m`
        : '—';

    return (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-4 mb-5">

            <div className="theme-card-luxury p-4 flex flex-col justify-between min-w-0">
                <span className="pointer-events-none absolute top-0 left-0 h-[2.5px] w-20 bg-gradient-to-r from-[var(--theme-primary)] via-[var(--theme-gold)] to-transparent" aria-hidden="true" />
                <div>
                    <div className="flex items-center gap-2.5 mb-2.5">
                        <div className="w-9 h-9 rounded-xl bg-gray-50 border border-gray-200/80 flex items-center justify-center shrink-0">
                            <BeltIcon color={currentBelt || 'blanco'} className="w-6 h-2.5 transform -rotate-12" />
                        </div>
                        <h3 className="text-xs font-bold text-gray-500 leading-tight">Cinturón actual</h3>
                    </div>
                    <p className="text-lg font-black text-gray-900 leading-snug capitalize">{currentBelt ?? '—'}</p>
                </div>
                <p className="text-[11px] text-gray-500 mt-2.5 pt-2 border-t border-gray-100 leading-snug">
                    {lastPromoDate ? `Desde ${format(lastPromoDate, 'dd/MM/yyyy')}` : 'Sin registro'}
                </p>
            </div>

            <div className="theme-card-luxury p-4 flex flex-col justify-between min-w-0">
                <span className="pointer-events-none absolute top-0 left-0 h-[2.5px] w-20 bg-gradient-to-r from-[var(--theme-gold)] via-[var(--theme-primary)] to-transparent" aria-hidden="true" />
                <div>
                    <div className="flex items-center gap-2.5 mb-2.5">
                        <div className="theme-squircle-red w-9 h-9 rounded-xl text-white flex items-center justify-center -rotate-3 shrink-0">
                            <FiTrendingUp className="text-base" />
                        </div>
                        <h3 className="text-xs font-bold text-gray-500 leading-tight">Total de grados</h3>
                    </div>
                    <p className="text-xl font-black text-gray-900 leading-snug">{promotions.length}</p>
                </div>
                <p className="text-[11px] text-gray-500 mt-2.5 pt-2 border-t border-gray-100 leading-snug">Promociones obtenidas</p>
            </div>

            <div className="theme-card-luxury p-4 flex flex-col justify-between min-w-0">
                <span className="pointer-events-none absolute top-0 left-0 h-[2.5px] w-20 bg-gradient-to-r from-[var(--theme-obsidian)] via-[var(--theme-gold)] to-transparent" aria-hidden="true" />
                <div>
                    <div className="flex items-center gap-2.5 mb-2.5">
                        <div className="theme-squircle-dark w-9 h-9 rounded-xl text-white flex items-center justify-center -rotate-3 shrink-0">
                            <FiCalendar className="text-base" />
                        </div>
                        <h3 className="text-xs font-bold text-gray-500 leading-tight">Tiempo en grado</h3>
                    </div>
                    <p className="text-xl font-black text-gray-900 leading-snug">
                        {monthsInGrade != null ? `${monthsInGrade} meses` : '—'}
                    </p>
                </div>
                <p className="text-[11px] text-gray-500 mt-2.5 pt-2 border-t border-gray-100 leading-snug">
                    {lastPromoDate ? `Desde ${format(lastPromoDate, 'dd/MM/yyyy')}` : '—'}
                </p>
            </div>

            <div className="theme-card-luxury p-4 flex flex-col justify-between min-w-0">
                <span className="pointer-events-none absolute top-0 left-0 h-[2.5px] w-20 bg-gradient-to-r from-[var(--theme-gold)] via-[var(--theme-primary)] to-transparent" aria-hidden="true" />
                <div>
                    <div className="flex items-center gap-2.5 mb-2.5">
                        <div className="theme-squircle-gold w-9 h-9 rounded-xl text-white flex items-center justify-center -rotate-3 shrink-0">
                            <FiAward className="text-base" />
                        </div>
                        <h3 className="text-xs font-bold text-gray-500 leading-tight">Última promoción</h3>
                    </div>
                    <p className="text-lg font-black text-gray-900 leading-snug capitalize">
                        {lastPromo?.toBelt?.name ?? '—'}
                    </p>
                </div>
                <p className="text-[11px] text-gray-500 mt-2.5 pt-2 border-t border-gray-100 leading-snug">
                    {lastPromoDate ? format(lastPromoDate, 'dd MMM yyyy', { locale: es }) : '—'}
                </p>
            </div>

            <div className="theme-card-luxury p-4 flex flex-col justify-between min-w-0">
                <span className="pointer-events-none absolute top-0 left-0 h-[2.5px] w-20 bg-gradient-to-r from-[var(--theme-primary)] via-[var(--theme-gold)] to-transparent" aria-hidden="true" />
                <div>
                    <div className="flex items-center gap-2.5 mb-2.5">
                        <div className="theme-squircle-gold w-9 h-9 rounded-xl text-white flex items-center justify-center -rotate-3 shrink-0">
                            <FiStar className="text-base" />
                        </div>
                        <h3 className="text-xs font-bold text-gray-500 leading-tight">Promedio x grado</h3>
                    </div>
                    <p className="text-xl font-black text-gray-900 leading-snug">{avgMonths}</p>
                </div>
                <p className="text-[11px] text-gray-500 mt-2.5 pt-2 border-t border-gray-100 leading-snug">Meses entre grados</p>
            </div>

        </div>
    );
};
