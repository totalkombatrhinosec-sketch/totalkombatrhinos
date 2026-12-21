import React from 'react';
import type { EventParticipation } from '../../../../services/events.service';

interface TrophyCabinetWidgetProps {
    participations: EventParticipation[];
    loading?: boolean;
}

export const TrophyCabinetWidget: React.FC<TrophyCabinetWidgetProps> = ({ participations, loading }) => {
    let goldCount = 0;
    let silverCount = 0;
    let bronzeCount = 0;

    participations.forEach(p => {
        const res = (p.result || '').toLowerCase();
        if (res.includes('oro') || res.includes('gold')) goldCount++;
        else if (res.includes('plata') || res.includes('silver')) silverCount++;
        else if (res.includes('bronce') || res.includes('bronze')) bronzeCount++;
    });

    const total = goldCount + silverCount + bronzeCount;

    return (
        <div className="bg-gradient-to-b from-[#0e0b0d] via-[#1a0b0e] to-[#060609] rounded-2xl shadow-lg p-6 relative overflow-hidden border border-[var(--theme-gold)]/25">
            <span className="pointer-events-none absolute top-0 left-0 right-0 h-[2.5px] bg-gradient-to-r from-[var(--theme-primary)] via-[var(--theme-gold)] to-transparent" aria-hidden="true" />
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-10 bg-[var(--theme-gold)]/20 rounded-full blur-xl"></div>
            
            <h3 className="text-sm font-extrabold text-[var(--theme-gold-light)] mb-6 text-center tracking-wider uppercase">Vitrina de Medallas</h3>
            
            {loading ? (
                <div className="h-32 flex justify-center items-end gap-4 sm:gap-8 animate-pulse">
                    {[1, 2, 3].map((i) => (
                        <div key={i} className="flex flex-col items-center">
                            <div className="h-4 w-4 rounded bg-gray-700 mb-2" />
                            <div className={`w-12 ${i === 2 ? 'h-20' : 'h-16'} rounded-t-lg bg-gray-700/80`} />
                            <div className="w-16 h-3 rounded bg-gray-700 mt-1" />
                        </div>
                    ))}
                </div>
            ) : (
                <div className="flex justify-center items-end gap-4 sm:gap-8 h-32">
                    
                    {/* Silver */}
                    <div className="flex flex-col items-center group">
                        <span className="text-xl font-bold text-gray-300 mb-2">{silverCount}</span>
                        <div className="relative">
                            <div className="w-12 h-16 bg-gradient-to-t from-gray-300 to-gray-100 rounded-t-lg shadow-[0_0_15px_rgba(209,213,219,0.3)] flex items-end justify-center pb-2 group-hover:-translate-y-2 transition-transform duration-300">
                                <span className="text-2xl drop-shadow-md">🥈</span>
                            </div>
                            {/* Shelf */}
                            <div className="w-16 h-3 bg-gray-700 rounded shadow-md mt-1 border-t border-gray-600"></div>
                        </div>
                        <span className="text-[10px] text-gray-400 mt-2 font-medium uppercase tracking-wider">Plata</span>
                    </div>

                    {/* Gold (Center, Higher) */}
                    <div className="flex flex-col items-center group">
                        <span className="text-2xl font-bold text-yellow-400 mb-2 drop-shadow-[0_0_8px_rgba(250,204,21,0.5)]">{goldCount}</span>
                        <div className="relative">
                            <div className="w-14 h-20 bg-gradient-to-t from-yellow-500 to-yellow-300 rounded-t-lg shadow-[0_0_20px_rgba(250,204,21,0.4)] flex items-end justify-center pb-2 group-hover:-translate-y-2 transition-transform duration-300 z-10">
                                <span className="text-3xl drop-shadow-lg">🥇</span>
                            </div>
                            {/* Shelf */}
                            <div className="w-20 h-4 bg-gray-700 rounded shadow-md mt-1 border-t border-gray-600 relative z-20"></div>
                        </div>
                        <span className="text-xs text-yellow-500 mt-2 font-bold uppercase tracking-widest">Oro</span>
                    </div>

                    {/* Bronze */}
                    <div className="flex flex-col items-center group">
                        <span className="text-xl font-bold text-orange-400 mb-2">{bronzeCount}</span>
                        <div className="relative">
                            <div className="w-12 h-14 bg-gradient-to-t from-orange-500 to-orange-300 rounded-t-lg shadow-[0_0_15px_rgba(249,115,22,0.3)] flex items-end justify-center pb-2 group-hover:-translate-y-2 transition-transform duration-300">
                                <span className="text-2xl drop-shadow-md">🥉</span>
                            </div>
                            {/* Shelf */}
                            <div className="w-16 h-3 bg-gray-700 rounded shadow-md mt-1 border-t border-gray-600"></div>
                        </div>
                        <span className="text-[10px] text-gray-400 mt-2 font-medium uppercase tracking-wider">Bronce</span>
                    </div>

                </div>
            )}
            
            <div className="mt-8 pt-4 border-t border-gray-700/50 text-center">
                <p className="text-xs text-gray-400">
                    {total > 0 ? `${total} medallas acumuladas en competiciones oficiales` : 'Aún sin medallas registradas'}
                </p>
            </div>
        </div>
    );
};
