import React from 'react';
import { FiFlag, FiAward, FiCalendar, FiBookOpen } from 'react-icons/fi';
import type { EventParticipation } from '../../../../services/events.service';
import { SkeletonMetricCard } from '../../../ui';

interface EventsMetricsRowProps {
    participations: EventParticipation[];
    loading?: boolean;
}

export const EventsMetricsRow: React.FC<EventsMetricsRowProps> = ({ participations, loading }) => {
    const totalEvents = participations.length;
    
    // Contar medallas
    let goldCount = 0;
    let silverCount = 0;
    let bronzeCount = 0;

    participations.forEach(p => {
        const res = (p.result || '').toLowerCase();
        if (res.includes('oro') || res.includes('gold')) goldCount++;
        else if (res.includes('plata') || res.includes('silver')) silverCount++;
        else if (res.includes('bronce') || res.includes('bronze')) bronzeCount++;
    });

    const totalMedals = goldCount + silverCount + bronzeCount;

    // Conteo de seminarios
    const seminarsCount = participations.filter(p => (p.event?.type || '').toLowerCase() === 'seminario').length;

    // Próximo evento futuro del alumno
    const now = new Date();
    const upcomingParticipations = participations
        .filter(p => p.event && new Date(p.event.date) >= now)
        .sort((a, b) => new Date(a.event!.date).getTime() - new Date(b.event!.date).getTime());

    const nextEvent = upcomingParticipations[0]?.event;

    const formatNextDate = (dateStr?: string) => {
        if (!dateStr) return 'Sin eventos';
        const d = new Date(dateStr);
        return d.toLocaleDateString('es-ES', { day: '2-digit', month: 'short' });
    };

    if (loading) {
        return (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-6 mt-5">
                {[1, 2, 3, 4].map(n => <SkeletonMetricCard key={n} />)}
            </div>
        );
    }

    return (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-6 mt-5">
            
            {/* Total Eventos */}
            <div className="theme-card-luxury p-4 flex flex-col justify-between min-w-0">
                <span className="pointer-events-none absolute top-0 left-0 h-[2.5px] w-20 bg-gradient-to-r from-[var(--theme-primary)] via-[var(--theme-gold)] to-transparent" aria-hidden="true" />
                <div>
                    <div className="flex items-center gap-2.5 mb-2.5">
                        <div className="theme-squircle-red w-9 h-9 rounded-xl text-white flex items-center justify-center -rotate-3 shrink-0">
                            <FiFlag className="text-base" />
                        </div>
                        <h3 className="text-xs font-bold text-gray-500 leading-tight">Total eventos</h3>
                    </div>
                    <p className="text-xl font-black text-gray-900 leading-snug">{totalEvents}</p>
                </div>
                <p className="text-[11px] text-gray-500 mt-2.5 pt-2 border-t border-gray-100 leading-snug truncate">Inscripciones registradas</p>
            </div>

            {/* Medallas Obtenidas */}
            <div className="theme-card-luxury p-4 flex flex-col justify-between min-w-0">
                <span className="pointer-events-none absolute top-0 left-0 h-[2.5px] w-20 bg-gradient-to-r from-[var(--theme-gold)] via-[var(--theme-primary)] to-transparent" aria-hidden="true" />
                <div>
                    <div className="flex items-center gap-2.5 mb-2.5">
                        <div className="theme-squircle-gold w-9 h-9 rounded-xl text-gray-950 flex items-center justify-center -rotate-3 shrink-0">
                            <FiAward className="text-base" />
                        </div>
                        <h3 className="text-xs font-bold text-gray-500 leading-tight">Medallas obtenidas</h3>
                    </div>
                    <p className="text-xl font-black text-gray-900 leading-snug">{totalMedals}</p>
                </div>
                <p className="text-[11px] text-gray-500 mt-2.5 pt-2 border-t border-gray-100 leading-snug truncate">
                    {totalMedals > 0 
                        ? `${goldCount} Oro, ${silverCount} Plata, ${bronzeCount} Bronce` 
                        : 'Sin medallas aún'}
                </p>
            </div>

            {/* Próximo Evento */}
            <div className="theme-card-luxury p-4 flex flex-col justify-between min-w-0">
                <span className="pointer-events-none absolute top-0 left-0 h-[2.5px] w-20 bg-gradient-to-r from-[var(--theme-obsidian)] via-[var(--theme-gold)] to-transparent" aria-hidden="true" />
                <div>
                    <div className="flex items-center gap-2.5 mb-2.5">
                        <div className="theme-squircle-dark w-9 h-9 rounded-xl text-white flex items-center justify-center -rotate-3 shrink-0">
                            <FiCalendar className="text-base" />
                        </div>
                        <h3 className="text-xs font-bold text-gray-500 leading-tight">Próximo evento</h3>
                    </div>
                    <p className="text-lg font-black text-gray-900 leading-snug truncate capitalize">
                        {nextEvent ? formatNextDate(nextEvent.date) : 'Ninguno'}
                    </p>
                </div>
                <p className="text-[11px] text-gray-500 mt-2.5 pt-2 border-t border-gray-100 leading-snug truncate">
                    {nextEvent ? nextEvent.name : 'No tiene eventos agendados'}
                </p>
            </div>

            {/* Seminarios */}
            <div className="theme-card-luxury p-4 flex flex-col justify-between min-w-0">
                <span className="pointer-events-none absolute top-0 left-0 h-[2.5px] w-20 bg-gradient-to-r from-[var(--theme-primary)] via-[var(--theme-gold)] to-transparent" aria-hidden="true" />
                <div>
                    <div className="flex items-center gap-2.5 mb-2.5">
                        <div className="theme-squircle-red w-9 h-9 rounded-xl text-white flex items-center justify-center -rotate-3 shrink-0">
                            <FiBookOpen className="text-base" />
                        </div>
                        <h3 className="text-xs font-bold text-gray-500 leading-tight">Seminarios</h3>
                    </div>
                    <p className="text-xl font-black text-gray-900 leading-snug">{seminarsCount}</p>
                </div>
                <p className="text-[11px] text-gray-500 mt-2.5 pt-2 border-t border-gray-100 leading-snug truncate">Asistencias técnicas</p>
            </div>

        </div>
    );
};
