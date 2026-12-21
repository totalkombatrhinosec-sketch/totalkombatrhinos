import React, { useState, useEffect } from 'react';
import { FiX, FiCalendar, FiMapPin, FiUsers, FiDollarSign, FiTag, FiCheckCircle } from 'react-icons/fi';
import Swal from 'sweetalert2';
import { eventsService } from '../../../../services/events.service';
import type { Event } from '../../../../services/events.service';
import type { Student } from '../../../../types/students.types';
import { PremiumSelect } from '../../../ui/PremiumSelect';

interface EnrollStudentModalProps {
    isOpen: boolean;
    onClose: () => void;
    student: Student | null;
    onEnrolled: () => void;
}

export const EnrollStudentModal: React.FC<EnrollStudentModalProps> = ({
    isOpen,
    onClose,
    student,
    onEnrolled
}) => {
    const [events, setEvents] = useState<Event[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedEventId, setSelectedEventId] = useState('');
    const [paymentStatus, setPaymentStatus] = useState('pagado');
    const [category, setCategory] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        if (isOpen) {
            loadAvailableEvents();
            setSelectedEventId('');
            setCategory('');
            setPaymentStatus('pagado');
        }
    }, [isOpen]);

    const loadAvailableEvents = async () => {
        try {
            setLoading(true);
            const res = await eventsService.getAll();
            const list: Event[] = Array.isArray(res.data) ? res.data : (res.data?.data || []);
            // Filtrar eventos disponibles (activos con cupos)
            const available = list.filter(e => {
                const st = (e.status || 'Activo').toLowerCase();
                const isSoldOut = e.takenSpots >= e.totalSpots && e.totalSpots > 0;
                return (st === 'activo' || st === 'inscripciones abiertas') && !isSoldOut;
            });
            setEvents(available);
            if (available.length > 0) {
                setSelectedEventId(available[0].id);
            }
        } catch (error) {
            console.error('Error loading available events:', error);
        } finally {
            setLoading(false);
        }
    };

    if (!isOpen || !student) return null;

    const studentFullName = `${student.firstName || student.user?.firstName || ''} ${student.lastName || student.user?.lastName || ''}`.trim();
    const selectedEvent = events.find(e => e.id === selectedEventId);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedEventId) {
            Swal.fire('Atención', 'Por favor selecciona un evento', 'warning');
            return;
        }

        try {
            setIsSubmitting(true);
            await eventsService.addParticipation(selectedEventId, student.id, paymentStatus, {
                category: category.trim() || undefined
            });

            Swal.fire({
                title: '¡Inscripción Exitosa!',
                text: `${studentFullName} ha sido inscrito en ${selectedEvent?.name}.`,
                icon: 'success',
                timer: 1800,
                showConfirmButton: false
            });

            onEnrolled();
            onClose();
        } catch (error: any) {
            console.error('Error al inscribir alumno:', error);
            const msg = error.response?.data?.message || error.message || 'No se pudo completar la inscripción';
            Swal.fire('Error', msg, 'error');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="fixed inset-0 z-[999] flex justify-end bg-gray-900/40 backdrop-blur-sm transition-all duration-300">
            {/* Panel Lateral Deslizante (Slide-over Drawer) */}
            <div className="bg-white w-full max-w-xl h-full shadow-2xl flex flex-col animate-slide-in-right overflow-hidden relative">
                
                {/* Header del Panel */}
                <div className="flex items-center justify-between px-6 py-5 border-b border-gray-100 bg-white sticky top-0 z-10">
                    <div>
                        <span className="text-[10px] uppercase font-bold tracking-widest text-[#6c5ce7] bg-purple-50 px-2.5 py-1 rounded-md border border-purple-100">
                            Inscripción Oficial
                        </span>
                        <h2 className="text-xl font-bold text-gray-900 mt-1">Inscribir a Evento</h2>
                        <p className="text-xs text-gray-500 mt-0.5">
                            Alumno: <span className="font-semibold text-gray-800">{studentFullName}</span> ({student.customId || 'Sin ID'})
                        </p>
                    </div>
                    <button 
                        onClick={onClose}
                        className="text-gray-400 hover:text-gray-700 p-2 rounded-xl hover:bg-gray-100 transition-colors"
                        title="Cerrar panel"
                    >
                        <FiX className="text-xl" />
                    </button>
                </div>

                {/* Formulario / Contenido scrolleable */}
                <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-5">
                    {loading ? (
                        <div className="space-y-4 animate-pulse py-2">
                            <div className="h-11 w-full rounded-xl bg-gray-200/80" />
                            <div className="h-24 w-full rounded-xl bg-gray-100" />
                            <div className="h-11 w-full rounded-xl bg-gray-200/70" />
                        </div>
                    ) : events.length === 0 ? (
                        <div className="text-center py-12 text-gray-500">
                            <FiCalendar className="mx-auto text-4xl text-gray-300 mb-2" />
                            <p className="font-bold text-gray-700">No hay eventos activos con cupos disponibles</p>
                            <p className="text-xs text-gray-400 mt-1">Crea nuevos eventos o habilita cupos en la sección de Eventos.</p>
                        </div>
                    ) : (
                        <>
                            {/* Selector de Evento */}
                            <div>
                                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">
                                    Seleccionar Evento
                                </label>
                                <PremiumSelect
                                    value={selectedEventId}
                                    onChange={(e) => setSelectedEventId(e.target.value)}
                                    className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm font-semibold text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#6c5ce7]/20 focus:border-[#6c5ce7] transition-all"
                                    required
                                >
                                    {events.map(ev => (
                                        <option key={ev.id} value={ev.id}>
                                            {ev.name} ({ev.type}) - ${Number(ev.price).toFixed(2)}
                                        </option>
                                    ))}
                                </PremiumSelect>
                            </div>

                            {/* Resumen del evento seleccionado */}
                            {selectedEvent && (
                                <div className="bg-purple-50/70 border border-purple-100 rounded-2xl p-4 space-y-2.5 text-xs">
                                    <div className="flex justify-between items-center text-purple-950 font-bold">
                                        <span className="flex items-center gap-1.5 px-2 py-0.5 bg-white/80 rounded-md">
                                            <FiTag className="text-[#6c5ce7]" /> {selectedEvent.type}
                                        </span>
                                        <span className="text-[#6c5ce7] font-black text-base">
                                            ${Number(selectedEvent.price).toFixed(2)}
                                        </span>
                                    </div>
                                    <div className="flex items-center gap-2 text-gray-600">
                                        <FiCalendar className="text-gray-400 shrink-0 text-sm" />
                                        <span>{new Date(selectedEvent.date).toLocaleString('es-ES', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', hour12: true })}</span>
                                    </div>
                                    <div className="flex items-center gap-2 text-gray-600">
                                        <FiMapPin className="text-gray-400 shrink-0 text-sm" />
                                        <span className="truncate">{selectedEvent.location}</span>
                                    </div>
                                    <div className="flex items-center gap-2 text-gray-600">
                                        <FiUsers className="text-gray-400 shrink-0 text-sm" />
                                        <span>Cupos: {selectedEvent.takenSpots} / {selectedEvent.totalSpots}</span>
                                    </div>
                                </div>
                            )}

                            {/* Categoría */}
                            <div>
                                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">
                                    Categoría (opcional)
                                </label>
                                <input 
                                    type="text"
                                    placeholder="Ej. Combate -68kg, Poomsae Infantil, Formas Avanzadas..."
                                    value={category}
                                    onChange={(e) => setCategory(e.target.value)}
                                    className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-xs font-semibold text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#6c5ce7]/20 focus:border-[#6c5ce7] transition-all"
                                />
                            </div>

                            {/* Estado del Pago */}
                            <div>
                                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">
                                    Estado del Pago
                                </label>
                                <div className="grid grid-cols-2 gap-3">
                                    <button
                                        type="button"
                                        onClick={() => setPaymentStatus('pagado')}
                                        className={`py-3 px-4 rounded-xl text-xs font-bold border transition-all flex items-center justify-center gap-1.5 ${
                                            paymentStatus === 'pagado'
                                                ? 'bg-green-500 text-white border-green-500 shadow-sm'
                                                : 'bg-gray-50 text-gray-600 border-gray-200 hover:bg-gray-100'
                                        }`}
                                    >
                                        <span>✓ Pagado</span>
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setPaymentStatus('pendiente')}
                                        className={`py-3 px-4 rounded-xl text-xs font-bold border transition-all flex items-center justify-center gap-1.5 ${
                                            paymentStatus === 'pendiente'
                                                ? 'bg-amber-500 text-white border-amber-500 shadow-sm'
                                                : 'bg-gray-50 text-gray-600 border-gray-200 hover:bg-gray-100'
                                        }`}
                                    >
                                        <span>⏳ Pendiente</span>
                                    </button>
                                </div>
                            </div>
                        </>
                    )}
                </form>

                {/* Footer de Acciones del Panel */}
                <div className="p-4 md:px-6 border-t border-gray-100 bg-gray-50/50 flex items-center justify-end gap-3 shrink-0">
                    <button
                        type="button"
                        onClick={onClose}
                        className="px-4 py-2.5 text-xs font-bold text-gray-600 hover:text-gray-900 border border-gray-200 rounded-xl hover:bg-white transition-colors"
                    >
                        Cancelar
                    </button>
                    <button
                        onClick={handleSubmit}
                        disabled={isSubmitting || events.length === 0}
                        className="bg-[#6c5ce7] hover:bg-[#5a4bcf] disabled:opacity-50 text-white px-6 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 shadow-md shadow-[#6c5ce7]/20 transition-all cursor-pointer"
                    >
                        <FiCheckCircle className="text-sm" />
                        <span>{isSubmitting ? 'Inscribiendo...' : 'Confirmar Inscripción'}</span>
                    </button>
                </div>

            </div>
        </div>
    );
};
