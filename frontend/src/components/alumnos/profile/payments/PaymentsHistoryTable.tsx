import React from 'react';
import { FiDownload } from 'react-icons/fi';
import { PremiumSelect } from '../../../ui/PremiumSelect';

const paymentsData = [
    { id: 'TRX-1045', date: '05/05/2024', concept: 'Mensualidad Mayo', method: 'Tarjeta terminada en 4242', amount: '$45.00', status: 'Pagado' },
    { id: 'TRX-0932', date: '05/04/2024', concept: 'Mensualidad Abril', method: 'Efectivo', amount: '$45.00', status: 'Pagado' },
    { id: 'TRX-0811', date: '12/03/2024', concept: 'Examen de Grado (2º Dan)', method: 'Transferencia bancaria', amount: '$60.00', status: 'Pagado' },
    { id: 'TRX-0789', date: '05/03/2024', concept: 'Mensualidad Marzo', method: 'Tarjeta terminada en 4242', amount: '$45.00', status: 'Pagado' },
    { id: 'TRX-0654', date: '10/02/2024', concept: 'Uniforme (Dobok) Talla 14', method: 'Efectivo', amount: '$85.00', status: 'Pagado' },
    { id: 'TRX-0612', date: '05/02/2024', concept: 'Mensualidad Febrero', method: 'Transferencia bancaria', amount: '$45.00', status: 'Pagado' },
    { id: 'TRX-0501', date: '05/01/2024', concept: 'Mensualidad Enero', method: 'Tarjeta terminada en 4242', amount: '$45.00', status: 'Pagado' },
    { id: 'TRX-0499', date: '05/01/2024', concept: 'Matrícula Anual 2024', method: 'Tarjeta terminada en 4242', amount: '$80.00', status: 'Pagado' },
];

export const PaymentsHistoryTable: React.FC = () => {
    return (
        <div className="theme-card-luxury overflow-hidden flex flex-col min-w-0">
            <span className="pointer-events-none absolute top-0 left-0 h-[2.5px] w-28 bg-gradient-to-r from-[var(--theme-primary)] via-[var(--theme-gold)] to-transparent" aria-hidden="true" />
            <div className="p-5 border-b border-gray-100 flex justify-between items-center">
                <h3 className="font-extrabold text-gray-900 flex items-center gap-2">
                    <span className="w-1 h-4 rounded-full bg-[var(--theme-primary)]" />
                    <span>Historial de Transacciones</span>
                </h3>
                <div className="flex gap-2">
                    <PremiumSelect className="border border-gray-200 rounded-lg px-3 py-1.5 text-xs text-gray-600 outline-none bg-white">
                        <option>Este Año</option>
                        <option>Año Pasado</option>
                        <option>Todos</option>
                    </PremiumSelect>
                </div>
            </div>
            
            <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse min-w-[700px]">
                    <thead>
                        <tr className="border-b border-gray-100 text-[10px] uppercase tracking-wider text-gray-400 font-semibold bg-gray-50/50">
                            <th className="p-4">Fecha</th>
                            <th className="p-4">Concepto</th>
                            <th className="p-4">Método de pago</th>
                            <th className="p-4 text-right">Monto</th>
                            <th className="p-4 text-center">Estado</th>
                            <th className="p-4 text-center">Recibo</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50 text-sm">
                        {paymentsData.map((row) => (
                            <tr key={row.id} className="hover:bg-gray-50/50 transition-colors group">
                                <td className="p-4">
                                    <p className="font-semibold text-gray-800">{row.date}</p>
                                    <p className="text-[10px] text-gray-400">{row.id}</p>
                                </td>
                                <td className="p-4 font-medium text-gray-700">{row.concept}</td>
                                <td className="p-4 text-gray-500 text-xs">{row.method}</td>
                                <td className="p-4 text-right font-bold text-gray-800">{row.amount}</td>
                                <td className="p-4 text-center">
                                    <span className="px-2.5 py-1 rounded-md bg-green-50 text-green-600 border border-green-200 font-semibold text-[11px]">
                                        {row.status}
                                    </span>
                                </td>
                                <td className="p-4 text-center">
                                    <button className="text-gray-400 hover:text-[var(--theme-primary)] p-1.5 rounded-lg hover:bg-red-50 transition-colors" title="Descargar Recibo">
                                        <FiDownload />
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            
            <div className="p-4 border-t border-gray-100 flex items-center justify-between text-sm">
                <span className="text-xs text-gray-500">Mostrando 8 pagos recientes</span>
                <button className="text-sm font-semibold text-[var(--theme-primary)] hover:underline">Ver todos los pagos</button>
            </div>
        </div>
    );
};
