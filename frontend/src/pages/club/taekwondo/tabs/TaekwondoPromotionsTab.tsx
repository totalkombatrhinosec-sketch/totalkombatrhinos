import React, { useEffect, useState } from 'react';
import { FiSearch, FiTrendingUp, FiCheckCircle, FiCalendar, FiDownload } from 'react-icons/fi';
import { taekwondoService } from '../../../../services/taekwondo.service';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import Swal from 'sweetalert2';
import { SkeletonList, BeltIcon } from '../../../../components/ui';

export const TaekwondoPromotionsTab: React.FC = () => {
    const [promotions, setPromotions] = useState<any[]>([]);
    const [search, setSearch] = useState('');
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        taekwondoService.getPromotions()
            .then(res => setPromotions(res.data || []))
            .catch(err => console.error('Error loading promotions:', err))
            .finally(() => setIsLoading(false));
    }, []);

    const filtered = promotions.filter(p => {
        const studentName = p.student?.user ? `${p.student.user.firstName} ${p.student.user.lastName}` : '';
        const toBelt = p.toBelt?.name || '';
        const fromBelt = p.fromBelt?.name || '';
        return !search ||
            studentName.toLowerCase().includes(search.toLowerCase()) ||
            toBelt.toLowerCase().includes(search.toLowerCase()) ||
            fromBelt.toLowerCase().includes(search.toLowerCase());
    });

    const handleExport = () => {
        if (filtered.length === 0) {
            Swal.fire('Sin datos', 'No hay promociones para exportar.', 'info');
            return;
        }
        const header = 'Fecha,Alumno,Desde,Hacia,Notas\n';
        const body = filtered.map(p => {
            const name = p.student?.user ? `${p.student.user.firstName} ${p.student.user.lastName}` : 'Alumno';
            const dateStr = p.date ? format(new Date(p.date), 'yyyy-MM-dd') : '';
            return `${dateStr},"${name}","${p.fromBelt?.name || ''}","${p.toBelt?.name || ''}","${p.notes || ''}"`;
        }).join('\n');
        const blob = new Blob([header + body], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', 'promociones_taekwondo.csv');
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    };

    return (
        <div className="space-y-6">
            {/* Header & Actions */}
            <div className="flex flex-col md:flex-row justify-between gap-4">
                <div className="flex flex-1 gap-3 max-w-xl">
                    <div className="relative flex-1">
                        <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                        <input
                            type="text"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Buscar alumno o grado..."
                            className="w-full pl-10 pr-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[var(--theme-primary)]/20 focus:border-[var(--theme-primary)] transition-all shadow-sm"
                        />
                    </div>
                </div>
                <button
                    onClick={handleExport}
                    className="bg-gradient-to-r from-[#111118] to-[#27272f] border border-[var(--theme-gold)]/30 text-white px-4 py-2.5 rounded-xl flex items-center gap-2 text-sm font-bold shadow-sm hover:brightness-110 transition-all"
                >
                    <FiDownload className="text-[var(--theme-gold)]" />
                    <span>Exportar Registro</span>
                </button>
            </div>

            {/* List */}
            <div className="theme-card-luxury overflow-hidden relative">
                <span className="pointer-events-none absolute top-0 left-0 h-[2.5px] w-28 bg-gradient-to-r from-[var(--theme-primary)] via-[var(--theme-gold)] to-transparent" aria-hidden="true" />
                <div className="p-6 border-b border-gray-100 flex items-center justify-between bg-gray-50/40">
                    <div>
                        <h3 className="text-lg font-extrabold text-gray-900 flex items-center gap-2">
                            <span className="w-1 h-4 rounded-full bg-[var(--theme-primary)]" />
                            <FiTrendingUp className="text-[var(--theme-primary)]" /> Registro de Promociones
                        </h3>
                        <p className="text-sm text-gray-500 mt-1">Historial inmutable de ascensos de grado.</p>
                    </div>
                    <span className="text-xs font-bold text-gray-600 bg-white border border-gray-200/80 px-3 py-1 rounded-full shadow-sm">
                        {filtered.length} ascenso{filtered.length === 1 ? '' : 's'}
                    </span>
                </div>

                <div className="p-6 relative">
                    {isLoading ? (
                        <SkeletonList rows={4} className="space-y-4" />
                    ) : filtered.length === 0 ? (
                        <p className="text-sm text-gray-400 text-center py-8">No hay promociones registradas aún.</p>
                    ) : (
                        <div className="space-y-6">
                            {filtered.map((promo) => {
                                const name = promo.student?.user
                                    ? `${promo.student.user.firstName} ${promo.student.user.lastName}`
                                    : 'Alumno';
                                return (
                                    <div key={promo.id} className="relative flex flex-col md:flex-row gap-4 p-4 rounded-2xl border border-gray-100 bg-white hover:border-[var(--theme-gold)]/50 hover:shadow-sm transition-all">
                                        <div className="hidden md:flex flex-col items-center z-10 w-10 shrink-0 justify-center">
                                            <div className="theme-squircle-gold w-9 h-9 rounded-xl flex items-center justify-center text-gray-950 -rotate-3">
                                                <FiCheckCircle className="text-base" />
                                            </div>
                                        </div>
                                        <div className="flex-1 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                                            <div>
                                                <p className="font-extrabold text-gray-900 capitalize">{name}</p>
                                                <p className="text-xs text-gray-500 mt-0.5">{promo.notes || 'Ascenso de grado'}</p>
                                            </div>
                                            <div className="flex flex-wrap items-center gap-3">
                                                <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-bold bg-amber-50/70 border border-amber-200/80 text-gray-800">
                                                    <BeltIcon color={promo.fromBelt?.name || 'Blanco'} className="w-4 h-2 shrink-0" />
                                                    <span>{promo.fromBelt?.name || 'Inicial'}</span>
                                                    <span className="text-[var(--theme-primary)] font-black">→</span>
                                                    <BeltIcon color={promo.toBelt?.name || 'Blanco'} className="w-4 h-2 shrink-0" />
                                                    <span>{promo.toBelt?.name || 'N/A'}</span>
                                                </span>
                                                <span className="text-xs font-semibold text-gray-500 flex items-center gap-1.5 bg-gray-50 border border-gray-200/70 px-2.5 py-1 rounded-lg">
                                                    <FiCalendar className="text-[var(--theme-primary)]" /> {promo.date ? format(new Date(promo.date), 'dd MMM yyyy', { locale: es }) : '-'}
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};
