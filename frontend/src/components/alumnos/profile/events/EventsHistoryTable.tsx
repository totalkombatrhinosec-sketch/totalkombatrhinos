import React, { useState } from 'react';
import { FiCalendar, FiMapPin, FiClock, FiCheck, FiTag, FiEdit2, FiTrash2 } from 'react-icons/fi';
import Swal from 'sweetalert2';
import type { EventParticipation } from '../../../../services/events.service';
import { eventsService } from '../../../../services/events.service';
import { EditParticipationModal } from './EditParticipationModal';

interface EventsHistoryTableProps {
    participations: EventParticipation[];
    loading?: boolean;
    onParticipationChanged?: () => void;
}

export const EventsHistoryTable: React.FC<EventsHistoryTableProps> = ({ 
    participations, 
    loading,
    onParticipationChanged 
}) => {
    const [selectedParticipation, setSelectedParticipation] = useState<EventParticipation | null>(null);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);

    const formatDate = (dateStr: string) => {
        const d = new Date(dateStr);
        return d.toLocaleDateString('es-ES', { day: '2-digit', month: '2-digit', year: 'numeric' });
    };

    const handleEditClick = (p: EventParticipation) => {
        setSelectedParticipation(p);
        setIsEditModalOpen(true);
    };

    const handleTogglePayment = async (p: EventParticipation) => {
        const nextStatus = (p.paymentStatus || '').toLowerCase() === 'pagado' ? 'pendiente' : 'pagado';
        try {
            await eventsService.updateParticipation(p.eventId, p.id, {
                paymentStatus: nextStatus
            });
            if (onParticipationChanged) onParticipationChanged();
        } catch (error) {
            console.error('Error toggling payment status:', error);
            Swal.fire('Error', 'No se pudo cambiar el estado de pago', 'error');
        }
    };

    const handleDeleteParticipation = async (p: EventParticipation) => {
        const eventName = p.event?.name || 'este evento';
        const result = await Swal.fire({
            title: '¿Eliminar participación?',
            text: `Se dará de baja al alumno de "${eventName}" y se liberará su cupo. Esta acción no se puede deshacer.`,
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#ef4444',
            cancelButtonColor: '#6b7280',
            confirmButtonText: 'Sí, eliminar',
            cancelButtonText: 'Cancelar'
        });

        if (result.isConfirmed) {
            try {
                await eventsService.removeParticipation(p.eventId, p.id);
                Swal.fire({
                    title: '¡Eliminado!',
                    text: 'La inscripción ha sido eliminada con éxito.',
                    icon: 'success',
                    timer: 1500,
                    showConfirmButton: false
                });
                if (onParticipationChanged) onParticipationChanged();
            } catch (error) {
                console.error('Error removing participation:', error);
                Swal.fire('Error', 'No se pudo eliminar la participación', 'error');
            }
        }
    };

    return (
        <div className="theme-card-luxury overflow-hidden flex flex-col min-w-0">
            <span className="pointer-events-none absolute top-0 left-0 h-[2.5px] w-28 bg-gradient-to-r from-[var(--theme-primary)] via-[var(--theme-gold)] to-transparent" aria-hidden="true" />
            <div className="p-5 border-b border-gray-100 flex justify-between items-center bg-gray-50/40">
                <div>
                    <h3 className="font-extrabold text-gray-900 flex items-center gap-2">
                        <span className="w-1 h-4 rounded-full bg-[var(--theme-primary)]" />
                        <span>Historial de Participación</span>
                    </h3>
                    <p className="text-xs text-gray-400 mt-0.5">Registro oficial de torneos, seminarios y actividades del alumno.</p>
                </div>
                <span className="text-xs font-semibold px-3 py-1 bg-red-50 text-[var(--theme-primary)] rounded-full border border-red-100">
                    {participations.length} evento{participations.length === 1 ? '' : 's'}
                </span>
            </div>
            
            <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse min-w-[750px]">
                    <thead>
                        <tr className="border-b border-gray-100 text-[10px] uppercase tracking-wider text-gray-400 font-semibold bg-gray-50/70">
                            <th className="p-4">Fecha</th>
                            <th className="p-4">Evento</th>
                            <th className="p-4">Tipo</th>
                            <th className="p-4">Categoría</th>
                            <th className="p-4 text-center">Estado Pago</th>
                            <th className="p-4 text-center">Resultado</th>
                            <th className="p-4 text-center">Acciones</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50 text-sm">
                        {loading ? (
                            Array.from({ length: 4 }).map((_, idx) => (
                                <tr key={idx} className="animate-pulse">
                                    <td className="p-4"><div className="h-4 w-36 rounded bg-gray-200" /></td>
                                    <td className="p-4"><div className="h-4 w-20 rounded bg-gray-100" /></td>
                                    <td className="p-4"><div className="h-4 w-24 rounded bg-gray-100" /></td>
                                    <td className="p-4"><div className="h-4 w-20 rounded bg-gray-200/80" /></td>
                                    <td className="p-4"><div className="h-5 w-16 rounded-full bg-gray-200/70 mx-auto" /></td>
                                    <td className="p-4"><div className="h-5 w-16 rounded-full bg-gray-100 mx-auto" /></td>
                                    <td className="p-4"><div className="h-7 w-16 rounded-lg bg-gray-200/80 mx-auto" /></td>
                                </tr>
                            ))
                        ) : participations.length === 0 ? (
                            <tr>
                                <td colSpan={7} className="p-12 text-center text-gray-400">
                                    <FiCalendar className="mx-auto text-3xl mb-2 text-gray-300" />
                                    <p className="text-sm font-semibold text-gray-600">Sin historial de eventos</p>
                                    <p className="text-xs text-gray-400 mt-1">Este alumno aún no ha participado en ningún evento del club.</p>
                                </td>
                            </tr>
                        ) : (
                            participations.map((p) => {
                                const event = p.event;
                                const isPaid = (p.paymentStatus || '').toLowerCase() === 'pagado';
                                const res = (p.result || '').toLowerCase();

                                return (
                                    <tr key={p.id} className="hover:bg-gray-50/50 transition-colors group">
                                        <td className="p-4 font-semibold text-gray-800 whitespace-nowrap">
                                            {event?.date ? formatDate(event.date) : formatDate(p.registrationDate)}
                                        </td>
                                        <td className="p-4">
                                            <p className="font-bold text-gray-800 leading-snug">
                                                {event?.name || 'Evento sin nombre'}
                                            </p>
                                            <p className="text-[10px] text-gray-400 flex items-center gap-1 mt-0.5">
                                                <FiMapPin /> {event?.location || 'Sede del club'}
                                            </p>
                                        </td>
                                        <td className="p-4 text-gray-600">
                                            <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider border ${
                                                event?.type === 'Torneo' ? 'bg-red-50 text-red-600 border-red-100' :
                                                event?.type === 'Seminario' ? 'bg-purple-50 text-purple-600 border-purple-100' :
                                                'bg-blue-50 text-blue-600 border-blue-100'
                                            }`}>
                                                {event?.type || 'Actividad'}
                                            </span>
                                        </td>
                                        <td className="p-4 text-gray-600">
                                            <p className="font-semibold text-xs text-gray-800">
                                                {p.category || 'General'}
                                            </p>
                                        </td>
                                        <td className="p-4 text-center">
                                            <button
                                                type="button"
                                                onClick={() => handleTogglePayment(p)}
                                                title="Haz clic para alternar entre Pagado y Pendiente"
                                                className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border transition-all cursor-pointer hover:scale-105 ${
                                                    isPaid 
                                                        ? 'bg-green-50 text-green-700 border-green-200 hover:bg-green-100' 
                                                        : 'bg-amber-50 text-amber-700 border-amber-200 hover:bg-amber-100'
                                                }`}
                                            >
                                                {isPaid ? <FiCheck /> : <FiClock />}
                                                {p.paymentStatus}
                                            </button>
                                        </td>
                                        <td className="p-4 text-center">
                                            {res.includes('oro') || res.includes('gold') ? (
                                                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-yellow-50 text-yellow-700 border border-yellow-200 font-bold text-[11px] shadow-sm">
                                                    <span className="text-yellow-500">🥇</span> Oro
                                                </span>
                                            ) : res.includes('plata') || res.includes('silver') ? (
                                                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-gray-100 text-gray-700 border border-gray-300 font-bold text-[11px] shadow-sm">
                                                    <span className="text-gray-400">🥈</span> Plata
                                                </span>
                                            ) : res.includes('bronce') || res.includes('bronze') ? (
                                                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-orange-50 text-orange-800 border border-orange-200 font-bold text-[11px] shadow-sm">
                                                    <span className="text-orange-500">🥉</span> Bronce
                                                </span>
                                            ) : p.result ? (
                                                <span className="px-2.5 py-1 rounded-md bg-purple-50 text-purple-700 border border-purple-200 font-semibold text-[11px]">
                                                    {p.result}
                                                </span>
                                            ) : (
                                                <span className="text-xs text-gray-400 font-normal">
                                                    Sin resultado
                                                </span>
                                            )}
                                        </td>
                                        <td className="p-4 text-center whitespace-nowrap">
                                            <div className="flex items-center justify-center gap-1.5">
                                                <button
                                                    type="button"
                                                    onClick={() => handleEditClick(p)}
                                                    className="p-2 rounded-xl bg-purple-50 hover:bg-purple-100 text-[#6c5ce7] border border-purple-100 transition-colors"
                                                    title="Editar resultado, medalla o estado"
                                                >
                                                    <FiEdit2 className="text-xs" />
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => handleDeleteParticipation(p)}
                                                    className="p-2 rounded-xl bg-red-50 hover:bg-red-100 text-red-600 border border-red-100 transition-colors"
                                                    title="Dar de baja de este evento"
                                                >
                                                    <FiTrash2 className="text-xs" />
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

            {/* Modal para editar resultado, medalla y pago */}
            {selectedParticipation && (
                <EditParticipationModal 
                    isOpen={isEditModalOpen}
                    onClose={() => {
                        setIsEditModalOpen(false);
                        setSelectedParticipation(null);
                    }}
                    participation={selectedParticipation}
                    onUpdated={() => {
                        if (onParticipationChanged) onParticipationChanged();
                    }}
                />
            )}
        </div>
    );
};
