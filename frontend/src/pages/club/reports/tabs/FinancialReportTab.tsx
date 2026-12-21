import React from 'react';
import { FiTrendingUp, FiTrendingDown, FiDollarSign, FiAlertCircle } from 'react-icons/fi';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend } from 'recharts';

interface Props {
    data?: any;
}

export const FinancialReportTab: React.FC<Props> = ({ data }) => {
    const income = Number(data?.monthlyIncome || 0);
    const expenses = Number(data?.monthlyExpenses || 0);
    const netProfit = Number(data?.netProfit || 0);
    const delinquency = Number(data?.delinquencyRate || 0);
    const totalPending = Number(data?.totalPending || 0);
    const series = data?.monthlySeries || [];
    const margin = income > 0 ? Math.round((netProfit / income) * 100) : 0;

    return (
        <div className="space-y-6">
            {/* KPI Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="theme-card-luxury p-5 flex flex-col justify-center">
                    <span className="pointer-events-none absolute top-0 left-0 h-[2.5px] w-20 bg-gradient-to-r from-[var(--theme-gold)] via-[var(--theme-primary)] to-transparent" aria-hidden="true" />
                    <div className="flex items-center gap-2.5 mb-2">
                        <div className="theme-squircle-gold w-9 h-9 rounded-xl text-gray-950 flex items-center justify-center -rotate-3 shrink-0">
                            <FiTrendingUp />
                        </div>
                        <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">Ingreso Total (Mes)</p>
                    </div>
                    <p className="text-2xl font-black text-gray-900">${income.toFixed(2)}</p>
                    <p className="text-xs font-bold text-emerald-600 mt-1">Cobrado este mes</p>
                </div>

                <div className="theme-card-luxury p-5 flex flex-col justify-center">
                    <span className="pointer-events-none absolute top-0 left-0 h-[2.5px] w-20 bg-gradient-to-r from-[var(--theme-primary)] via-[var(--theme-gold)] to-transparent" aria-hidden="true" />
                    <div className="flex items-center gap-2.5 mb-2">
                        <div className="theme-squircle-red w-9 h-9 rounded-xl text-white flex items-center justify-center -rotate-3 shrink-0">
                            <FiTrendingDown />
                        </div>
                        <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">Egresos (Mes)</p>
                    </div>
                    <p className="text-2xl font-black text-gray-900">${expenses.toFixed(2)}</p>
                    <p className="text-xs font-bold text-[var(--theme-primary)] mt-1">Gastos registrados</p>
                </div>

                <div className="theme-card-luxury relative overflow-hidden p-5 flex flex-col justify-center">
                    <span className="pointer-events-none absolute top-0 left-0 h-[2.5px] w-20 bg-gradient-to-r from-[var(--theme-primary)] via-[var(--theme-gold)] to-transparent" aria-hidden="true" />
                    <div className="flex items-center gap-2.5 mb-2">
                        <div className="theme-squircle-dark w-9 h-9 rounded-xl text-[var(--theme-gold)] flex items-center justify-center -rotate-3 shrink-0">
                            <FiDollarSign />
                        </div>
                        <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">Ganancia Neta</p>
                    </div>
                    <p className="text-2xl font-black text-gray-900">${netProfit.toFixed(2)}</p>
                    <p className="text-xs font-bold text-amber-600 mt-1">Margen del {margin}%</p>
                </div>

                <div className="theme-card-luxury p-5 flex flex-col justify-center">
                    <span className="pointer-events-none absolute top-0 left-0 h-[2.5px] w-20 bg-gradient-to-r from-[var(--theme-gold)] via-[var(--theme-obsidian)] to-transparent" aria-hidden="true" />
                    <div className="flex items-center gap-2.5 mb-2">
                        <div className="theme-squircle-gold w-9 h-9 rounded-xl text-gray-950 flex items-center justify-center -rotate-3 shrink-0">
                            <FiAlertCircle />
                        </div>
                        <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">Tasa de Morosidad</p>
                    </div>
                    <p className="text-2xl font-black text-gray-900">{delinquency}%</p>
                    <p className="text-xs font-bold text-amber-600 mt-1">${totalPending.toFixed(2)} pendientes</p>
                </div>
            </div>

            {/* Chart */}
            <div className="theme-card-luxury p-6">
                <span className="pointer-events-none absolute top-0 left-0 h-[2.5px] w-28 bg-gradient-to-r from-[var(--theme-primary)] via-[var(--theme-gold)] to-transparent" aria-hidden="true" />
                <h3 className="text-lg font-extrabold text-gray-900 mb-6 flex items-center gap-2">
                    <span className="w-1 h-4 rounded-full bg-[var(--theme-primary)]" />
                    <span>Ingresos vs Egresos (6 Meses)</span>
                </h3>
                <div className="h-72">
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={series}>
                            <XAxis dataKey="month" />
                            <YAxis />
                            <Tooltip />
                            <Legend />
                            <Bar dataKey="ingresos" name="Ingresos ($)" fill="#22c55e" radius={[6, 6, 0, 0]} />
                            <Bar dataKey="gastos" name="Gastos ($)" fill="#ef4444" radius={[6, 6, 0, 0]} />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </div>
        </div>
    );
};
