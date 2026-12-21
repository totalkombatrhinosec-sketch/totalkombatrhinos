import React from 'react';
import { FiAward } from 'react-icons/fi';
import type { BeltPromotion } from '../../../../types/taekwondo.types';
import { format, parseISO } from 'date-fns';
import { es } from 'date-fns/locale';

interface RecentPromotionsTimelineProps {
    promotions: BeltPromotion[];
    isLoading: boolean;
}

export const RecentPromotionsTimeline: React.FC<RecentPromotionsTimelineProps> = ({ promotions, isLoading }) => {
    const recent = promotions.slice(0, 5);

    return (
        <div className="theme-card-luxury p-6">
            <span className="pointer-events-none absolute top-0 left-0 h-[2.5px] w-24 bg-gradient-to-r from-[var(--theme-gold)] via-[var(--theme-primary)] to-transparent" aria-hidden="true" />
            <div className="flex justify-between items-center mb-6">
                <h3 className="text-sm font-extrabold text-gray-900 flex items-center gap-2">
                    <span className="w-1 h-4 rounded-full bg-[var(--theme-gold)]" />
                    <span>Promociones recientes</span>
                </h3>
            </div>

            {isLoading ? (
                <div className="space-y-5 animate-pulse">
                    {[1, 2, 3].map(i => (
                        <div key={i} className="flex gap-3">
                            <div className="w-2 h-2 rounded-full bg-gray-200 mt-2 flex-shrink-0" />
                            <div className="space-y-1.5 flex-1">
                                <div className="w-32 h-3 bg-gray-100 rounded" />
                                <div className="w-20 h-2.5 bg-gray-100 rounded" />
                            </div>
                        </div>
                    ))}
                </div>
            ) : recent.length === 0 ? (
                <div className="text-center py-8 text-gray-400">
                    <FiAward className="text-3xl mx-auto mb-2 opacity-40" />
                    <p className="text-sm font-semibold">Sin promociones</p>
                </div>
            ) : (
                <div className="relative pl-6 space-y-6">
                    <div className="absolute top-2 bottom-2 left-2.5 w-px bg-gray-200" />

                    {recent.map((promo, i) => {
                        const dateStr = promo.date
                            ? format(parseISO(promo.date), 'dd MMM yyyy', { locale: es })
                            : '—';

                        return (
                            <div key={promo.id} className="relative">
                                <div className="absolute -left-[23px] top-1.5 w-2 h-2 rounded-full bg-[var(--theme-primary)] border-2 border-white box-content" />

                                <div className="flex justify-between items-start">
                                    <div>
                                        <p className="text-xs font-bold text-gray-800">
                                            {promo.toBelt?.name ?? 'Grado desconocido'}
                                        </p>
                                        {promo.fromBelt && (
                                            <p className="text-[10px] text-gray-500 mt-0.5">
                                                Desde: {promo.fromBelt.name}
                                            </p>
                                        )}
                                        <p className="text-[10px] text-gray-400 mt-0.5">{dateStr}</p>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
};
