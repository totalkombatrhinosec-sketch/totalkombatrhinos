import React, { useEffect, useState } from 'react';
import { FiAward } from 'react-icons/fi';
import type { BeltPromotion } from '../../../../types/taekwondo.types';
import { format, parseISO } from 'date-fns';
import { es } from 'date-fns/locale';
import { BeltIcon } from '../../../ui';
import { useClubStore } from '../../../../store/club.store';
import { settingsService } from '../../../../services/settings.service';
import { generateBeltPromotionCertificatePdf } from '../../../../utils/beltCertificatePdf';

interface BeltsHistoryTableProps {
    promotions: BeltPromotion[];
    isLoading: boolean;
    studentName?: string;
}

export const BeltsHistoryTable: React.FC<BeltsHistoryTableProps> = ({ promotions, isLoading, studentName }) => {
    const { clubDetails, fetchClubDetails } = useClubStore();
    const [downloadingId, setDownloadingId] = useState<string | null>(null);

    useEffect(() => {
        if (!clubDetails) {
            fetchClubDetails();
        }
    }, [clubDetails, fetchClubDetails]);

    const handleDownloadCertificate = async (promo: BeltPromotion) => {
        setDownloadingId(promo.id);
        try {
            let latestClub = clubDetails;
            try {
                latestClub = await settingsService.getMyClub();
            } catch {
                // Use cached clubDetails if request fails
            }
            await generateBeltPromotionCertificatePdf(promo, studentName, latestClub);
        } finally {
            setDownloadingId(null);
        }
    };
    return (
        <div className="theme-card-luxury overflow-hidden flex flex-col min-w-0">
            <span
                className="pointer-events-none absolute top-0 left-0 h-[2.5px] w-28 bg-gradient-to-r from-[var(--theme-primary)] via-[var(--theme-gold)] to-transparent"
                aria-hidden="true"
            />
            <div className="p-5 border-b border-gray-100 flex justify-between items-center">
                <h3 className="text-base font-extrabold text-gray-900 flex items-center gap-2.5">
                    <span className="w-1 h-5 rounded-full bg-[var(--theme-primary)]" />
                    <span>Historial de cinturones</span>
                </h3>
                <span className="text-xs font-semibold text-gray-400">{promotions.length} promociones</span>
            </div>

            <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse min-w-[600px]">
                    <thead>
                        <tr className="border-b border-gray-100 text-[10px] uppercase tracking-wider text-gray-400 font-semibold">
                            <th className="p-4 w-10 text-center">#</th>
                            <th className="p-4">Grado anterior</th>
                            <th className="p-4">Nuevo grado</th>
                            <th className="p-4">Fecha obtenida</th>
                            <th className="p-4">Notas</th>
                            <th className="p-4 text-center">Acciones</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50 text-sm">
                        {isLoading ? (
                            Array.from({ length: 4 }).map((_, i) => (
                                <tr key={i} className="animate-pulse">
                                    <td className="p-4"><div className="w-4 h-3 bg-gray-100 rounded mx-auto" /></td>
                                    <td className="p-4"><div className="w-20 h-3 bg-gray-100 rounded" /></td>
                                    <td className="p-4"><div className="w-20 h-3 bg-gray-100 rounded" /></td>
                                    <td className="p-4"><div className="w-20 h-3 bg-gray-100 rounded" /></td>
                                    <td className="p-4"><div className="w-28 h-3 bg-gray-100 rounded" /></td>
                                    <td className="p-4"><div className="w-6 h-6 bg-gray-100 rounded mx-auto" /></td>
                                </tr>
                            ))
                        ) : promotions.length === 0 ? (
                            <tr>
                                <td colSpan={6} className="py-16 text-center text-gray-400">
                                    <FiAward className="text-3xl mx-auto mb-2 opacity-40" />
                                    <p className="font-semibold text-sm">Sin historial de cinturones</p>
                                    <p className="text-xs mt-1">Aún no se han registrado promociones para este alumno.</p>
                                </td>
                            </tr>
                        ) : (
                            promotions.map((promo, idx) => {
                                const dateStr = promo.date
                                    ? format(parseISO(promo.date), 'dd MMM yyyy', { locale: es })
                                    : '—';
                                return (
                                    <tr key={promo.id} className="hover:bg-red-50/20 transition-colors">
                                        <td className="p-4 text-center text-gray-400 text-xs font-semibold">{promotions.length - idx}</td>
                                        <td className="p-4">
                                            {promo.fromBelt?.name ? (
                                                <div className="flex items-center gap-2">
                                                    <BeltIcon color={promo.fromBelt.name} className="w-6 h-2 shrink-0 drop-shadow-sm" />
                                                    <span className="text-gray-600 font-medium">{promo.fromBelt.name}</span>
                                                </div>
                                            ) : (
                                                <span className="text-gray-400">—</span>
                                            )}
                                        </td>
                                        <td className="p-4">
                                            {promo.toBelt?.name ? (
                                                <div className="flex items-center gap-2">
                                                    <BeltIcon color={promo.toBelt.name} className="w-7 h-2.5 shrink-0 drop-shadow-sm" />
                                                    <span className="font-extrabold text-[var(--theme-primary)]">{promo.toBelt.name}</span>
                                                </div>
                                            ) : (
                                                <span className="text-gray-400">—</span>
                                            )}
                                        </td>
                                        <td className="p-4 text-gray-700 font-medium">{dateStr}</td>
                                        <td className="p-4 text-gray-500 text-xs">{promo.notes ?? '—'}</td>
                                        <td className="p-4">
                                            <div className="flex justify-center">
                                                <button
                                                    type="button"
                                                    onClick={() => handleDownloadCertificate(promo)}
                                                    disabled={downloadingId === promo.id}
                                                    title="Descargar certificado de grado (PDF)"
                                                    className="group/btn inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gradient-to-b from-[#1a161b] to-[#0b0a0e] border border-[#d49a2a]/45 text-[11px] font-bold text-white hover:from-[#e11d2a] hover:to-[#7f0d14] hover:border-[#ff2e2e] transition-all shadow-xs disabled:opacity-60"
                                                >
                                                    <FiAward className="text-xs text-[#f5c451] group-hover/btn:text-white transition-colors" />
                                                    <span>{downloadingId === promo.id ? 'Generando...' : 'Certificado'}</span>
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })
                        )}
                    </tbody>
                </table>
            </div>

            <div className="p-4 border-t border-gray-100 flex items-center justify-between text-sm">
                <span className="text-gray-500 text-xs">Mostrando {promotions.length} registros</span>
            </div>
        </div>
    );
};
