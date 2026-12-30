import React, { useEffect, useState, useCallback } from 'react';
import { FiSearch, FiCheck, FiClock, FiAlertCircle, FiPlus } from 'react-icons/fi';
import { paymentsService } from '../../../../services/payments.service';
import { PaymentStatus } from '../../../../types/payments.types';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import Swal from 'sweetalert2';
import { SkeletonTableRows } from '../../../../components/ui';

interface IncomesTabProps {
    onNewCharge?: () => void;
}

export const IncomesTab: React.FC<IncomesTabProps> = ({ onNewCharge }) => {
    const [payments, setPayments] = useState<any[]>([]);
    const [activeFilter, setActiveFilter] = useState<'Todos' | 'Pagados' | 'Pendientes' | 'Atrasados'>('Todos');
    const [search, setSearch] = useState('');
    const [isLoading, setIsLoading] = useState(true);

    const fetchPayments = useCallback(async () => {
        setIsLoading(true);
        try {
            const statusParam =
                activeFilter === 'Pagados' ? PaymentStatus.PAID :
                activeFilter === 'Pendientes' ? PaymentStatus.PENDING :
                activeFilter === 'Atrasados' ? PaymentStatus.LATE :
                undefined;
            const res = await paymentsService.getAll({ status: statusParam, page: 1, limit: 100 });
            setPayments(res.data || []);
        } catch (error) {
            console.error('Error loading payments:', error);
        } finally {
            setIsLoading(false);
        }
    }, [activeFilter]);

    useEffect(() => {
        fetchPayments();
    }, [fetchPayments]);

    const handleMarkPaid = async (id: string) => {
        const { value: method } = await Swal.fire({
            title: 'Registrar Pago',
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
            await paymentsService.markAsPaid(id, method);
            Swal.fire({ icon: 'success', title: 'Pago registrado', timer: 1300, showConfirmButton: false });
            fetchPayments();
        } catch {
            Swal.fire('Error', 'No se pudo marcar como pagado', 'error');
        }
    };

    const filtered = payments.filter(p => {
        const studentName = p.student?.user ? `${p.student.user.firstName} ${p.student.user.lastName}` : '';
        const concept = p.concept || '';
        return !search ||
            studentName.toLowerCase().includes(search.toLowerCase()) ||
            concept.toLowerCase().includes(search.toLowerCase());
    });

    return (
        <div className="space-y-6">
            {/* Header & Actions */}
            <div className="flex flex-col md:flex-row justify-between gap-4">
                <div className="flex flex-1 gap-3 max-w-xl">
                    <div className="relative flex-1">
                        <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                        <input
                            type="text"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Buscar por alumno o concepto..."
                            className="w-full pl-10 pr-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[var(--theme-primary)]/20 focus:border-[var(--theme-primary)] transition-all shadow-sm"
                        />
                    </div>
                </div>
                <div className="flex flex-wrap bg-white border border-gray-200/80 p-1 rounded-xl shadow-sm gap-1">
                    {(['Todos', 'Pagados', 'Pendientes', 'Atrasados'] as const).map(filter => (
                        <button
                            key={filter}
                            onClick={() => setActiveFilter(filter)}
                            className={`px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-bold transition-all ${
                                activeFilter === filter
                                    ? 'bg-gradient-to-r from-[var(--theme-primary)] to-[var(--theme-primary-dark)] text-white shadow-sm'
                                    : 'text-gray-500 hover:text-gray-800 hover:bg-gray-50'
                            }`}
                        >
                            {filter}
                        </button>
                    ))}
                </div>
            </div>

            {/* List */}
            <div className="theme-card-luxury overflow-hidden">
                <span className="pointer-events-none absolute top-0 left-0 h-[2.5px] w-28 bg-gradient-to-r from-[var(--theme-primary)] via-[var(--theme-gold)] to-transparent" aria-hidden="true" />
                <div className="p-6 border-b border-gray-100 flex flex-wrap items-center justify-between gap-4 bg-gray-50/40">
                    <div>
                        <h3 className="text-lg font-extrabold text-gray-900 flex items-center gap-2">
                            <span className="w-1 h-4 rounded-full bg-[var(--theme-primary)]" />
                            <span>Registro de Cobros</span>
                        </h3>
                        <p className="text-sm text-gray-500 mt-1">Gestión de mensualidades y pagos adicionales.</p>
                    </div>
                    {onNewCharge && (
                        <button
                            onClick={onNewCharge}
                            className="bg-gradient-to-r from-[var(--theme-primary)] to-[var(--theme-primary-dark)] hover:brightness-110 text-white px-4 py-2.5 rounded-xl text-sm font-bold flex items-center gap-2 shadow-md shadow-red-600/20 transition-all"
                        >
                            <FiPlus /> Nuevo Cobro
                        </button>
                    )}
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm min-w-[800px]">
                        <thead>
                            <tr className="bg-gray-50/50 border-b border-gray-100">
                                <th className="py-4 px-6 font-bold text-gray-500 text-xs uppercase tracking-wider">Alumno</th>
                                <th className="py-4 px-6 font-bold text-gray-500 text-xs uppercase tracking-wider">Concepto</th>
                                <th className="py-4 px-6 font-bold text-gray-500 text-xs uppercase tracking-wider">Fecha / Límite</th>
                                <th className="py-4 px-6 font-bold text-gray-500 text-xs uppercase tracking-wider">Monto</th>
                                <th className="py-4 px-6 font-bold text-gray-500 text-xs uppercase tracking-wider text-center">Estado</th>
                                <th className="py-4 px-6 font-bold text-gray-500 text-xs uppercase tracking-wider text-right">Acciones</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50">
                            {isLoading ? (
                                <SkeletonTableRows rows={5} columns={6} />
                            ) : filtered.length === 0 ? (
                                <tr><td colSpan={6} className="p-8 text-center text-gray-400">No hay pagos registrados.</td></tr>
                            ) : (
                                filtered.map((income) => {
                                    const name = income.student?.user
                                        ? `${income.student.user.firstName} ${income.student.user.lastName}`
                                        : 'Alumno';
                                    const isPaid = income.status === PaymentStatus.PAID;
                                    const isLate = income.status === PaymentStatus.LATE;
                                    return (
                                        <tr key={income.id} className="hover:bg-gray-50/50 transition-colors group">
                                            <td className="py-4 px-6">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[var(--theme-primary)] to-[var(--theme-primary-dark)] flex items-center justify-center text-white font-extrabold text-xs shrink-0 shadow-sm">
                                                        {name.charAt(0)}
                                                    </div>
                                                    <p className="font-bold text-gray-900">{name}</p>
                                                </div>
                                            </td>
                                            <td className="py-4 px-6">
                                                <div className="flex items-center gap-2 flex-wrap">
                                                    <p className="font-semibold text-gray-800">{income.concept || 'Mensualidad'}</p>
                                                    {income.category === 'EVENT' && (
                                                        <span className="px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider bg-amber-50 text-amber-700 border border-amber-200/80">
                                                            Evento
                                                        </span>
                                                    )}
                                                </div>
                                            </td>
                                            <td className="py-4 px-6">
                                                <p className="text-gray-600 font-medium">
                                                    {income.dueDate ? format(new Date(income.dueDate), 'dd MMM yyyy', { locale: es }) : '-'}
                                                </p>
                                            </td>
                                            <td className="py-4 px-6">
                                                <p className="font-black text-gray-900">${Number(income.amount).toFixed(2)}</p>
                                                {Number(income.passThroughAmount || 0) > 0 && (
                                                    <p className="text-[10px] text-gray-500 mt-0.5">
                                                        Ganancia club: <span className="font-bold text-[var(--theme-primary)]">${Math.max(0, Number(income.amount) - Number(income.passThroughAmount)).toFixed(2)}</span> · Asoc.: ${Number(income.passThroughAmount).toFixed(2)}
                                                    </p>
                                                )}
                                                {isPaid && income.method && (
                                                    <p className="text-[10px] text-gray-400 mt-0.5">{income.method}</p>
                                                )}
                                            </td>
                                            <td className="py-4 px-6 text-center">
                                                <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider border ${
                                                    isPaid ? 'bg-green-50 text-green-700 border-green-200' :
                                                    isLate ? 'bg-red-50 text-red-700 border-red-200' :
                                                    'bg-amber-50 text-amber-700 border-amber-200'
                                                }`}>
                                                    {isPaid ? <><FiCheck /> Pagado</> : isLate ? <><FiAlertCircle /> Atrasado</> : <><FiClock /> Pendiente</>}
                                                </span>
                                            </td>
                                            <td className="py-4 px-6 text-right">
                                                {!isPaid && (
                                                    <button
                                                        onClick={() => handleMarkPaid(income.id)}
                                                        className="px-3 py-1.5 rounded-lg bg-red-50 hover:bg-red-100 text-[var(--theme-primary)] text-xs font-bold transition-colors"
                                                    >
                                                        Marcar Pagado
                                                    </button>
                                                )}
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
