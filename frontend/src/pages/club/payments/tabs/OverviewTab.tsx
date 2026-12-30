import React, { useEffect, useState } from 'react';
import { FiTrendingUp, FiTrendingDown, FiDollarSign, FiAlertCircle, FiArrowRight } from 'react-icons/fi';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { paymentsService } from '../../../../services/payments.service';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

interface OverviewTabProps {
    onViewAll?: () => void;
}

export const OverviewTab: React.FC<OverviewTabProps> = ({ onViewAll }) => {
    const [summary, setSummary] = useState<any>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        paymentsService.getSummary()
            .then(setSummary)
            .catch(err => console.error('Error loading payment summary:', err))
            .finally(() => setIsLoading(false));
    }, []);

    const income = summary?.monthlyIncome ?? 0;
    const grossIncome = summary?.monthlyGrossIncome ?? income;
    const passThrough = summary?.monthlyPassThrough ?? 0;
    const expenses = summary?.monthlyExpenses ?? 0;
    const netProfit = summary?.netProfit ?? 0;
    const delinquencyRate = summary?.delinquencyRate ?? 0;
    const overdueCount = summary?.overdueCount ?? 0;
    const series = summary?.monthlySeries || [];
    const alerts = summary?.alerts || [];

    return (
        <div className="space-y-6">
            {/* Top KPIs Row */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="theme-card-luxury p-5 flex flex-col justify-between min-w-0">
                    <span className="pointer-events-none absolute top-0 left-0 h-[2.5px] w-20 bg-gradient-to-r from-[var(--theme-gold)] via-[var(--theme-primary)] to-transparent" aria-hidden="true" />
                    <div>
                        <div className="flex items-center gap-2.5 mb-2.5">
                            <div className="theme-squircle-gold w-9 h-9 rounded-xl text-gray-950 flex items-center justify-center -rotate-3 shrink-0">
                                <FiDollarSign className="text-base" />
                            </div>
                            <p className="text-xs font-bold text-gray-500 leading-tight">Ingresos del mes</p>
                        </div>
                        <div className="text-2xl font-black text-gray-900">
                            {isLoading ? (
                                <div className="h-8 w-24 rounded-lg bg-gray-200 animate-pulse my-0.5" />
                            ) : (
                                `$${Number(income).toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`
                            )}
                        </div>
                    </div>
                    <p className="text-[11px] font-semibold text-emerald-600 mt-2.5 pt-2 border-t border-gray-100 flex items-center gap-1">
                        <FiTrendingUp />{' '}
                        {passThrough > 0
                            ? `Recaudado: $${Number(grossIncome).toFixed(2)} · Terceros: $${Number(passThrough).toFixed(2)}`
                            : 'Ingreso real del club'}
                    </p>
                </div>

                <div className="theme-card-luxury p-5 flex flex-col justify-between min-w-0">
                    <span className="pointer-events-none absolute top-0 left-0 h-[2.5px] w-20 bg-gradient-to-r from-[var(--theme-primary)] via-[var(--theme-gold)] to-transparent" aria-hidden="true" />
                    <div>
                        <div className="flex items-center gap-2.5 mb-2.5">
                            <div className="theme-squircle-red w-9 h-9 rounded-xl text-white flex items-center justify-center -rotate-3 shrink-0">
                                <FiTrendingDown className="text-base" />
                            </div>
                            <p className="text-xs font-bold text-gray-500 leading-tight">Gastos del mes</p>
                        </div>
                        <div className="text-2xl font-black text-gray-900">
                            {isLoading ? (
                                <div className="h-8 w-24 rounded-lg bg-gray-200 animate-pulse my-0.5" />
                            ) : (
                                `$${Number(expenses).toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`
                            )}
                        </div>
                    </div>
                    <p className="text-[11px] font-semibold text-[var(--theme-primary)] mt-2.5 pt-2 border-t border-gray-100 flex items-center gap-1">
                        <FiTrendingDown /> Egresos del mes
                    </p>
                </div>

                <div className="theme-card-luxury p-5 flex flex-col justify-between min-w-0">
                    <span className="pointer-events-none absolute top-0 left-0 h-[2.5px] w-20 bg-gradient-to-r from-[var(--theme-obsidian)] via-[var(--theme-gold)] to-transparent" aria-hidden="true" />
                    <div>
                        <div className="flex items-center gap-2.5 mb-2.5">
                            <div className="theme-squircle-dark w-9 h-9 rounded-xl text-white flex items-center justify-center -rotate-3 shrink-0">
                                <FiTrendingUp className="text-base" />
                            </div>
                            <p className="text-xs font-bold text-gray-500 leading-tight">Ganancia Neta</p>
                        </div>
                        <div className="text-2xl font-black text-[var(--theme-primary)]">
                            {isLoading ? (
                                <div className="h-8 w-24 rounded-lg bg-gray-200 animate-pulse my-0.5" />
                            ) : (
                                `$${Number(netProfit).toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`
                            )}
                        </div>
                    </div>
                    <p className="text-[11px] font-semibold text-[var(--theme-primary)] mt-2.5 pt-2 border-t border-gray-100 flex items-center gap-1">
                        <FiTrendingUp /> Balance mensual
                    </p>
                </div>

                <div className="theme-card-luxury p-5 flex flex-col justify-between min-w-0">
                    <span className="pointer-events-none absolute top-0 left-0 h-[2.5px] w-20 bg-gradient-to-r from-[var(--theme-gold)] via-[var(--theme-obsidian)] to-transparent" aria-hidden="true" />
                    <div>
                        <div className="flex items-center gap-2.5 mb-2.5">
                            <div className="theme-squircle-gold w-9 h-9 rounded-xl text-gray-950 flex items-center justify-center -rotate-3 shrink-0">
                                <FiAlertCircle className="text-base" />
                            </div>
                            <p className="text-xs font-bold text-gray-500 leading-tight">Morosidad</p>
                        </div>
                        <div className="text-2xl font-black text-gray-900">
                            {isLoading ? (
                                <div className="h-8 w-16 rounded-lg bg-gray-200 animate-pulse my-0.5" />
                            ) : (
                                `${delinquencyRate}%`
                            )}
                        </div>
                    </div>
                    <p className="text-[11px] font-semibold text-amber-600 mt-2.5 pt-2 border-t border-gray-100 flex items-center gap-1">
                        <FiAlertCircle /> {overdueCount} cobros atrasados
                    </p>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Left Column (Recharts BarChart) */}
                <div className="lg:col-span-2 space-y-6">
                    <div className="theme-card-luxury p-6 min-h-[380px] flex flex-col">
                        <span className="pointer-events-none absolute top-0 left-0 h-[2.5px] w-28 bg-gradient-to-r from-[var(--theme-primary)] via-[var(--theme-gold)] to-transparent" aria-hidden="true" />
                        <div className="flex justify-between items-center mb-6">
                            <div>
                                <h3 className="text-lg font-extrabold text-gray-900 flex items-center gap-2">
                                    <span className="w-1 h-4 rounded-full bg-[var(--theme-primary)]" />
                                    <span>Flujo de Caja (6 meses)</span>
                                </h3>
                                <p className="text-xs text-gray-500 mt-0.5">Ingresos vs Gastos en los últimos 6 meses.</p>
                            </div>
                        </div>

                        <div className="flex-1 h-64">
                            {isLoading ? (
                                <div className="h-full w-full rounded-2xl bg-gray-50 animate-pulse flex items-center justify-center text-xs text-gray-400">
                                    Cargando flujo de caja...
                                </div>
                            ) : series.length === 0 ? (
                                <div className="h-full w-full rounded-2xl border border-dashed border-gray-200 bg-gray-50/40 flex flex-col items-center justify-center text-center px-6">
                                    <div className="theme-squircle-gold w-11 h-11 rounded-xl text-gray-950 flex items-center justify-center mb-3 -rotate-3">
                                        <FiTrendingUp className="text-lg" />
                                    </div>
                                    <p className="text-sm font-bold text-gray-800">Sin movimientos en los últimos 6 meses</p>
                                    <p className="text-xs text-gray-500 mt-1 max-w-xs">
                                        Registra ingresos o gastos para visualizar la comparativa mensual aquí.
                                    </p>
                                </div>
                            ) : (
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart data={series}>
                                        <XAxis dataKey="month" />
                                        <YAxis />
                                        <Tooltip />
                                        <Legend />
                                        <Bar dataKey="ingresos" name="Ingresos ($)" fill="#d49a2a" radius={[6, 6, 0, 0]} />
                                        <Bar dataKey="gastos" name="Gastos ($)" fill="#e11d2a" radius={[6, 6, 0, 0]} />
                                    </BarChart>
                                </ResponsiveContainer>
                            )}
                        </div>
                    </div>
                </div>

                {/* Right Column (Alerts) */}
                <div className="space-y-6">
                    <div className="theme-card-luxury p-6">
                        <span className="pointer-events-none absolute top-0 left-0 h-[2.5px] w-24 bg-gradient-to-r from-[var(--theme-gold)] via-[var(--theme-primary)] to-transparent" aria-hidden="true" />
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="text-lg font-extrabold text-gray-900 flex items-center gap-2">
                                <span className="w-1 h-4 rounded-full bg-[var(--theme-gold)]" />
                                <span>Alertas Pendientes</span>
                            </h3>
                            {onViewAll && (
                                <button onClick={onViewAll} className="text-sm font-semibold text-[var(--theme-primary)] hover:underline flex items-center gap-1">
                                    Ver todos <FiArrowRight />
                                </button>
                            )}
                        </div>

                        {alerts.length === 0 ? (
                            <p className="text-sm text-gray-400 text-center py-6">Sin pagos atrasados pendientes.</p>
                        ) : (
                            <div className="space-y-4">
                                {alerts.map((a: any) => (
                                    <div key={a.id} className="flex items-center justify-between p-3 rounded-2xl bg-amber-50/40 border border-amber-100">
                                        <div>
                                            <p className="text-sm font-bold text-gray-900">{a.student}</p>
                                            <p className="text-xs text-gray-500">
                                                {a.concept} • {a.dueDate ? format(new Date(a.dueDate), 'dd MMM', { locale: es }) : ''}
                                            </p>
                                        </div>
                                        <span className="font-black text-amber-700 text-sm">${Number(a.amount).toFixed(2)}</span>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};
