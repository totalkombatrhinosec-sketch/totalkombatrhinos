import React, { useCallback, useEffect, useState } from 'react';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import Swal from 'sweetalert2';
import { FiCalendar, FiMapPin, FiAward, FiCheckCircle, FiUsers } from 'react-icons/fi';
import { StudentLayout } from '../../components/layout/StudentLayout';
import { Skeleton } from '../../components/ui';
import { useUrlTab } from '../../hooks/useUrlTab';
import { eventsService, type Event, type EventParticipation } from '../../services/events.service';
import { studentPortalService } from '../../services/studentPortal.service';

const API_BASE = (import.meta.env.VITE_API_URL || (import.meta.env.DEV ? 'http://localhost:4000/api' : '/api')).replace(/\/api\/?$/, '');

const StudentEvents: React.FC = () => {
    const [activeTab, setActiveTab] = useUrlTab<'proximos' | 'mis-inscripciones'>('proximos', [
        'proximos',
        'mis-inscripciones',
    ]);
    const [events, setEvents] = useState<Event[]>([]);
    const [participations, setParticipations] = useState<EventParticipation[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [submittingId, setSubmittingId] = useState<string | null>(null);

    const fetchData = useCallback(async () => {
        setIsLoading(true);
        try {
            const [eventsRes, myParts] = await Promise.all([
                eventsService.getAll({ statusGroup: 'upcoming', limit: 50 }),
                studentPortalService.getMyEventParticipations(true).catch(() => []),
            ]);
            const rawEvents = eventsRes?.data?.data ?? eventsRes?.data ?? eventsRes;
            setEvents(Array.isArray(rawEvents) ? rawEvents : []);
            setParticipations(Array.isArray(myParts) ? myParts : []);
        } catch (error) {
            console.error('Error loading events:', error);
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    const registeredEventIds = new Set(participations.map((p) => p.eventId));

    const handleRegister = async (event: Event) => {
        const confirm = await Swal.fire({
            title: `Inscribirse a ${event.name}`,
            text: Number(event.price) > 0
                ? `Costo de participación: $${Number(event.price).toFixed(2)}. ¿Confirmas tu inscripción?`
                : '¿Confirmas tu inscripción a este evento?',
            icon: 'question',
            showCancelButton: true,
            confirmButtonText: 'Inscribirme',
            cancelButtonText: 'Cancelar',
            confirmButtonColor: '#dc2626',
        });

        if (!confirm.isConfirmed) return;

        setSubmittingId(event.id);
        try {
            await studentPortalService.registerForEvent(event.id);
            await fetchData();
            Swal.fire({
                icon: 'success',
                title: '¡Inscripción confirmada!',
                text: `Te has inscrito en "${event.name}".`,
                timer: 1800,
                showConfirmButton: false,
            });
        } catch (err: any) {
            Swal.fire(
                'No se pudo completar',
                err?.response?.data?.message || 'Error al inscribirse al evento.',
                'error'
            );
        } finally {
            setSubmittingId(null);
        }
    };

    const resolveImg = (url?: string) => {
        if (!url) return null;
        if (url.startsWith('http') || url.startsWith('data:')) return url;
        return `${API_BASE}${url.startsWith('/') ? '' : '/'}${url}`;
    };

    return (
        <StudentLayout>
            <div className="space-y-5">
                <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
                    <h1 className="text-xl sm:text-2xl font-extrabold text-gray-900">Eventos y Torneos</h1>
                    <p className="text-xs sm:text-sm text-gray-500 mt-0.5">
                        Explora próximos torneos, seminarios y consulta tus inscripciones.
                    </p>
                </div>

                <div className="flex items-center gap-2">
                    <button
                        type="button"
                        onClick={() => setActiveTab('proximos')}
                        className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all ${
                            activeTab === 'proximos'
                                ? 'bg-red-600 text-white shadow-sm'
                                : 'bg-white text-gray-600 border border-gray-200'
                        }`}
                    >
                        Próximos Eventos
                    </button>
                    <button
                        type="button"
                        onClick={() => setActiveTab('mis-inscripciones')}
                        className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all ${
                            activeTab === 'mis-inscripciones'
                                ? 'bg-red-600 text-white shadow-sm'
                                : 'bg-white text-gray-600 border border-gray-200'
                        }`}
                    >
                        Mis Inscripciones ({participations.length})
                    </button>
                </div>

                {isLoading ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {[1, 2, 3].map((i) => (
                            <Skeleton key={i} className="h-64 w-full rounded-2xl" />
                        ))}
                    </div>
                ) : activeTab === 'proximos' ? (
                    events.length === 0 ? (
                        <div className="bg-white rounded-2xl p-8 text-center text-sm text-gray-500 border border-gray-100">
                            No hay eventos próximos programados en el club.
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            {events.map((event) => {
                                const img = resolveImg(event.imageUrl);
                                const isRegistered = registeredEventIds.has(event.id);
                                const spotsLeft = Math.max(0, (event.totalSpots || 0) - (event.takenSpots || 0));

                                return (
                                    <div
                                        key={event.id}
                                        className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden flex flex-col"
                                    >
                                        {img ? (
                                            <img src={img} alt={event.name} className="w-full h-40 object-cover" />
                                        ) : (
                                            <div className="w-full h-32 bg-gradient-to-r from-[#181316] to-[#2c161b] flex items-center justify-center text-amber-300">
                                                <FiAward className="text-4xl" />
                                            </div>
                                        )}
                                        <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                                            <div>
                                                <div className="flex items-center justify-between gap-2 text-xs text-gray-500 mb-1">
                                                    <span className="px-2 py-0.5 rounded-full bg-red-50 text-red-700 font-bold">
                                                        {event.type || 'Evento'}
                                                    </span>
                                                    <span className="font-bold text-gray-900">
                                                        {Number(event.price) > 0 ? `$${Number(event.price).toFixed(2)}` : 'Gratis'}
                                                    </span>
                                                </div>
                                                <h3 className="font-extrabold text-base text-gray-900">{event.name}</h3>
                                                {event.description && (
                                                    <p className="text-xs text-gray-500 mt-1 line-clamp-2">{event.description}</p>
                                                )}
                                                <div className="mt-3 space-y-1 text-xs text-gray-600">
                                                    <p className="flex items-center gap-1.5">
                                                        <FiCalendar className="text-red-500" />
                                                        {event.date ? format(new Date(event.date), 'dd MMM yyyy', { locale: es }) : 'Por definir'}
                                                    </p>
                                                    <p className="flex items-center gap-1.5">
                                                        <FiMapPin className="text-red-500" />
                                                        {event.location || 'Dojo Central'}
                                                    </p>
                                                    <p className="flex items-center gap-1.5">
                                                        <FiUsers className="text-red-500" />
                                                        {spotsLeft} cupos disponibles
                                                    </p>
                                                </div>
                                            </div>

                                            {isRegistered ? (
                                                <div className="w-full py-2.5 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold flex items-center justify-center gap-1.5">
                                                    <FiCheckCircle />
                                                    <span>Ya estás inscrito</span>
                                                </div>
                                            ) : (
                                                <button
                                                    type="button"
                                                    disabled={submittingId === event.id || spotsLeft === 0}
                                                    onClick={() => handleRegister(event)}
                                                    className="w-full py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold transition-colors disabled:opacity-50"
                                                >
                                                    {submittingId === event.id
                                                        ? 'Inscribiendo...'
                                                        : spotsLeft === 0
                                                        ? 'Sin cupos'
                                                        : 'Inscribirme'}
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )
                ) : participations.length === 0 ? (
                    <div className="bg-white rounded-2xl p-8 text-center text-sm text-gray-500 border border-gray-100">
                        Aún no estás inscrito en ningún evento.
                    </div>
                ) : (
                    <div className="space-y-3">
                        {participations.map((p) => (
                            <div
                                key={p.id}
                                className="bg-white rounded-2xl p-4 sm:p-5 border border-gray-100 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                            >
                                <div>
                                    <h3 className="font-extrabold text-base text-gray-900">
                                        {p.event?.name || 'Evento del Club'}
                                    </h3>
                                    <p className="text-xs text-gray-500 mt-0.5">
                                        {p.event?.date
                                            ? format(new Date(p.event.date), 'dd MMM yyyy', { locale: es })
                                            : 'Fecha por definir'}{' '}
                                        • {p.role || 'Competidor'}
                                        {p.category ? ` • ${p.category}` : ''}
                                    </p>
                                    {p.result && (
                                        <p className="text-xs font-bold text-amber-700 mt-1">Resultado: {p.result}</p>
                                    )}
                                </div>
                                <span
                                    className={`self-start sm:self-auto px-3 py-1 rounded-full text-xs font-bold ${
                                        p.paymentStatus === 'pagado'
                                            ? 'bg-emerald-50 text-emerald-700'
                                            : 'bg-amber-50 text-amber-700'
                                    }`}
                                >
                                    Pago: {p.paymentStatus || 'pendiente'}
                                </span>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </StudentLayout>
    );
};

export default StudentEvents;
