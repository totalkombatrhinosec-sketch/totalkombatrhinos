import React from 'react';
import { FiFolder, FiAlertCircle, FiClock } from 'react-icons/fi';

interface DocsMetricsRowProps {
    total?: number;
    pdfCount?: number;
    imageCount?: number;
}

export const DocsMetricsRow: React.FC<DocsMetricsRowProps> = ({ total = 0, pdfCount = 0, imageCount = 0 }) => {
    return (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6 mt-5">
            
            <div className="theme-card-luxury p-4 flex flex-col justify-between min-w-0">
                <span className="pointer-events-none absolute top-0 left-0 h-[2.5px] w-20 bg-gradient-to-r from-[var(--theme-primary)] via-[var(--theme-gold)] to-transparent" aria-hidden="true" />
                <div>
                    <div className="flex items-center gap-2.5 mb-2.5">
                        <div className="theme-squircle-red w-9 h-9 rounded-xl text-white flex items-center justify-center -rotate-3 shrink-0">
                            <FiFolder className="text-base" />
                        </div>
                        <h3 className="text-xs font-bold text-gray-500 leading-tight">Total documentos</h3>
                    </div>
                    <p className="text-xl font-black text-gray-900 leading-snug">{total}</p>
                </div>
                <p className="text-[11px] text-gray-500 mt-2.5 pt-2 border-t border-gray-100 leading-snug truncate">Archivos digitalizados</p>
            </div>

            <div className="theme-card-luxury p-4 flex flex-col justify-between min-w-0">
                <span className="pointer-events-none absolute top-0 left-0 h-[2.5px] w-20 bg-gradient-to-r from-[var(--theme-gold)] via-[var(--theme-primary)] to-transparent" aria-hidden="true" />
                <div>
                    <div className="flex items-center gap-2.5 mb-2.5">
                        <div className="theme-squircle-gold w-9 h-9 rounded-xl text-gray-950 flex items-center justify-center -rotate-3 shrink-0">
                            <FiAlertCircle className="text-base" />
                        </div>
                        <h3 className="text-xs font-bold text-gray-500 leading-tight">Documentos PDF</h3>
                    </div>
                    <p className="text-xl font-black text-gray-900 leading-snug">{pdfCount}</p>
                </div>
                <p className="text-[11px] text-gray-500 mt-2.5 pt-2 border-t border-gray-100 leading-snug truncate">Certificados y fichas</p>
            </div>

            <div className="theme-card-luxury p-4 flex flex-col justify-between min-w-0">
                <span className="pointer-events-none absolute top-0 left-0 h-[2.5px] w-20 bg-gradient-to-r from-[var(--theme-obsidian)] via-[var(--theme-gold)] to-transparent" aria-hidden="true" />
                <div>
                    <div className="flex items-center gap-2.5 mb-2.5">
                        <div className="theme-squircle-dark w-9 h-9 rounded-xl text-white flex items-center justify-center -rotate-3 shrink-0">
                            <FiClock className="text-base" />
                        </div>
                        <h3 className="text-xs font-bold text-gray-500 leading-tight">Imágenes</h3>
                    </div>
                    <p className="text-xl font-black text-gray-900 leading-snug">{imageCount}</p>
                </div>
                <p className="text-[11px] text-gray-500 mt-2.5 pt-2 border-t border-gray-100 leading-snug truncate">Identificaciones y fotos</p>
            </div>

        </div>
    );
};
