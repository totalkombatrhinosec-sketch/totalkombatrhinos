import React, { useState, useEffect } from 'react';
import { FiSearch, FiMessageCircle, FiMail, FiBell } from 'react-icons/fi';
import { communicationService } from '../../../../services/communication.service';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { SkeletonTableRows } from '../../../../components/ui';

export const HistoryTab: React.FC = () => {
    const [campaigns, setCampaigns] = useState<any[]>([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        communicationService.getCampaigns()
            .then(res => setCampaigns(res.data || []))
            .catch(err => console.error('Error loading campaign history:', err))
            .finally(() => setIsLoading(false));
    }, []);

    const getChannelBadge = (channel: string) => {
        switch (channel) {
            case 'whatsapp':
                return (
                    <span className="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-green-50 text-green-600 border border-green-100" title="WhatsApp">
                        <FiMessageCircle className="text-lg" />
                    </span>
                );
            case 'email':
                return (
                    <span className="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-blue-50 text-blue-600 border border-blue-100" title="Email">
                        <FiMail className="text-lg" />
                    </span>
                );
            case 'push':
                return (
                    <span className="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-red-50 text-[var(--theme-primary)] border border-red-100" title="Push App">
                        <FiBell className="text-lg" />
                    </span>
                );
            default:
                return (
                    <span className="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-gray-50 text-gray-500 border border-gray-200">
                        <FiMail className="text-lg" />
                    </span>
                );
        }
    };

    const filtered = campaigns.filter(c =>
        !searchTerm ||
        c.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        c.message.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col md:flex-row justify-between gap-4">
                <div className="flex flex-1 gap-3 max-w-xl">
                    <div className="relative flex-1">
                        <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                        <input
                            type="text"
                            placeholder="Buscar en el historial de envíos..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-10 pr-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[var(--theme-primary)]/20 focus:border-[var(--theme-primary)] transition-all shadow-sm"
                        />
                    </div>
                </div>
            </div>

            {/* List */}
            <div className="theme-card-luxury overflow-hidden relative">
                <span className="pointer-events-none absolute top-0 left-0 h-[2.5px] w-28 bg-gradient-to-r from-[var(--theme-primary)] via-[var(--theme-gold)] to-transparent" aria-hidden="true" />
                <div className="p-6 border-b border-gray-100 flex items-center justify-between bg-gray-50/40">
                    <div>
                        <h3 className="text-lg font-extrabold text-gray-900 flex items-center gap-2">
                            <span className="w-1 h-4 rounded-full bg-[var(--theme-primary)]" />
                            <span>Historial de Envíos</span>
                        </h3>
                        <p className="text-sm text-gray-500 mt-1">Registro de todas las campañas, correos y notificaciones enviadas.</p>
                    </div>
                    <span className="text-xs font-bold text-gray-600 bg-white border border-gray-200/80 px-3 py-1 rounded-full shadow-sm">
                        {filtered.length} envío{filtered.length === 1 ? '' : 's'}
                    </span>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm min-w-[700px]">
                        <thead>
                            <tr className="bg-gray-50/50 border-b border-gray-100">
                                <th className="py-4 px-6 font-bold text-gray-500 text-xs uppercase tracking-wider">Campaña / Mensaje</th>
                                <th className="py-4 px-6 font-bold text-gray-500 text-xs uppercase tracking-wider">Fecha de Envío</th>
                                <th className="py-4 px-6 font-bold text-gray-500 text-xs uppercase tracking-wider text-center">Receptores</th>
                                <th className="py-4 px-6 font-bold text-gray-500 text-xs uppercase tracking-wider text-center">Canal</th>
                                <th className="py-4 px-6 font-bold text-gray-500 text-xs uppercase tracking-wider text-right">Estado</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50">
                            {isLoading ? (
                                <SkeletonTableRows rows={5} columns={5} />
                            ) : filtered.length === 0 ? (
                                <tr><td colSpan={5} className="p-8 text-center text-gray-400">No hay campañas enviadas aún.</td></tr>
                            ) : (
                                filtered.map(c => (
                                    <tr key={c.id} className="hover:bg-red-50/20 transition-colors">
                                        <td className="py-4 px-6">
                                            <p className="font-bold text-gray-900">{c.title}</p>
                                            <p className="text-xs text-gray-500 line-clamp-1">{c.message}</p>
                                        </td>
                                        <td className="py-4 px-6 text-gray-600 text-xs">
                                            {c.createdAt ? format(new Date(c.createdAt), 'dd MMM yyyy - HH:mm', { locale: es }) : '-'}
                                        </td>
                                        <td className="py-4 px-6 text-center font-bold text-gray-800">{c.recipientsCount}</td>
                                        <td className="py-4 px-6">
                                            <div className="flex justify-center">{getChannelBadge(c.channel)}</div>
                                        </td>
                                        <td className="py-4 px-6 text-right">
                                            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200/70">
                                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" /> {c.status}
                                            </span>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};
