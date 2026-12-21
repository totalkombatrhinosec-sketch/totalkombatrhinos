import React from 'react';
import { FiClock, FiCreditCard, FiAlertCircle } from 'react-icons/fi';
import type { Payment } from '../../../../types/payments.types';
import { format, parseISO } from 'date-fns';
import { es } from 'date-fns/locale';

interface PendingChargesWidgetProps {
    payments: Payment[];
    isLoading: boolean;
    studentId?: string;
    onNewCharge?: () => void;
}

export const PendingChargesWidget: React.FC<PendingChargesWidgetProps> = ({ payments, isLoading, studentId, onNewCharge }) => {
    const hasPending = payments.length > 0;

    return (
        <div className="theme-card-luxury p-6">
            <span className="pointer-events-none absolute top-0 left-0 h-[2.5px] w-24 bg-gradient-to-r from-[var(--theme-primary)] via-[var(--theme-gold)] to-transparent" aria-hidden="true" />
            <div className="flex justify-between items-center mb-6">
                <h3 className="text-sm font-extrabold text-gray-900 flex items-center gap-2">
                    <span className="w-1 h-4 rounded-full bg-[var(--theme-primary)]" />
                    <span>Cargos Pendientes</span>
                </h3>
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                    hasPending
                        ? 'bg-red-50 text-red-500 border-red-100'
                        : 'bg-green-50 text-green-600 border-green-100'
                }`}>
                    {isLoading ? '...' : `${payments.length} pendientes`}
                </span>
            </div>

            {isLoading ? (
                <div className="space-y-3 animate-pulse">
                    {[1, 2].map(i => (
                        <div key={i} className="h-14 bg-gray-100 rounded-xl" />
                    ))}
                </div>
            ) : !hasPending ? (
                <div className="flex flex-col items-center justify-center py-6 text-center">
                    <div className="w-16 h-16 bg-green-50 rounded-full flex items-center justify-center mb-4 border border-green-100">
                        <FiClock className="text-2xl text-green-500" />
                    </div>
                    <h4 className="font-bold text-gray-800 text-sm">¡Todo al día!</h4>
                    <p className="text-xs text-gray-500 mt-2 max-w-[200px]">No hay cargos pendientes ni facturas atrasadas.</p>
                </div>
            ) : (
                <div className="space-y-3">
                    {payments.map(payment => (
                        <div key={payment.id} className={`p-3 rounded-xl border flex items-start justify-between gap-2 ${
                            payment.status === 'OVERDUE'
                                ? 'bg-red-50 border-red-100'
                                : 'bg-amber-50 border-amber-100'
                        }`}>
                            <div className="flex items-start gap-2">
                                <FiAlertCircle className={`mt-0.5 flex-shrink-0 ${payment.status === 'OVERDUE' ? 'text-red-500' : 'text-amber-500'}`} />
                                <div>
                                    <p className="text-xs font-bold text-gray-800">{payment.concept ?? 'Mensualidad'}</p>
                                    <p className="text-[10px] text-gray-500">
                                        Vence: {payment.dueDate ? format(parseISO(payment.dueDate), 'dd MMM yyyy', { locale: es }) : '—'}
                                    </p>
                                </div>
                            </div>
                            <span className="font-black text-sm text-gray-900 whitespace-nowrap">${Number(payment.amount).toFixed(2)}</span>
                        </div>
                    ))}
                </div>
            )}

            <div className="mt-4 pt-4 border-t border-gray-100">
                <button 
                    onClick={onNewCharge}
                    className="w-full bg-white border border-gray-200 hover:border-[var(--theme-primary)]/50 hover:bg-red-50/40 text-gray-700 py-2.5 rounded-xl flex justify-center items-center gap-2 text-sm font-semibold transition-all shadow-sm"
                >
                    <FiCreditCard className="text-[var(--theme-primary)]" />
                    Generar nuevo cobro
                </button>
            </div>
        </div>
    );
};
