import React, { useState, useEffect } from 'react';
import { FiSearch, FiMapPin, FiCalendar, FiUsers, FiDollarSign, FiChevronRight, FiTag, FiEdit2, FiTrash2, FiPlus } from 'react-icons/fi';
import { eventsService } from '../../../../services/events.service';
import type { Event } from '../../../../services/events.service';
import { EventDetailModal } from '../modals/EventDetailModal';
import { CreateEventModal } from '../modals/CreateEventModal';
import Swal from 'sweetalert2';
import { SkeletonCardGrid } from '../../../../components/ui';
import { PremiumSelect } from '../../../../components/ui/PremiumSelect';
import { useAuthStore } from '../../../../store/auth.store';

export const UpcomingEventsTab: React.FC = () => {
    const { user } = useAuthStore();
    const [events, setEvents] = useState<Event[]>([]);
    const [loading, setLoading] = useState(true);
    const [typeFilter, setTypeFilter] = useState<string>('Todos');
    const [statusFilter, setStatusFilter] = useState<string>('Todos');
    const [sortBy, setSortBy] = useState<'date_asc' | 'price_desc' | 'price_asc' | 'spots_desc'>('date_asc');
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedEvent, setSelectedEvent] = useState<Event | null>(null);
    const [eventToEdit, setEventToEdit] = useState<Event | null>(null);
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

    useEffect(() => {
        loadEvents();
        const handleEventsUpdated = () => {
            loadEvents(true);
        };
        window.addEventListener('events_updated', handleEventsUpdated);
        return () => {
            window.removeEventListener('events_updated', handleEventsUpdated);
        };
    }, []);

    const loadEvents = async (silent = false) => {
        try {
            if (!silent) setLoading(true);
            const res = await eventsService.getAll();
            const list = Array.isArray(res.data) ? res.data : (res.data?.data || []);
            setEvents(list);
            if (selectedEvent) {
                const updated = list.find((e: Event) => e.id === selectedEvent.id);
                if (updated) setSelectedEvent(updated);
            }
        } catch (error) {
            console.error("Error loading events", error);
        } finally {
            if (!silent) setLoading(false);
        }
    };

    const handleCreateEventSubmit = async (data: Partial<Event>, file?: File) => {
        try {
            const res = await eventsService.create({ ...data, clubId: user?.clubId || undefined });
            if (file && res.data?.id) {
                await eventsService.uploadImage(res.data.id, file);
            }
            Swal.fire({
                title: '¡Éxito!',
                text: 'Evento creado correctamente',
                icon: 'success',
                timer: 1500,
                showConfirmButton: false
            });
            setIsCreateModalOpen(false);
            await loadEvents();
            window.dispatchEvent(new Event('events_updated'));
        } catch (error) {
            Swal.fire('Error', 'No se pudo crear el evento', 'error');
        }
    };

    const handleEditSubmit = async (data: Partial<Event>, file?: File) => {
        if (!eventToEdit) return;
        try {
            await eventsService.update(eventToEdit.id, data);
            if (file && eventToEdit.id) {
                await eventsService.uploadImage(eventToEdit.id, file);
            }
            Swal.fire({
                title: '¡Actualizado!',
                text: 'El evento ha sido modificado con éxito.',
                icon: 'success',
                timer: 1500,
                showConfirmButton: false
            });
            setEventToEdit(null);
            await loadEvents();
            if (selectedEvent && selectedEvent.id === eventToEdit.id) {
                const refreshed = await eventsService.getById(eventToEdit.id);
                setSelectedEvent(refreshed.data);
            }
        } catch (error) {
            Swal.fire('Error', 'No se pudo actualizar el evento.', 'error');
        }
    };

    const handleDeleteEvent = async (event: Event) => {
        const result = await Swal.fire({
            title: '¿Eliminar este evento?',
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
                    title: 'Eliminado',
                    text: 'El evento ha sido eliminado correctamente.',
                    icon: 'success',
                    timer: 1500,
                    showConfirmButton: false
                });
                if (selectedEvent?.id === event.id) {
                    setSelectedEvent(null);
                }
                loadEvents();
            } catch (error) {
                console.error('Error al eliminar evento:', error);
                Swal.fire('Error', 'No se pudo eliminar el evento.', 'error');
            }
        }
    };

    const normalizeText = (value?: string) =>
        (value || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

    const availableTypes = Array.from(
        new Set(['Torneo', 'Seminario', 'Campamento', 'Tope', ...events.map(e => e.type).filter(Boolean)])
    );

    const hasActiveFilters = searchTerm.trim() !== '' || typeFilter !== 'Todos' || statusFilter !== 'Todos' || sortBy !== 'date_asc';

    const resetFilters = () => {
        setSearchTerm('');
        setTypeFilter('Todos');
        setStatusFilter('Todos');
        setSortBy('date_asc');
    };

    const filteredEvents = events
        .filter(e => {
            const st = (e.status || 'Activo').toLowerCase();
            // Solo eventos vigentes o anunciados en esta pestaña
            if (st === 'finalizado' || st === 'cancelado') return false;

            const isSoldOut = e.takenSpots >= e.totalSpots && e.totalSpots > 0;
            const matchesType = typeFilter === 'Todos' || e.type === typeFilter;
            const matchesStatus =
                statusFilter === 'Todos' ||
                (statusFilter === 'Agotado' && isSoldOut && st === 'activo') ||
                (statusFilter === 'Activo' && st === 'activo' && !isSoldOut) ||
                (statusFilter === 'Próximamente' && (st === 'próximamente' || st === 'proximamente'));

            const q = normalizeText(searchTerm.trim());
            const matchesSearch = !q ||
                normalizeText(e.name).includes(q) ||
                normalizeText(e.location).includes(q) ||
                normalizeText(e.type).includes(q);

            return matchesType && matchesStatus && matchesSearch;
        })
        .sort((a, b) => {
            if (sortBy === 'price_desc') return Number(b.price || 0) - Number(a.price || 0);
            if (sortBy === 'price_asc') return Number(a.price || 0) - Number(b.price || 0);
            if (sortBy === 'spots_desc') return Number(b.takenSpots || 0) - Number(a.takenSpots || 0);
            return new Date(a.date).getTime() - new Date(b.date).getTime();
        });

    const getStatusBadge = (event: Event) => {
        const st = (event.status || 'Activo').toLowerCase();
        const isSoldOut = event.takenSpots >= event.totalSpots && event.totalSpots > 0;

        if (st === 'próximamente' || st === 'proximamente') {
            return (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-amber-950/80 text-amber-200 border border-amber-400/30 font-bold tracking-wider text-[10px] uppercase rounded-full shadow-sm backdrop-blur-md">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-400" /> Próximamente
                </span>
            );
        }

        if (isSoldOut && st === 'activo') {
            return (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-red-950/85 text-red-200 border border-red-400/30 font-bold tracking-wider text-[10px] uppercase rounded-full shadow-sm backdrop-blur-md">
                    <span className="w-1.5 h-1.5 rounded-full bg-red-400" /> Agotado
                </span>
            );
        }

        if (st === 'cancelado') {
            return (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-red-950/85 text-red-200 border border-red-400/30 font-bold tracking-wider text-[10px] uppercase rounded-full shadow-sm backdrop-blur-md">
                    <span className="w-1.5 h-1.5 rounded-full bg-red-400" /> Cancelado
                </span>
            );
        }

        if (st === 'finalizado') {
            return (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-gray-900/80 text-gray-200 border border-white/15 font-bold tracking-wider text-[10px] uppercase rounded-full shadow-sm backdrop-blur-md">
                    <span className="w-1.5 h-1.5 rounded-full bg-gray-400" /> Finalizado
                </span>
            );
        }

        return (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-950/80 text-emerald-200 border border-emerald-400/30 font-bold tracking-wider text-[10px] uppercase rounded-full shadow-sm backdrop-blur-md">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" /> Inscripciones Abiertas
            </span>
        );
    };

    const formatDate = (dateStr: string) => {
        const d = new Date(dateStr);
        return d.toLocaleString('es-ES', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', hour12: true });
    };

    const getImageUrl = (url?: string) => {
        if (!url) return 'https://images.unsplash.com/photo-1555597673-b21d5c935865?q=80&w=2070&auto=format&fit=crop';
        if (url.startsWith('http') || url.startsWith('data:')) return url;
        const API_URL = import.meta.env.VITE_API_URL || (import.meta.env.DEV ? 'http://localhost:4000/api' : '/api');
        const baseUrl = API_URL.replace('/api', '');
        return `${baseUrl}${url}`;
    };

    if (loading) {
        return <SkeletonCardGrid count={3} columnsClass="grid-cols-1 md:grid-cols-2 lg:grid-cols-3" cardHeightClass="h-60" />;
    }

    return (
        <div className="space-y-6">
            
            {/* Header & Actions */}
            <div className="theme-card-luxury relative overflow-hidden p-4 flex flex-col xl:flex-row xl:items-center justify-between gap-3">
                <span className="pointer-events-none absolute top-0 left-0 h-[2.5px] w-24 bg-gradient-to-r from-[var(--theme-primary)] via-[var(--theme-gold)] to-transparent" aria-hidden="true" />
                <div className="relative flex-1 min-w-0">
                    <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input 
                        type="text" 
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        placeholder="Buscar por nombre, ubicación o tipo de evento..." 
                        className="w-full pl-10 pr-4 py-2.5 bg-gray-50/60 border border-gray-200 rounded-xl text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-[var(--theme-primary)]/20 focus:border-[var(--theme-primary)] transition-all"
                    />
                </div>
                <div className="flex flex-wrap items-center gap-2.5">
                    <div className="w-full sm:w-44">
                        <PremiumSelect
                            value={typeFilter}
                            onChange={(e) => setTypeFilter(e.target.value)}
                            className="w-full bg-gray-50/60 border border-gray-200 text-gray-700 px-3.5 py-2.5 rounded-xl text-sm font-medium focus:bg-white focus:outline-none focus:ring-2 focus:ring-[var(--theme-primary)]/20"
                        >
                            <option value="Todos">Todos los tipos</option>
                            {availableTypes.map(type => (
                                <option key={type} value={type}>{type}</option>
                            ))}
                        </PremiumSelect>
                    </div>
                    <div className="w-full sm:w-44">
                        <PremiumSelect
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                            className="w-full bg-gray-50/60 border border-gray-200 text-gray-700 px-3.5 py-2.5 rounded-xl text-sm font-medium focus:bg-white focus:outline-none focus:ring-2 focus:ring-[var(--theme-primary)]/20"
                        >
                            <option value="Todos">Todos los estados</option>
                            <option value="Activo">Abiertos</option>
                            <option value="Próximamente">Próximamente</option>
                            <option value="Agotado">Agotados</option>
                        </PremiumSelect>
                    </div>
                    <div className="w-full sm:w-44">
                        <PremiumSelect
                            value={sortBy}
                            onChange={(e) => setSortBy(e.target.value as any)}
                            className="w-full bg-gray-50/60 border border-gray-200 text-gray-700 px-3.5 py-2.5 rounded-xl text-sm font-medium focus:bg-white focus:outline-none focus:ring-2 focus:ring-[var(--theme-primary)]/20"
                        >
                            <option value="date_asc">Más próximos</option>
                            <option value="price_desc">Mayor precio</option>
                            <option value="price_asc">Menor precio</option>
                            <option value="spots_desc">Más inscritos</option>
                        </PremiumSelect>
                    </div>
                    <button
                        onClick={() => setIsCreateModalOpen(true)}
                        className="w-full sm:w-auto justify-center bg-gradient-to-r from-[var(--theme-primary)] to-[var(--theme-primary-dark)] hover:brightness-110 text-white px-5 py-2.5 rounded-xl flex items-center gap-2 shadow-sm transition-all font-bold text-sm whitespace-nowrap"
                    >
                        <FiPlus className="text-lg" />
                        <span>Crear Evento</span>
                    </button>
                </div>
            </div>

            {/* Event Cards Grid */}
            {filteredEvents.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {filteredEvents.map(event => (
                        <div key={event.id} className="theme-card-luxury relative overflow-hidden flex flex-col group hover:shadow-lg transition-all">
                            
                            {/* Event Image Banner */}
                            <div className="h-44 relative overflow-hidden bg-gray-900">
                                <img 
                                    src={getImageUrl(event.imageUrl)} 
                                    alt={event.name}
                                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                                />
                                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/65 via-black/10 to-black/35" />
                                <span className="pointer-events-none absolute bottom-0 left-0 right-0 h-[2.5px] bg-gradient-to-r from-[var(--theme-primary)] via-[var(--theme-gold)] to-transparent" aria-hidden="true" />
                                
                                {/* Tags overlay */}
                                <div className="absolute top-3.5 left-3.5 flex gap-2">
                                    <span className="px-3 py-1 bg-white/95 backdrop-blur-md text-gray-900 text-[10px] font-black uppercase tracking-wider rounded-full flex items-center gap-1.5 shadow-sm">
                                        <FiTag className="text-[var(--theme-primary)]" /> {event.type}
                                    </span>
                                </div>
                                
                                <div className="absolute top-3.5 right-3.5">
                                    {getStatusBadge(event)}
                                </div>
                            </div>

                            {/* Event Details */}
                            <div className="p-5 flex-1 flex flex-col">
                                <h3 className="text-lg font-extrabold text-gray-900 mb-3.5 line-clamp-2 leading-snug capitalize">
                                    {event.name}
                                </h3>
                                
                                <div className="space-y-2.5 mb-5">
                                    <div className="flex items-center gap-3 text-sm text-gray-600">
                                        <div className="w-8 h-8 rounded-xl bg-red-50/70 border border-red-100/70 flex items-center justify-center shrink-0 text-[var(--theme-primary)]">
                                            <FiCalendar className="text-xs" />
                                        </div>
                                        <span className="font-medium">{formatDate(event.date)}</span>
                                    </div>
                                    <div className="flex items-center gap-3 text-sm text-gray-600">
                                        <div className="w-8 h-8 rounded-xl bg-amber-50/70 border border-amber-100/70 flex items-center justify-center shrink-0 text-amber-600">
                                            <FiMapPin className="text-xs" />
                                        </div>
                                        <span className="font-medium truncate">{event.location}</span>
                                    </div>
                                </div>

                                <div className="mt-auto grid grid-cols-2 gap-4 rounded-2xl bg-gradient-to-br from-red-50/40 via-white to-amber-50/30 border border-gray-200/70 p-3.5 mb-4">
                                    <div>
                                        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider flex items-center gap-1"><FiUsers /> Cupos</p>
                                        <p className="text-sm font-bold text-gray-900 mt-1">
                                            {event.takenSpots} / {event.totalSpots}
                                        </p>
                                        <div className="w-full bg-gray-200/70 h-1.5 rounded-full mt-1.5 overflow-hidden">
                                            <div 
                                                className={`h-full rounded-full transition-all ${event.takenSpots >= event.totalSpots ? 'bg-red-600' : 'bg-gradient-to-r from-[var(--theme-primary)] to-[var(--theme-gold)]'}`}
                                                style={{ width: `${event.totalSpots > 0 ? Math.min(100, (event.takenSpots / event.totalSpots) * 100) : 0}%` }}
                                            ></div>
                                        </div>
                                    </div>
                                    <div className="border-l border-gray-200/70 pl-3.5">
                                        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider flex items-center gap-1"><FiDollarSign /> Inscripción</p>
                                        <p className="text-lg font-black text-[var(--theme-primary)] mt-0.5">${Number(event.price).toFixed(2)}</p>
                                        {Number(event.externalCost || 0) > 0 && (
                                            <p className="text-[10px] font-semibold text-emerald-700 mt-0.5">
                                                Ganancia club: ${Math.max(0, Number(event.price) - Number(event.externalCost)).toFixed(2)}
                                            </p>
                                        )}
                                    </div>
                                </div>
                                
                                <div className="flex items-center gap-2">
                                    <button 
                                        onClick={() => setSelectedEvent(event)}
                                        className="flex-1 bg-gradient-to-r from-[var(--theme-primary)] to-[var(--theme-primary-dark)] hover:opacity-95 text-white font-bold py-2.5 rounded-xl transition-all text-sm flex items-center justify-center gap-2 group/btn shadow-sm"
                                    >
                                        Ver Detalles <FiChevronRight className="group-hover/btn:translate-x-1 transition-transform" />
                                    </button>
                                    <button 
                                        onClick={() => setEventToEdit(event)}
                                        className="p-2.5 bg-gray-50 hover:bg-blue-50 text-gray-600 hover:text-blue-600 border border-gray-200/80 rounded-xl transition-colors"
                                        title="Editar Evento"
                                    >
                                        <FiEdit2 className="text-sm" />
                                    </button>
                                    <button 
                                        onClick={() => handleDeleteEvent(event)}
                                        className="p-2.5 bg-red-50 hover:bg-red-100 text-red-600 border border-red-100 rounded-xl transition-colors"
                                        title="Eliminar Evento"
                                    >
                                        <FiTrash2 className="text-sm" />
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            ) : (
                <div className="theme-card-luxury relative overflow-hidden p-12 flex flex-col items-center justify-center text-center">
                    <span className="pointer-events-none absolute top-0 left-0 h-[2.5px] w-28 bg-gradient-to-r from-[var(--theme-primary)] via-[var(--theme-gold)] to-transparent" aria-hidden="true" />
                    <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-red-50 via-white to-amber-50 border border-amber-200/80 shadow-sm flex items-center justify-center mb-5 relative">
                        <span className="absolute -inset-1 rounded-[20px] bg-gradient-to-br from-[var(--theme-primary)]/10 to-[var(--theme-gold)]/15 -z-10" aria-hidden="true" />
                        <FiCalendar className="text-3xl text-[var(--theme-primary)]" />
                    </div>
                    <h3 className="text-xl font-bold text-gray-900 mb-2">
                        {hasActiveFilters ? 'No se encontraron eventos' : 'Aún no hay eventos próximos'}
                    </h3>
                    <p className="text-gray-500 max-w-sm mb-6">
                        {hasActiveFilters
                            ? 'No hay eventos que coincidan con tu búsqueda o filtros actuales.'
                            : 'Actualmente no hay torneos, seminarios ni campamentos programados. ¡Crea uno nuevo para empezar!'
                        }
                    </p>
                    {hasActiveFilters && (
                        <button
                            onClick={resetFilters}
                            className="px-4 py-2 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 text-sm font-semibold text-gray-700 transition-colors shadow-sm"
                        >
                            Limpiar filtros
                        </button>
                    )}
                </div>
            )}

            {/* Event Details Drawer */}
            <EventDetailModal 
                isOpen={!!selectedEvent}
                event={selectedEvent}
                onClose={() => setSelectedEvent(null)}
                onDeleted={() => {
                    setSelectedEvent(null);
                    loadEvents();
                }}
                onEventUpdated={() => {
                    loadEvents(true);
                }}
                onEditEvent={(ev) => {
                    setSelectedEvent(null);
                    setEventToEdit(ev);
                }}
            />

            {/* Create Event Drawer */}
            <CreateEventModal 
                isOpen={isCreateModalOpen}
                onClose={() => setIsCreateModalOpen(false)}
                onSubmit={handleCreateEventSubmit}
            />

            {/* Edit Event Drawer */}
            <CreateEventModal 
                isOpen={!!eventToEdit}
                eventToEdit={eventToEdit}
                onClose={() => setEventToEdit(null)}
                onSubmit={handleEditSubmit}
            />
        </div>
    );
};
