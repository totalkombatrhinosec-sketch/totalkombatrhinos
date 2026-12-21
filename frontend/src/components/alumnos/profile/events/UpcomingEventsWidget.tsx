import React from 'react';
import { FiCalendar, FiMapPin, FiUsers } from 'react-icons/fi';
import type { EventParticipation } from '../../../../services/events.service';

interface UpcomingEventsWidgetProps {
    participations: EventParticipation[];
    loading?: boolean;
}

export const UpcomingEventsWidget: React.FC<UpcomingEventsWidgetProps> = ({ participations, loading }) => {
    const now = new Date();
    
    // Filtrar participaciones futuras del alumno
    const upcomingList = participations
        .filter(p => p.event && new Date(p.event.date) >= now)
        .sort((a, b) => new Date(a.event!.date).getTime() - new Date(b.event!.date).getTime())
        .slice(0, 3);

    const formatDate = (dateStr: string) => {
        const d = new Date(dateStr);
        return d.toLocaleDateString('es-ES', { day: '2-digit', month: 'long', year: 'numeric' });
    };

    const calculateDaysLeft = (dateStr: string) => {
        const diffMs = new Date(dateStr).getTime() - now.getTime();
        const days = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
        return Math.max(0, days);
    };

    return (
        <div className="theme-card-luxury p-6">
            <span className="pointer-events-none absolute top-0 left-0 h-[2.5px] w-24 bg-gradient-to-r from-[var(--theme-gold)] via-[var(--theme-primary)] to-transparent" aria-hidden="true" />
            <h3 className="text-sm font-extrabold text-gray-900 mb-4 flex items-center gap-2">
                <span className="w-1 h-4 rounded-full bg-[var(--theme-gold)]" />
                <span>Próximos Eventos Agendados</span>
            </h3>
            
            {loading ? (
                <div className="space-y-3">
                    {[1, 2].map(n => (
                        <div key={n} className="h-20 bg-gray-50 rounded-xl animate-pulse"></div>
                    ))}
                </div>
            ) : upcomingList.length === 0 ? (
                <div className="text-center py-6 text-gray-400">
                    <FiCalendar className="mx-auto text-3xl mb-2 text-gray-300" />
                    <p className="text-xs font-semibold text-gray-600">No tiene eventos futuros agendados</p>
                    <p className="text-[11px] text-gray-400 mt-1">Usa el botón "Inscribir a evento" para registrarlo en las próximas actividades.</p>
                </div>
            ) : (
                <div className="space-y-4">
                    {upcomingList.map(p => {
                        const event = p.event!;
                        const isPaid = (p.paymentStatus || '').toLowerCase() === 'pagado';
                        const daysLeft = calculateDaysLeft(event.date);

                        return (
                            <div key={p.id} className="border border-gray-100 rounded-xl p-4 hover:shadow-md transition-shadow relative overflow-hidden group">
                                {/* Status bar */}
                                <div className={`absolute left-0 top-0 bottom-0 w-1 ${isPaid ? 'bg-green-500' : 'bg-amber-400'}`}></div>
                                
                                <div className="flex justify-between items-start mb-2 pl-2">
                                    <span className={`text-[9px] uppercase tracking-wider font-bold px-2 py-0.5 rounded ${
                                        event.type === 'Torneo' ? 'bg-red-50 text-red-600' : 
                                        event.type === 'Seminario' ? 'bg-purple-50 text-purple-600' : 
                                        'bg-blue-50 text-blue-600'
                                    }`}>
                                        {event.type}
                                    </span>
                                    <span className="text-[10px] font-bold text-gray-400">
                                        {daysLeft === 0 ? '¡Es hoy!' : `Faltan ${daysLeft} día${daysLeft === 1 ? '' : 's'}`}
                                    </span>
                                </div>
                                
                                <div className="pl-2">
                                    <h4 className="font-bold text-gray-800 text-sm mb-1 leading-snug">{event.name}</h4>
                                    <div className="flex items-center gap-1.5 text-[11px] text-gray-500 mb-1">
                                        <FiCalendar className="text-gray-400" />
                                        <span>{formatDate(event.date)}</span>
                                    </div>
                                    <div className="flex items-center gap-1.5 text-[11px] text-gray-500">
                                        <FiMapPin className="text-gray-400" />
                                        <span className="truncate">{event.location}</span>
                                    </div>
                                </div>
                                
                                <div className="mt-3 pt-3 border-t border-gray-50 pl-2 flex justify-between items-center">
                                    <span className={`text-[10px] font-bold uppercase tracking-wider ${isPaid ? 'text-green-600' : 'text-amber-500'}`}>
                                        {isPaid ? '✓ Inscrito / Pagado' : '⏳ Pendiente Pago'}
                                    </span>
                                    {p.category && (
                                        <span className="text-[10px] text-gray-400 font-medium">
                                            {p.category}
                                        </span>
                                    )}
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
};
