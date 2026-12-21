import React from 'react';
import { StudentMembership } from '../../../../services/memberships.service';
import { format, parseISO } from 'date-fns';
import { es } from 'date-fns/locale';

interface MembershipHistoryTableProps {
    memberships: StudentMembership[];
    isLoading: boolean;
}

export const MembershipHistoryTable: React.FC<MembershipHistoryTableProps> = ({ memberships, isLoading }) => {
    return (
        <div className="theme-card-luxury overflow-hidden flex flex-col min-w-0">
            <span className="pointer-events-none absolute top-0 left-0 h-[2.5px] w-28 bg-gradient-to-r from-[var(--theme-gold)] via-[var(--theme-primary)] to-transparent" aria-hidden="true" />
            <div className="p-5 border-b border-gray-100 flex justify-between items-center">
                <h3 className="font-extrabold text-gray-900 flex items-center gap-2">
                    <span className="w-1 h-4 rounded-full bg-[var(--theme-gold)]" />
                    <span>Historial de Afiliaciones</span>
                </h3>
            </div>
            
            <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse min-w-[500px]">
                    <thead>
                        <tr className="border-b border-gray-100 text-[10px] uppercase tracking-wider text-gray-400 font-semibold bg-gray-50/50">
                            <th className="p-4">Período</th>
                            <th className="p-4">Plan</th>
                            <th className="p-4">Tarifa</th>
                            <th className="p-4 text-center">Estado</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50 text-sm">
                        {isLoading ? (
                            Array.from({ length: 3 }).map((_, idx) => (
                                <tr key={idx} className="animate-pulse">
                                    <td className="p-4"><div className="h-4 w-24 rounded bg-gray-200" /></td>
                                    <td className="p-4"><div className="h-4 w-28 rounded bg-gray-200/80" /></td>
                                    <td className="p-4"><div className="h-4 w-16 rounded bg-gray-100" /></td>
                                    <td className="p-4"><div className="h-5 w-16 rounded-full bg-gray-200/70 mx-auto" /></td>
                                </tr>
                            ))
                        ) : !memberships || memberships.length === 0 ? (
                            <tr><td colSpan={4} className="p-8 text-center text-gray-400">No hay historial de planes.</td></tr>
                        ) : (
                            memberships.map((row) => (
                                <tr key={row.id} className="hover:bg-gray-50/50 transition-colors">
                                    <td className="p-4">
                                        <p className="font-semibold text-gray-800">
                                            {format(parseISO(row.startDate), 'dd MMM yyyy', { locale: es })}
                                        </p>
                                        <p className="text-[10px] text-gray-400">
                                            al {row.endDate ? format(parseISO(row.endDate), 'dd MMM yyyy', { locale: es }) : 'Presente'}
                                        </p>
                                    </td>
                                    <td className="p-4 font-medium text-gray-700">{row.plan ? row.plan.name : 'Plan Eliminado'}</td>
                                    <td className="p-4 text-gray-600 font-semibold">
                                        {row.plan ? `$${Number(row.plan.price).toFixed(2)}/${row.plan.billingCycle.toLowerCase()}` : '—'}
                                    </td>
                                    <td className="p-4 text-center">
                                        <span className={`px-2.5 py-1 rounded-md border font-semibold text-[11px] ${
                                            row.status === 'ACTIVO' ? 'bg-green-50 text-green-600 border-green-200' 
                                            : row.status === 'PAUSADO' ? 'bg-amber-50 text-amber-600 border-amber-200' 
                                            : 'bg-gray-50 text-gray-500 border-gray-200'
                                        }`}>
                                            {row.status}
                                        </span>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};
