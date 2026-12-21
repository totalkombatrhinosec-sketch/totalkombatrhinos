import React from 'react';
import { FiMessageSquare, FiActivity, FiShield, FiHeart } from 'react-icons/fi';

interface NotesMetricsRowProps {
    total?: number;
    technical?: number;
    behavior?: number;
    medical?: number;
}

export const NotesMetricsRow: React.FC<NotesMetricsRowProps> = ({ total = 0, technical = 0, behavior = 0, medical = 0 }) => {
    return (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-6 mt-5">
            
            <div className="theme-card-luxury p-4 flex flex-col justify-between min-w-0">
                <span className="pointer-events-none absolute top-0 left-0 h-[2.5px] w-20 bg-gradient-to-r from-[var(--theme-primary)] via-[var(--theme-gold)] to-transparent" aria-hidden="true" />
                <div>
                    <div className="flex items-center gap-2.5 mb-2.5">
                        <div className="theme-squircle-red w-9 h-9 rounded-xl text-white flex items-center justify-center -rotate-3 shrink-0">
                            <FiMessageSquare className="text-base" />
                        </div>
                        <h3 className="text-xs font-bold text-gray-500 leading-tight">Total notas</h3>
                    </div>
                    <p className="text-xl font-black text-gray-900 leading-snug">{total}</p>
                </div>
                <p className="text-[11px] text-gray-500 mt-2.5 pt-2 border-t border-gray-100 leading-snug truncate">En el historial</p>
            </div>

            <div className="theme-card-luxury p-4 flex flex-col justify-between min-w-0">
                <span className="pointer-events-none absolute top-0 left-0 h-[2.5px] w-20 bg-gradient-to-r from-[var(--theme-obsidian)] via-[var(--theme-gold)] to-transparent" aria-hidden="true" />
                <div>
                    <div className="flex items-center gap-2.5 mb-2.5">
                        <div className="theme-squircle-dark w-9 h-9 rounded-xl text-white flex items-center justify-center -rotate-3 shrink-0">
                            <FiActivity className="text-base" />
                        </div>
                        <h3 className="text-xs font-bold text-gray-500 leading-tight">Técnicas</h3>
                    </div>
                    <p className="text-xl font-black text-gray-900 leading-snug">{technical}</p>
                </div>
                <p className="text-[11px] text-gray-500 mt-2.5 pt-2 border-t border-gray-100 leading-snug truncate">Evolución deportiva</p>
            </div>

            <div className="theme-card-luxury p-4 flex flex-col justify-between min-w-0">
                <span className="pointer-events-none absolute top-0 left-0 h-[2.5px] w-20 bg-gradient-to-r from-[var(--theme-gold)] via-[var(--theme-primary)] to-transparent" aria-hidden="true" />
                <div>
                    <div className="flex items-center gap-2.5 mb-2.5">
                        <div className="theme-squircle-gold w-9 h-9 rounded-xl text-gray-950 flex items-center justify-center -rotate-3 shrink-0">
                            <FiShield className="text-base" />
                        </div>
                        <h3 className="text-xs font-bold text-gray-500 leading-tight">Comportamiento</h3>
                    </div>
                    <p className="text-xl font-black text-gray-900 leading-snug">{behavior}</p>
                </div>
                <p className="text-[11px] text-gray-500 mt-2.5 pt-2 border-t border-gray-100 leading-snug truncate">Observaciones de conducta</p>
            </div>

            <div className="theme-card-luxury p-4 flex flex-col justify-between min-w-0">
                <span className="pointer-events-none absolute top-0 left-0 h-[2.5px] w-20 bg-gradient-to-r from-[var(--theme-primary)] via-[var(--theme-gold)] to-transparent" aria-hidden="true" />
                <div>
                    <div className="flex items-center gap-2.5 mb-2.5">
                        <div className="theme-squircle-red w-9 h-9 rounded-xl text-white flex items-center justify-center -rotate-3 shrink-0">
                            <FiHeart className="text-base" />
                        </div>
                        <h3 className="text-xs font-bold text-gray-500 leading-tight">Médicas</h3>
                    </div>
                    <p className="text-xl font-black text-gray-900 leading-snug">{medical}</p>
                </div>
                <p className="text-[11px] text-[var(--theme-primary)] font-semibold mt-2.5 pt-2 border-t border-gray-100 leading-snug truncate">Registro activo</p>
            </div>

        </div>
    );
};
