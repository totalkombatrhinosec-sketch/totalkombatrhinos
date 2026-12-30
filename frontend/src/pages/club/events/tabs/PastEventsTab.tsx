import React, { useState, useEffect } from 'react';
import { 
    FiSearch, FiCalendar, FiMapPin, FiUsers, FiDollarSign, 
    FiTag, FiEye, FiTrash2, FiChevronLeft, FiChevronRight 
} from 'react-icons/fi';
import Swal from 'sweetalert2';
import { eventsService } from '../../../../services/events.service';
import type { Event, EventPagination } from '../../../../services/events.service';
import { EventDetailModal } from '../modals/EventDetailModal';

export const PastEventsTab: React.FC = () => {
    const [events, setEvents] = useState<Event[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedEvent, setSelectedEvent] = useState<Event | null>(null);

    // Paginación
    const [currentPage, setCurrentPage] = useState(1);
    const pageSize = 10;
    const [pagination, setPagination] = useState<EventPagination>({
        total: 0,
        page: 1,
        limit: 10,
        totalPages: 1
    });

    useEffect(() => {
        loadEvents(currentPage, searchTerm);
        const handleEventsUpdated = () => {
            loadEvents(currentPage, searchTerm);
        };
        window.addEventListener('events_updated', handleEventsUpdated);
        return () => {
            window.removeEventListener('events_updated', handleEventsUpdated);
        };
    }, [currentPage]);

    // Al escribir en el buscador, volvemos a la página 1 con debounce
    useEffect(() => {
        const timer = setTimeout(() => {
            if (currentPage !== 1) {
                setCurrentPage(1);
            } else {
                loadEvents(1, searchTerm);
            }
        }, 300);
        return () => clearTimeout(timer);
    }, [searchTerm]);

    const loadEvents = async (page = 1, search = '') => {
        try {
            setLoading(true);
            const res = await eventsService.getAll({
                page,
                limit: pageSize,
                statusGroup: 'past',
                search: search.trim() || undefined
            });

            if (res.data?.data && res.data?.pagination) {
                setEvents(res.data.data);
                setPagination(res.data.pagination);
            } else if (Array.isArray(res.data)) {
                // Fallback si devuelve arreglo directo
                const pastList = res.data.filter((e: Event) => {
                    const st = (e.status || '').toLowerCase();
                    return st === 'finalizado' || st === 'cancelado';
                });
                setEvents(pastList);
                setPagination({
                    total: pastList.length,
                    page: 1,
                    limit: pageSize,
                    totalPages: Math.ceil(pastList.length / pageSize) || 1
                });
            }
        } catch (error) {
            console.error("Error loading past events", error);
        } finally {
            setLoading(false);
        }
    };

    const handleDeleteEvent = async (event: Event) => {
        const result = await Swal.fire({
            title: '¿Eliminar del historial?',
            text: `Se eliminará permanentemente "${event.name}". Esta acción no se puede deshacer.`,
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#ef4444',
            cancelButtonColor: '#6b7280',
            confirmButtonText: 'Sí, eliminar',
            cancelButtonText: 'Cancelar'
        });

        if (result.isConfirmed) {
            try {
                await eventsService.delete(event.id);
                Swal.fire({
                    title: '¡Eliminado!',
                    text: 'El evento ha sido eliminado correctamente del historial.',
                    icon: 'success',
                    timer: 1500,
                    showConfirmButton: false
                });

                if (selectedEvent?.id === event.id) {
                    setSelectedEvent(null);
                }

                // Si eliminamos el último elemento de una página mayor a 1, retrocedemos
                if (events.length === 1 && currentPage > 1) {
                    setCurrentPage(prev => prev - 1);
                } else {
                    loadEvents(currentPage, searchTerm);
                }
            } catch (error) {
                console.error('Error al eliminar evento:', error);
                Swal.fire('Error', 'No se pudo eliminar el evento.', 'error');
            }
        }
    };

    const formatDate = (dateStr: string) => {
        const d = new Date(dateStr);
        return d.toLocaleString('es-ES', { 
            day: '2-digit', 
            month: 'short', 
            year: 'numeric', 
            hour: '2-digit', 
            minute: '2-digit', 
            hour12: true 
        });
    };

    const getImageUrl = (url?: string) => {
        if (!url) return 'https://images.unsplash.com/photo-1555597673-b21d5c935865?q=80&w=2070&auto=format&fit=crop';
        if (url.startsWith('http') || url.startsWith('data:')) return url;
        const API_URL = import.meta.env.VITE_API_URL || (import.meta.env.DEV ? 'http://localhost:4000/api' : '/api');
        const baseUrl = API_URL.replace('/api', '');
        return `${baseUrl}${url}`;
    };

    const fromIndex = pagination.total === 0 ? 0 : (pagination.page - 1) * pageSize + 1;
    const toIndex = Math.min(pagination.page * pageSize, pagination.total);

    return (
        <div className="space-y-6">
            
            {/* Header / Search */}
            <div className="theme-card-luxury relative overflow-hidden p-4 flex flex-col md:flex-row justify-between gap-4">
                <span className="pointer-events-none absolute top-0 left-0 h-[2.5px] w-24 bg-gradient-to-r from-[var(--theme-primary)] via-[var(--theme-gold)] to-transparent" aria-hidden="true" />
                <div className="flex flex-1 gap-3 max-w-xl">
                    <div className="relative flex-1">
                        <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                        <input 
                            type="text" 
                            placeholder="Buscar en el archivo histórico por nombre o ubicación..." 
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-10 pr-4 py-2.5 bg-gray-50/60 border border-gray-200 rounded-xl text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-[var(--theme-primary)]/20 focus:border-[var(--theme-primary)] transition-all"
                        />
                    </div>
                </div>
            </div>

            {/* List / Cards */}
            <div className="theme-card-luxury relative overflow-hidden">
                <span className="pointer-events-none absolute top-0 left-0 h-[2.5px] w-28 bg-gradient-to-r from-[var(--theme-primary)] via-[var(--theme-gold)] to-transparent" aria-hidden="true" />
                <div className="p-6 border-b border-gray-100 bg-gray-50/50 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                        <div className="flex items-center gap-2.5">
                            <span className="w-1 h-4 rounded-full bg-[var(--theme-primary)]" />
                            <h3 className="text-lg font-extrabold text-gray-900">Archivo Histórico</h3>
                        </div>
                        <p className="text-sm text-gray-500 mt-0.5">Registro de eventos finalizados, concluidos y cancelados de la academia.</p>
                    </div>
                    <span className="text-xs font-bold px-3 py-1 bg-red-50 text-[var(--theme-primary)] border border-red-100 rounded-full self-start sm:self-auto">
                        {pagination.total} evento{pagination.total === 1 ? '' : 's'}
                    </span>
                </div>

                {loading ? (
                    <div className="divide-y divide-gray-100 animate-pulse">
                        {[1, 2, 3].map((i) => (
                            <div key={i} className="p-6 flex items-center justify-between gap-4">
                                <div className="flex items-center gap-4">
                                    <div className="w-12 h-12 rounded-2xl bg-gray-200/80" />
                                    <div className="space-y-2">
                                        <div className="h-4 w-44 rounded bg-gray-200" />
                                        <div className="h-3 w-32 rounded bg-gray-100" />
                                    </div>
                                </div>
                                <div className="h-6 w-20 rounded-full bg-gray-200/70" />
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="divide-y divide-gray-100">
                        {events.map(event => {
                            const st = (event.status || 'Finalizado').toLowerCase();
                            const isCancelled = st === 'cancelado';

                            return (
                                <div 
                                    key={event.id} 
                                    className="p-5 md:p-6 hover:bg-red-50/20 transition-colors group flex flex-col md:flex-row gap-5 md:items-center justify-between"
                                >
                                    <div className="flex items-start gap-4 flex-1">
                                        <div className="w-20 h-20 rounded-2xl overflow-hidden bg-gray-900 shrink-0 hidden sm:block ring-1 ring-gray-200/80 shadow-sm">
                                            <img 
                                                src={getImageUrl(event.imageUrl)} 
                                                alt={event.name} 
                                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                                            />
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <div className="flex flex-wrap items-center gap-2 mb-2">
                                                <span className="px-2.5 py-0.5 bg-gray-100 border border-gray-200/70 text-gray-700 text-[10px] font-black uppercase tracking-wider rounded-full flex items-center gap-1">
                                                    <FiTag className="text-[var(--theme-primary)]" /> {event.type}
                                                </span>
                                                {isCancelled ? (
                                                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 bg-red-50 text-red-700 border border-red-200/70 font-bold tracking-wider text-[10px] uppercase rounded-full">
                                                        <span className="w-1.5 h-1.5 rounded-full bg-red-500" /> Cancelado
                                                    </span>
                                                ) : (
                                                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 bg-gray-100 text-gray-700 border border-gray-200/70 font-bold tracking-wider text-[10px] uppercase rounded-full">
                                                        <span className="w-1.5 h-1.5 rounded-full bg-gray-500" /> Finalizado
                                                    </span>
                                                )}
                                            </div>
                                            <h4 className="text-lg font-extrabold text-gray-900 leading-snug capitalize truncate">{event.name}</h4>
                                            <div className="flex flex-wrap items-center gap-4 mt-2 text-xs text-gray-500">
                                                <span className="flex items-center gap-1.5 font-medium"><FiCalendar className="text-[var(--theme-primary)]" /> {formatDate(event.date)}</span>
                                                <span className="flex items-center gap-1.5 font-medium"><FiMapPin className="text-amber-600" /> {event.location}</span>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-3 self-end md:self-auto">
                                        <div className="flex items-center gap-5 bg-gradient-to-br from-red-50/40 via-white to-amber-50/30 px-5 py-3 rounded-2xl border border-gray-200/70">
                                            <div className="text-center">
                                                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider flex items-center justify-center gap-1">
                                                    <FiUsers /> Asistentes
                                                </p>
                                                <p className="text-base font-black text-gray-900 mt-0.5">
                                                    {event.takenSpots} / {event.totalSpots}
                                                </p>
                                            </div>
                                            <div className="text-center border-l border-gray-200/80 pl-4">
                                                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider flex items-center justify-center gap-1">
                                                    <FiDollarSign /> Costo
                                                </p>
                                                <p className="text-base font-black text-[var(--theme-primary)] mt-0.5">
                                                    ${Number(event.price).toFixed(2)}
                                                </p>
                                            </div>
                                        </div>

                                        {/* Botón Ver Detalles */}
                                        <button 
                                            onClick={() => setSelectedEvent(event)}
                                            className="bg-white hover:border-[var(--theme-primary)]/40 hover:text-[var(--theme-primary)] text-gray-700 font-bold px-4 py-3 rounded-2xl border border-gray-200 text-xs flex items-center gap-2 transition-all shadow-sm"
                                            title="Ver detalles e inscritos"
                                        >
                                            <FiEye />
                                            <span>Detalles</span>
                                        </button>

                                        {/* Botón Eliminar Evento del Historial */}
                                        <button 
                                            onClick={() => handleDeleteEvent(event)}
                                            className="p-3 bg-red-50 hover:bg-red-100 text-red-600 rounded-2xl transition-colors border border-red-100"
                                            title="Eliminar evento del historial"
                                        >
                                            <FiTrash2 className="text-sm" />
                                        </button>
                                    </div>
                                </div>
                            );
                        })}
                        
                        {events.length === 0 && (
                            <div className="p-16 flex flex-col items-center text-center text-gray-400">
                                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-red-50 via-white to-amber-50 border border-amber-200/80 shadow-sm flex items-center justify-center mb-4 relative">
                                    <span className="absolute -inset-1 rounded-[20px] bg-gradient-to-br from-[var(--theme-primary)]/10 to-[var(--theme-gold)]/15 -z-10" aria-hidden="true" />
                                    <FiCalendar className="text-3xl text-[var(--theme-primary)]" />
                                </div>
                                <p className="font-bold text-gray-800">No hay eventos en el historial</p>
                                <p className="text-xs text-gray-400 mt-1 max-w-sm">Los eventos con estado "Finalizado" o "Cancelado" aparecerán aquí automáticamente.</p>
                            </div>
                        )}
                    </div>
                )}

                {/* Barra de Paginación */}
                {pagination.total > 0 && (
                    <div className="p-4 md:px-6 border-t border-gray-100 bg-gray-50/40 flex flex-col sm:flex-row items-center justify-between gap-4">
                        <div className="text-xs text-gray-500 font-medium">
                            Mostrando <span className="font-bold text-gray-800">{fromIndex}</span> a <span className="font-bold text-gray-800">{toIndex}</span> de <span className="font-bold text-gray-800">{pagination.total}</span> eventos
                        </div>

                        {pagination.totalPages > 1 && (
                            <div className="flex items-center gap-1.5">
                                <button
                                    onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                                    disabled={currentPage === 1}
                                    className="p-2 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 text-gray-700 disabled:opacity-40 disabled:cursor-not-allowed transition-all text-xs flex items-center gap-1 shadow-sm font-semibold"
                                >
                                    <FiChevronLeft /> Anterior
                                </button>

                                <div className="flex items-center gap-1 px-1">
                                    {Array.from({ length: pagination.totalPages }, (_, i) => i + 1).map(pageNum => (
                                        <button
                                            key={pageNum}
                                            onClick={() => setCurrentPage(pageNum)}
                                            className={`w-8 h-8 rounded-xl text-xs font-bold transition-all ${
                                                currentPage === pageNum
                                                    ? 'bg-gradient-to-r from-[var(--theme-primary)] to-[var(--theme-primary-dark)] text-white shadow-sm'
                                                    : 'bg-white border border-gray-200 text-gray-700 hover:bg-gray-50'
                                            }`}
                                        >
                                            {pageNum}
                                        </button>
                                    ))}
                                </div>

                                <button
                                    onClick={() => setCurrentPage(p => Math.min(pagination.totalPages, p + 1))}
                                    disabled={currentPage === pagination.totalPages}
                                    className="p-2 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 text-gray-700 disabled:opacity-40 disabled:cursor-not-allowed transition-all text-xs flex items-center gap-1 shadow-sm font-semibold"
                                >
                                    Siguiente <FiChevronRight />
                                </button>
                            </div>
                        )}
                    </div>
                )}
            </div>

            {/* Event Detail Modal (Drawer) */}
            {selectedEvent && (
                <EventDetailModal 
                    event={selectedEvent}
                    isOpen={!!selectedEvent}
                    onClose={() => setSelectedEvent(null)}
                    onDeleted={() => {
                        setSelectedEvent(null);
                        loadEvents(currentPage, searchTerm);
                    }}
                    onEventUpdated={() => {
                        loadEvents(currentPage, searchTerm);
                    }}
                />
            )}
        </div>
    );
};
