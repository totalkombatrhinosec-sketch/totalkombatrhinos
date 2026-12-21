import React from 'react';
import { FiCheckCircle, FiAlertCircle, FiDollarSign, FiCalendar } from 'react-icons/fi';
import type { Payment } from '../../../../types/payments.types';
import { format, parseISO } from 'date-fns';
import { es } from 'date-fns/locale';
import { SkeletonMetricCard } from '../../../ui';

interface PaymentsMetricsRowProps {
    payments: Payment[];
    isLoading: boolean;
}

export const PaymentsMetricsRow: React.FC<PaymentsMetricsRowProps> = ({ payments, isLoading }) => {
    const pendingDebt = payments
        .filter(p => p.status === 'PENDING' || p.status === 'OVERDUE')
        .reduce((sum, p) => sum + Number(p.amount), 0);

    const totalPaid = payments
        .filter(p => p.status === 'PAID')
        .reduce((sum, p) => sum + Number(p.amount), 0);

    const nextPayment = payments
        .filter(p => p.status === 'PENDING' && p.dueDate)
        .sort((a, b) => new Date(a.dueDate!).getTime() - new Date(b.dueDate!).getTime())[0];

    const isAlDia = pendingDebt === 0;

    if (isLoading) {
        return (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-6 mt-5">
                {[1, 2, 3, 4].map(i => <SkeletonMetricCard key={i} />)}
            </div>
        );
    }

    return (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-6 mt-5">

            <div className="theme-card-luxury p-4 flex flex-col justify-between min-w-0">
                <span className="pointer-events-none absolute top-0 left-0 h-[2.5px] w-20 bg-gradient-to-r from-[var(--theme-gold)] via-[var(--theme-primary)] to-transparent" aria-hidden="true" />
                <div>
                    <div className="flex items-center gap-2.5 mb-2.5">
                        <div className={`${isAlDia ? 'theme-squircle-gold text-gray-950' : 'theme-squircle-red text-white'} w-9 h-9 rounded-xl flex items-center justify-center -rotate-3 shrink-0`}>
                            {isAlDia ? <FiCheckCircle className="text-base" /> : <FiAlertCircle className="text-base" />}
                        </div>
                        <h3 className="text-xs font-bold text-gray-500 leading-tight">Estado de cuenta</h3>
                    </div>
                    <p className={`text-xl font-black leading-snug ${isAlDia ? 'text-emerald-700' : 'text-[var(--theme-primary)]'}`}>
                        {isAlDia ? 'Al día' : 'Con deuda'}
                    </p>
                </div>
                <p className="text-[11px] text-gray-500 mt-2.5 pt-2 border-t border-gray-100 leading-snug">
                    {isAlDia ? 'Sin pagos atrasados' : `${payments.filter(p => p.status === 'OVERDUE').length} vencidos`}
                </p>
            </div>

            <div className="theme-card-luxury p-4 flex flex-col justify-between min-w-0">
                <span className="pointer-events-none absolute top-0 left-0 h-[2.5px] w-20 bg-gradient-to-r from-[var(--theme-primary)] via-[var(--theme-gold)] to-transparent" aria-hidden="true" />
                <div>
                    <div className="flex items-center gap-2.5 mb-2.5">
                        <div className="theme-squircle-red w-9 h-9 rounded-xl text-white flex items-center justify-center -rotate-3 shrink-0">
                            <FiAlertCircle className="text-base" />
                        </div>
                        <h3 className="text-xs font-bold text-gray-500 leading-tight">Deuda pendiente</h3>
                    </div>
                    <p className="text-xl font-black text-gray-900 leading-snug">${pendingDebt.toFixed(2)}</p>
                </div>
                <p className="text-[11px] text-gray-500 mt-2.5 pt-2 border-t border-gray-100 leading-snug">Total a cobrar</p>
            </div>

            <div className="theme-card-luxury p-4 flex flex-col justify-between min-w-0">
                <span className="pointer-events-none absolute top-0 left-0 h-[2.5px] w-20 bg-gradient-to-r from-[var(--theme-obsidian)] via-[var(--theme-gold)] to-transparent" aria-hidden="true" />
                <div>
                    <div className="flex items-center gap-2.5 mb-2.5">
                        <div className="theme-squircle-dark w-9 h-9 rounded-xl text-white flex items-center justify-center -rotate-3 shrink-0">
                            <FiDollarSign className="text-base" />
                        </div>
                        <h3 className="text-xs font-bold text-gray-500 leading-tight">Total pagado</h3>
                    </div>
                    <p className="text-xl font-black text-gray-900 leading-snug">${totalPaid.toFixed(2)}</p>
                </div>
                <p className="text-[11px] text-gray-500 mt-2.5 pt-2 border-t border-gray-100 leading-snug">Histórico total</p>
            </div>

            <div className="theme-card-luxury p-4 flex flex-col justify-between min-w-0">
                <span className="pointer-events-none absolute top-0 left-0 h-[2.5px] w-20 bg-gradient-to-r from-[var(--theme-gold)] via-[var(--theme-obsidian)] to-transparent" aria-hidden="true" />
                <div>
                    <div className="flex items-center gap-2.5 mb-2.5">
                        <div className="theme-squircle-gold w-9 h-9 rounded-xl text-gray-950 flex items-center justify-center -rotate-3 shrink-0">
                            <FiCalendar className="text-base" />
                        </div>
                        <h3 className="text-xs font-bold text-gray-500 leading-tight">Próximo vencimiento</h3>
                    </div>
                    <p className="text-lg font-black text-gray-900 leading-snug truncate capitalize">
                        {nextPayment?.dueDate
                            ? format(parseISO(nextPayment.dueDate), 'dd MMM yyyy', { locale: es })
                            : 'Sin pendientes'}
                    </p>
                </div>
                <p className="text-[11px] text-gray-500 mt-2.5 pt-2 border-t border-gray-100 leading-snug truncate">
                    {nextPayment?.concept ?? '—'}
                </p>
            </div>

        </div>
    );
};
