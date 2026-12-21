import React, { useEffect, useMemo, useState } from 'react';
import { FiCheckCircle, FiClock, FiAlertCircle, FiCreditCard, FiShield } from 'react-icons/fi';
import { StudentLayout, useStudentPortal } from '../../components/layout/StudentLayout';
import { Skeleton } from '../../components/ui';
import { paymentsService } from '../../services/payments.service';
import { membershipsService } from '../../services/memberships.service';
import { formatSafeDate } from '../../utils/dateFormat';
import { Payment, PaymentStatus } from '../../types/payments.types';

const StudentPayments: React.FC = () => {
    const { student } = useStudentPortal();
    const [payments, setPayments] = useState<Payment[]>([]);
    const [memberships, setMemberships] = useState<any[]>([]);
    const [statusFilter, setStatusFilter] = useState<string>('');
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        setIsLoading(true);
        Promise.allSettled([
            paymentsService.getAll({ studentId: 'me' }).then((response) => {
                if (response.data && Array.isArray(response.data)) {
                    setPayments(response.data);
                } else if ((response as any).success && Array.isArray((response as any).data)) {
                    setPayments((response as any).data);
                }
            }),
            membershipsService.getStudentMemberships(student?.id).then((res) => {
                setMemberships(Array.isArray(res?.data) ? res.data : []);
            }),
        ]).finally(() => setIsLoading(false));
    }, [student?.id]);

    const activeMembership = useMemo(
        () => memberships.find((m) => m.status === 'ACTIVO') || memberships[0] || null,
        [memberships]
    );

    const summary = useMemo(() => {
        const paid = payments
            .filter((p) => p.status === PaymentStatus.PAID)
            .reduce((s, p) => s + Number(p.amount || 0), 0);
        const pending = payments
            .filter((p) => p.status === PaymentStatus.PENDING)
            .reduce((s, p) => s + Number(p.amount || 0), 0);
        const late = payments
            .filter((p) => p.status === PaymentStatus.LATE)
            .reduce((s, p) => s + Number(p.amount || 0), 0);
        return { paid, pending, late };
    }, [payments]);

    const filtered = useMemo(() => {
        if (!statusFilter) return payments;
        return payments.filter((p) => p.status === statusFilter);
    }, [payments, statusFilter]);

    const getStatusBadge = (status: PaymentStatus) => {
        switch (status) {
            case PaymentStatus.PAID:
                return (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                        <FiCheckCircle className="text-xs" /> Pagado
                    </span>
                );
            case PaymentStatus.PENDING:
                return (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-amber-50 text-amber-700 border border-amber-200">
                        <FiClock className="text-xs" /> Pendiente
                    </span>
                );
            case PaymentStatus.LATE:
                return (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-red-50 text-red-700 border border-red-200">
                        <FiAlertCircle className="text-xs" /> Atrasado
                    </span>
                );
            default:
                return <span className="text-xs font-semibold text-gray-500">{status}</span>;
        }
    };

    return (
        <StudentLayout>
            <div className="space-y-5">
                {/* Header */}
                <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                        <h1 className="text-xl sm:text-2xl font-extrabold text-gray-900">Mis Pagos y Membresía</h1>
                        <p className="text-xs sm:text-sm text-gray-500 mt-0.5">
                            Estado de cuenta, mensualidades y plan activo en el club.
                        </p>
                    </div>
                </div>

                {/* Active Membership Banner */}
                {activeMembership && (
                    <div className="rounded-2xl p-4 sm:p-5 bg-gradient-to-r from-[#181316] to-[#26171d] text-white border border-amber-500/20 shadow-md flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="flex items-center gap-3">
                            <div className="w-11 h-11 rounded-xl bg-amber-500/20 text-amber-300 flex items-center justify-center shrink-0">
                                <FiShield className="text-xl" />
                            </div>
                            <div>
                                <p className="text-[11px] uppercase font-bold text-amber-300 tracking-wider">Membresía</p>
                                <p className="text-base font-extrabold">{activeMembership.plan?.name || 'Plan del Club'}</p>
                                <p className="text-xs text-gray-300">
                                    {activeMembership.endDate
                                        ? `Vigencia hasta ${formatSafeDate(activeMembership.endDate)}`
                                        : 'Plan vigente'}
                                </p>
                            </div>
                        </div>
                        <span className="self-start sm:self-auto px-3 py-1 rounded-full text-xs font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-400/30">
                            {activeMembership.status}
                        </span>
                    </div>
                )}

                {/* Summary Cards */}
                {isLoading ? (
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        {[1, 2, 3].map((i) => (
                            <Skeleton key={i} className="h-24 w-full rounded-2xl" />
                        ))}
                    </div>
                ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div className="bg-white rounded-2xl p-4 border border-gray-100 shadow-sm">
                            <p className="text-xs font-bold text-emerald-600 uppercase">Total Pagado</p>
                            <p className="text-2xl font-extrabold text-gray-900 mt-1">${summary.paid.toFixed(2)}</p>
                        </div>
                        <div className="bg-white rounded-2xl p-4 border border-gray-100 shadow-sm">
                            <p className="text-xs font-bold text-amber-600 uppercase">Por Pagar</p>
                            <p className="text-2xl font-extrabold text-gray-900 mt-1">${summary.pending.toFixed(2)}</p>
                        </div>
                        <div className="bg-white rounded-2xl p-4 border border-gray-100 shadow-sm">
                            <p className="text-xs font-bold text-red-600 uppercase">Vencido</p>
                            <p className="text-2xl font-extrabold text-gray-900 mt-1">${summary.late.toFixed(2)}</p>
                        </div>
                    </div>
                )}

                {/* Filter Pills */}
                <div className="flex items-center gap-2 overflow-x-auto pb-1 hide-scrollbar">
                    {[
                        { value: '', label: 'Todos' },
                        { value: PaymentStatus.PENDING, label: 'Pendientes' },
                        { value: PaymentStatus.LATE, label: 'Atrasados' },
                        { value: PaymentStatus.PAID, label: 'Pagados' },
                    ].map((opt) => (
                        <button
                            key={opt.value || 'all'}
                            type="button"
                            onClick={() => setStatusFilter(opt.value)}
                            className={`px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                                statusFilter === opt.value
                                    ? 'bg-red-600 text-white shadow-sm'
                                    : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'
                            }`}
                        >
                            {opt.label}
                        </button>
                    ))}
                </div>

                {/* Payments List */}
                <div className="space-y-3">
                    {isLoading ? (
                        <div className="space-y-3">
                            {[1, 2, 3].map((i) => (
                                <Skeleton key={i} className="h-20 w-full rounded-2xl" />
                            ))}
                        </div>
                    ) : filtered.length === 0 ? (
                        <div className="bg-white rounded-2xl p-8 text-center text-sm text-gray-500 border border-gray-100">
                            No hay pagos registrados para este filtro.
                        </div>
                    ) : (
                        filtered.map((payment) => (
                            <div
                                key={payment.id}
                                className="bg-white rounded-2xl p-4 sm:p-5 border border-gray-100 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                            >
                                <div className="flex items-start gap-3">
                                    <div className="w-10 h-10 rounded-xl bg-gray-100 text-gray-600 flex items-center justify-center shrink-0">
                                        <FiCreditCard />
                                    </div>
                                    <div>
                                        <p className="font-bold text-sm text-gray-900">
                                            {(payment as any).concept || 'Mensualidad del Club'}
                                        </p>
                                        <p className="text-xs text-gray-500 mt-0.5">
                                            Vencimiento: {formatSafeDate(payment.dueDate)}
                                            {payment.paidAt && (
                                                <> • Pagado el {formatSafeDate(payment.paidAt)}</>
                                            )}
                                        </p>
                                    </div>
                                </div>

                                <div className="flex items-center justify-between sm:justify-end gap-3 pt-2 sm:pt-0 border-t sm:border-t-0 border-gray-100">
                                    <span className="text-lg font-extrabold text-gray-900">
                                        ${Number(payment.amount).toFixed(2)}
                                    </span>
                                    {getStatusBadge(payment.status as any)}
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>
        </StudentLayout>
    );
};

export default StudentPayments;
