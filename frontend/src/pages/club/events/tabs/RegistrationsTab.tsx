import React, { useState, useEffect, useCallback } from 'react';
import { FiSearch, FiCheck, FiClock, FiPrinter, FiTrash2 } from 'react-icons/fi';
import { eventsService } from '../../../../services/events.service';
import Swal from 'sweetalert2';
import { SkeletonTableRows } from '../../../../components/ui';
import { PremiumSelect } from '../../../../components/ui/PremiumSelect';

export const RegistrationsTab: React.FC = () => {
    const [registrations, setRegistrations] = useState<any[]>([]);
    const [search, setSearch] = useState('');
    const [activeEventFilter, setActiveEventFilter] = useState('Todos los Eventos');
    const [isLoading, setIsLoading] = useState(true);

    const fetchRegistrations = useCallback(async () => {
        setIsLoading(true);
        try {
            const res = await eventsService.getClubParticipations();
            setRegistrations(Array.isArray(res.data) ? res.data : []);
        } catch (error) {
            console.error('Error loading registrations:', error);
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchRegistrations();
    }, [fetchRegistrations]);

    const eventNames = ['Todos los Eventos', ...Array.from(new Set(registrations.map(r => r.event?.name || r.event?.title).filter(Boolean)))];

    const filtered = registrations.filter(reg => {
        const studentName = reg.student?.user ? `${reg.student.user.firstName} ${reg.student.user.lastName}` : '';
        const cat = reg.category || '';
        const matchSearch = !search ||
            studentName.toLowerCase().includes(search.toLowerCase()) ||
            cat.toLowerCase().includes(search.toLowerCase());
        const eventLabel = reg.event?.name || reg.event?.title;
        const matchEvent = activeEventFilter === 'Todos los Eventos' || eventLabel === activeEventFilter;
        return matchSearch && matchEvent;
    });

    const handleMarkPaid = async (reg: any) => {
        const { value: method } = await Swal.fire({
            title: 'Registrar Pago del Evento',
            input: 'select',
            inputOptions: {
                CASH: 'Efectivo',
                TRANSFER: 'Transferencia',
                CARD: 'Tarjeta',
            },
            inputValue: 'CASH',
            showCancelButton: true,
            confirmButtonText: 'Confirmar Pago',
            cancelButtonText: 'Cancelar',
            confirmButtonColor: '#e11d2a',
        });
        if (!method) return;
        try {
            await eventsService.updateParticipation(reg.eventId, reg.id, { paymentStatus: 'pagado', paymentMethod: method });
            Swal.fire({ icon: 'success', title: 'Pago registrado en Finanzas', timer: 1400, showConfirmButton: false });
            fetchRegistrations();
        } catch {
            Swal.fire('Error', 'No se pudo actualizar el pago', 'error');
        }
    };

    const handleRemove = async (reg: any) => {
        const confirm = await Swal.fire({
            title: '¿Eliminar inscripción?',
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#ef4444',
            confirmButtonText: 'Eliminar',
            cancelButtonText: 'Cancelar',
        });
        if (!confirm.isConfirmed) return;
        try {
            await eventsService.removeParticipation(reg.eventId, reg.id);
            fetchRegistrations();
        } catch {
            Swal.fire('Error', 'No se pudo eliminar la inscripción', 'error');
        }
    };

    return (
        <div className="space-y-6">
            {/* Header & Actions */}
            <div className="theme-card-luxury relative overflow-hidden p-4 flex flex-col md:flex-row justify-between gap-4">
                <span className="pointer-events-none absolute top-0 left-0 h-[2.5px] w-24 bg-gradient-to-r from-[var(--theme-primary)] via-[var(--theme-gold)] to-transparent" aria-hidden="true" />
                <div className="flex flex-1 gap-3 max-w-xl">
                    <div className="relative flex-1">
                        <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                        <input
                            type="text"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Buscar alumno o categoría..."
                            className="w-full pl-10 pr-4 py-2.5 bg-gray-50/60 border border-gray-200 rounded-xl text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-[var(--theme-primary)]/20 focus:border-[var(--theme-primary)] transition-all"
                        />
                    </div>
                </div>
                <div className="flex items-center gap-2">
                    <PremiumSelect
                        value={activeEventFilter}
                        onChange={(e) => setActiveEventFilter(e.target.value)}
                        className="bg-gray-50/60 border border-gray-200 text-gray-700 px-4 py-2.5 rounded-xl text-sm font-semibold focus:bg-white focus:outline-none focus:ring-2 focus:ring-[var(--theme-primary)]/20"
                    >
                        {eventNames.map(name => (
                            <option key={name} value={name}>{name}</option>
                        ))}
                    </PremiumSelect>
                </div>
            </div>

            {/* List */}
            <div className="theme-card-luxury overflow-hidden relative">
                <span className="pointer-events-none absolute top-0 left-0 h-[2.5px] w-28 bg-gradient-to-r from-[var(--theme-primary)] via-[var(--theme-gold)] to-transparent" aria-hidden="true" />
                <div className="p-6 border-b border-gray-100 flex flex-wrap items-center justify-between gap-4 bg-gray-50/50">
                    <div>
                        <div className="flex items-center gap-2.5">
                            <span className="w-1 h-4 rounded-full bg-[var(--theme-primary)]" />
                            <h3 className="text-lg font-extrabold text-gray-900">Inscripciones y Logística</h3>
                            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-red-50 text-[var(--theme-primary)] border border-red-100">
                                {filtered.length}
                            </span>
                        </div>
                        <p className="text-sm text-gray-500 mt-1">Control de pagos y participación por evento.</p>
                    </div>
                    <div className="flex gap-2">
                        <button
                            onClick={() => window.print()}
                            className="bg-white border border-gray-200 text-gray-700 hover:border-[var(--theme-primary)]/40 hover:text-[var(--theme-primary)] px-3.5 py-2 rounded-xl text-sm font-bold flex items-center gap-2 transition-colors shadow-sm"
                        >
                            <FiPrinter /> Imprimir Lista
                        </button>
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm min-w-[900px]">
                        <thead>
                            <tr className="bg-gray-50/50 border-b border-gray-100">
                                <th className="py-4 px-6 font-bold text-gray-500 text-xs uppercase tracking-wider">Alumno / Grado</th>
                                <th className="py-4 px-6 font-bold text-gray-500 text-xs uppercase tracking-wider">Evento</th>
                                <th className="py-4 px-6 font-bold text-gray-500 text-xs uppercase tracking-wider">Categoría</th>
                                <th className="py-4 px-6 font-bold text-gray-500 text-xs uppercase tracking-wider text-center">Pago</th>
                                <th className="py-4 px-6 font-bold text-gray-500 text-xs uppercase tracking-wider text-right">Acciones</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50">
                            {isLoading ? (
                                <SkeletonTableRows rows={5} columns={5} />
                            ) : filtered.length === 0 ? (
                                <tr><td colSpan={5} className="p-8 text-center text-gray-400">No hay inscripciones registradas en eventos.</td></tr>
                            ) : (
                                filtered.map((reg) => {
                                    const name = reg.student?.user
                                        ? `${reg.student.user.firstName} ${reg.student.user.lastName}`
                                        : 'Alumno';
                                    const isPaid = (reg.paymentStatus || '').toLowerCase() === 'pagado';
                                    const initials = name
                                        .split(' ')
                                        .slice(0, 2)
                                        .map((n: string) => n[0] || '')
                                        .join('')
                                        .toUpperCase() || 'AL';
                                    return (
                                        <tr key={reg.id} className="hover:bg-red-50/20 transition-colors">
                                            <td className="py-4 px-6">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[var(--theme-primary)] to-[var(--theme-primary-dark)] text-white text-xs font-extrabold flex items-center justify-center shrink-0 shadow-sm">
                                                        {initials}
                                                    </div>
                                                    <div>
                                                        <p className="font-bold text-gray-900">{name}</p>
                                                        <p className="text-xs text-gray-400">{reg.student?.beltLevel || 'Blanco'}</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="py-4 px-6 font-semibold text-gray-800">{reg.event?.name || reg.event?.title || 'Evento'}</td>
                                            <td className="py-4 px-6 text-gray-600">{reg.category || reg.role || 'General'}</td>
                                            <td className="py-4 px-6 text-center">
                                                <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold capitalize ${
                                                    isPaid ? 'bg-green-50 text-green-700' : 'bg-amber-50 text-amber-700'
                                                }`}>
                                                    {isPaid ? <FiCheck /> : <FiClock />} {reg.paymentStatus || 'Pendiente'}
                                                </span>
                                            </td>
                                            <td className="py-4 px-6 text-right">
                                                <div className="inline-flex items-center gap-2">
                                                    {!isPaid && (
                                                        <button
                                                            onClick={() => handleMarkPaid(reg)}
                                                            className="px-3 py-1 rounded-lg bg-green-50 hover:bg-green-100 text-green-700 text-xs font-bold"
                                                        >
                                                            Marcar Pagado
                                                        </button>
                                                    )}
                                                    <button
                                                        onClick={() => handleRemove(reg)}
                                                        className="p-1.5 text-gray-400 hover:text-red-500 rounded-lg"
                                                        title="Eliminar"
                                                    >
                                                        <FiTrash2 />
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
            </div>
        </div>
    );
};
