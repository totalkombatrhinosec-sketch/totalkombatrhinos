import React from 'react';
import { FiCheck, FiMinus } from 'react-icons/fi';

const months = [
    { name: 'Ene', status: 'paid' },
    { name: 'Feb', status: 'paid' },
    { name: 'Mar', status: 'paid' },
    { name: 'Abr', status: 'paid' },
    { name: 'May', status: 'paid' },
    { name: 'Jun', status: 'pending' },
    { name: 'Jul', status: 'pending' },
    { name: 'Ago', status: 'pending' },
    { name: 'Sep', status: 'pending' },
    { name: 'Oct', status: 'pending' },
    { name: 'Nov', status: 'pending' },
    { name: 'Dic', status: 'pending' },
];

import type { Payment } from '../../../../types/payments.types';

interface YearlyPaymentsSummaryProps {
    payments?: Payment[];
}

export const YearlyPaymentsSummary: React.FC<YearlyPaymentsSummaryProps> = ({ payments }) => {
    return (
        <div className="theme-card-luxury p-6">
            <span className="pointer-events-none absolute top-0 left-0 h-[2.5px] w-24 bg-gradient-to-r from-[var(--theme-gold)] via-[var(--theme-primary)] to-transparent" aria-hidden="true" />
            <h3 className="text-sm font-extrabold text-gray-900 mb-6 flex items-center gap-2">
                <span className="w-1 h-4 rounded-full bg-[var(--theme-gold)]" />
                <span>Mensualidades 2024</span>
            </h3>
            
            <div className="grid grid-cols-4 gap-y-4 gap-x-2">
                {months.map((m, i) => (
                    <div key={i} className="flex flex-col items-center gap-1.5">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm transition-all
                            ${m.status === 'paid' ? 'bg-green-100 text-green-600 border border-green-200 shadow-sm' : 
                              m.status === 'late' ? 'bg-red-100 text-red-600 border border-red-200 shadow-sm' : 
                              'bg-gray-50 text-gray-300 border border-gray-100'}`}
                        >
                            {m.status === 'paid' ? <FiCheck /> : <FiMinus />}
                        </div>
                        <span className="text-[10px] font-medium text-gray-500 uppercase">{m.name}</span>
                    </div>
                ))}
            </div>
            
            <div className="mt-6 pt-4 border-t border-gray-100 flex justify-between items-center text-xs">
                <div className="flex items-center gap-1.5">
                    <div className="w-2 h-2 rounded-full bg-green-500"></div>
                    <span className="text-gray-600">Pagado (5)</span>
                </div>
                <div className="flex items-center gap-1.5">
                    <div className="w-2 h-2 rounded-full bg-red-500"></div>
                    <span className="text-gray-600">Atrasado (0)</span>
                </div>
                <div className="flex items-center gap-1.5">
                    <div className="w-2 h-2 rounded-full bg-gray-200"></div>
                    <span className="text-gray-600">Pendiente (7)</span>
                </div>
            </div>
        </div>
    );
};
