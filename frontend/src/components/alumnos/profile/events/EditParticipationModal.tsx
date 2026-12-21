import React, { useState, useEffect } from 'react';
import { FiX, FiCheckCircle, FiAward, FiTag, FiCalendar, FiDollarSign } from 'react-icons/fi';
import Swal from 'sweetalert2';
import { eventsService } from '../../../../services/events.service';
import type { EventParticipation } from '../../../../services/events.service';

interface EditParticipationModalProps {
    isOpen: boolean;
    onClose: () => void;
    participation: EventParticipation | null;
    onUpdated: () => void;
}

export const EditParticipationModal: React.FC<EditParticipationModalProps> = ({
    isOpen,
    onClose,
    participation,
    onUpdated
}) => {
    const [result, setResult] = useState<string>('');
    const [paymentStatus, setPaymentStatus] = useState<string>('pagado');
    const [category, setCategory] = useState<string>('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        if (participation) {
            setResult(participation.result || '');
            setPaymentStatus(participation.paymentStatus || 'pendiente');
            setCategory(participation.category || '');
        }
    }, [participation, isOpen]);

    if (!isOpen || !participation) return null;

    const event = participation.event;

    const medalOptions = [
        { label: 'Oro', icon: '🥇', value: 'Oro', color: 'border-yellow-300 bg-yellow-50 text-yellow-800' },
        { label: 'Plata', icon: '🥈', value: 'Plata', color: 'border-gray-300 bg-gray-50 text-gray-800' },
        { label: 'Bronce', icon: '🥉', value: 'Bronce', color: 'border-orange-300 bg-orange-50 text-orange-800' },
        { label: 'Participación', icon: '🎖️', value: 'Participación', color: 'border-purple-200 bg-purple-50 text-purple-700' },
        { label: 'Sin Medalla', icon: '⚪', value: '', color: 'border-gray-200 bg-gray-50 text-gray-600' },
    ];

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            setIsSubmitting(true);
            await eventsService.updateParticipation(participation.eventId, participation.id, {
                result: result || undefined,
                paymentStatus,
                category: category.trim() || undefined
            });

            Swal.fire({
                title: '¡Actualizado!',
                text: 'La participación ha sido modificada con éxito.',
                icon: 'success',
                timer: 1500,
                showConfirmButton: false
            });

            onUpdated();
            onClose();
        } catch (error) {
            console.error('Error updating participation:', error);
            Swal.fire('Error', 'No se pudo actualizar la participación', 'error');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="fixed inset-0 z-[999] flex justify-end bg-gray-900/40 backdrop-blur-sm transition-all duration-300">
            {/* Panel Lateral Deslizante */}
            <div className="bg-white w-full max-w-lg h-full shadow-2xl flex flex-col animate-slide-in-right overflow-hidden relative">
                
                {/* Header */}
                <div className="flex items-center justify-between px-6 py-5 border-b border-gray-100 bg-white sticky top-0 z-10">
                    <div>
                        <span className="text-[10px] uppercase font-bold tracking-widest text-[#6c5ce7] bg-purple-50 px-2.5 py-1 rounded-md border border-purple-100">
                            Gestión de Participación
                        </span>
                        <h2 className="text-xl font-bold text-gray-900 mt-1">Editar Resultado y Estado</h2>
                        <p className="text-xs text-gray-500 mt-0.5">
                            Evento: <span className="font-semibold text-gray-800">{event?.name || 'Evento'}</span>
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

                {/* Formulario */}
                <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-6">
                    
                    {/* Selector de Medalla / Resultado */}
                    <div>
                        <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                            <FiAward className="text-[#6c5ce7]" /> Medalla u Obtenido
                        </label>
                        <p className="text-[11px] text-gray-400 mb-3">
                            Selecciona la medalla obtenida por el alumno en esta competición:
                        </p>
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                            {medalOptions.map(opt => {
                                const isSelected = (result || '') === opt.value;
                                return (
                                    <button
                                        key={opt.label}
                                        type="button"
                                        onClick={() => setResult(opt.value)}
                                        className={`p-3 rounded-2xl border text-center transition-all flex flex-col items-center justify-center gap-1 ${
                                            isSelected 
                                                ? `${opt.color} ring-2 ring-[#6c5ce7] shadow-sm font-bold scale-[1.02]` 
                                                : 'border-gray-200 bg-white text-gray-600 hover:bg-gray-50 font-medium'
                                        }`}
                                    >
                                        <span className="text-2xl">{opt.icon}</span>
                                        <span className="text-xs">{opt.label}</span>
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    {/* Estado del Pago */}
                    <div>
                        <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                            <FiDollarSign className="text-green-600" /> Estado del Pago de Inscripción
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

                    {/* Categoría */}
                    <div>
                        <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                            <FiTag className="text-[#6c5ce7]" /> Categoría
                        </label>
                        <input 
                            type="text"
                            placeholder="Ej. Combate -68kg, Poomsae Infantil, Formas..."
                            value={category}
                            onChange={(e) => setCategory(e.target.value)}
                            className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-xs font-semibold text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#6c5ce7]/20 focus:border-[#6c5ce7] transition-all"
                        />
                    </div>

                    {/* Resumen del evento */}
                    {event && (
                        <div className="bg-gray-50 border border-gray-100 rounded-2xl p-4 space-y-1.5 text-xs text-gray-500">
                            <div className="flex justify-between items-center text-gray-800 font-bold">
                                <span>{event.name}</span>
                                <span className="text-[#6c5ce7]">${Number(event.price).toFixed(2)}</span>
                            </div>
                            <div className="flex items-center gap-1.5 text-gray-400">
                                <FiCalendar />
                                <span>{new Date(event.date).toLocaleDateString('es-ES', { day: '2-digit', month: 'long', year: 'numeric' })}</span>
                            </div>
                        </div>
                    )}
                </form>

                {/* Footer de Acciones */}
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
                        disabled={isSubmitting}
                        className="bg-[#6c5ce7] hover:bg-[#5a4bcf] disabled:opacity-50 text-white px-6 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 shadow-md shadow-[#6c5ce7]/20 transition-all cursor-pointer"
                    >
                        <FiCheckCircle className="text-sm" />
                        <span>{isSubmitting ? 'Guardando...' : 'Guardar Cambios'}</span>
                    </button>
                </div>

            </div>
        </div>
    );
};
