import React, { useEffect, useState } from 'react';
import { FiTrendingUp, FiDownload, FiPrinter, FiActivity, FiUsers, FiCheckCircle, FiXCircle } from 'react-icons/fi';
import { attendanceService } from '../../../../services/attendance.service';
import Swal from 'sweetalert2';
import { SkeletonTableRows } from '../../../../components/ui';
import { PremiumSelect } from '../../../../components/ui/PremiumSelect';

export const AttendanceReportsTab: React.FC = () => {
    const [reportType, setReportType] = useState('general');
    const [days, setDays] = useState(14);
    const [stats, setStats] = useState<any>(null);
    const [isLoading, setIsLoading] = useState(true);

    const tabs = [
        { id: 'general', label: 'General' },
        { id: 'alumno', label: 'Por alumno' },
        { id: 'clase', label: 'Por clase' },
        { id: 'grupo', label: 'Por grupo' },
        { id: 'instructor', label: 'Por instructor' }
    ] as const;

    useEffect(() => {
        setIsLoading(true);
        attendanceService.getStats({ days, reportType })
            .then(setStats)
            .catch(err => console.error('Error loading report stats:', err))
            .finally(() => setIsLoading(false));
    }, [days, reportType]);

    const month = stats?.month || { total: 0, present: 0, absent: 0, rate: 0 };
    const series = stats?.dailySeries || [];
    const groupedRows = stats?.groupedRows || [];
    const activeRows = reportType === 'general' ? series : groupedRows;
    const firstColLabel =
        reportType === 'alumno'
            ? 'Alumno'
            : reportType === 'clase'
                ? 'Clase'
                : reportType === 'grupo'
                    ? 'Grupo'
                    : reportType === 'instructor'
                        ? 'Instructor'
                        : 'Día';

    const handleDownloadCsv = () => {
        if (activeRows.length === 0) {
            Swal.fire('Sin datos', 'No hay registros en el periodo seleccionado.', 'info');
            return;
        }
        const header = `${firstColLabel},Presentes,Ausentes,Tasa (%)\n`;
        const body = activeRows
            .map((s: any) => `"${reportType === 'general' ? s.date : s.label}",${s.present},${s.absent},${s.rate}`)
            .join('\n');
        const blob = new Blob([header + body], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', `reporte_asistencia_${reportType}_${days}d.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    };

    return (
        <div className="theme-card-luxury overflow-hidden flex flex-col h-full min-h-[600px] p-6 relative">
            <span className="pointer-events-none absolute top-0 left-0 h-[2.5px] w-32 bg-gradient-to-r from-[var(--theme-primary)] via-[var(--theme-gold)] to-transparent z-20" aria-hidden="true" />
            {/* Header / Subnav */}
            <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center mb-8 gap-4">
                <div className="flex bg-white p-1.5 rounded-xl border border-gray-200/80 shadow-sm overflow-x-auto max-w-full gap-1">
                    {tabs.map(tab => (
                        <button
                            key={tab.id}
                            onClick={() => setReportType(tab.id)}
                            className={`px-4 py-2 text-xs font-bold rounded-lg transition-all whitespace-nowrap ${
                                reportType === tab.id
                                    ? 'bg-gradient-to-r from-[var(--theme-primary)] to-[var(--theme-primary-dark)] text-white shadow-sm'
                                    : 'text-gray-500 hover:text-gray-900 hover:bg-gray-50'
                            }`}
                        >
                            {tab.label}
                        </button>
                    ))}
                </div>

                <div className="flex gap-3">
                    <button
                        onClick={() => window.print()}
                        className="bg-white border border-gray-200 hover:border-[var(--theme-gold)]/70 hover:bg-amber-50/30 text-gray-700 px-4 py-2 rounded-xl flex items-center gap-2 text-sm font-bold transition-all shadow-sm"
                    >
                        <FiPrinter className="text-[var(--theme-primary)]" /> Imprimir
                    </button>
                    <button
                        onClick={handleDownloadCsv}
                        className="bg-gradient-to-r from-[var(--theme-primary)] to-[var(--theme-primary-dark)] hover:brightness-110 text-white px-5 py-2 rounded-xl flex items-center gap-2 text-sm font-bold shadow-md shadow-red-600/20 transition-all"
                    >
                        <FiDownload /> Generar reporte
                    </button>
                </div>
            </div>

            {/* Filters */}
            <div className="flex flex-wrap gap-4 mb-8">
                <div className="flex-1 min-w-[150px]">
                    <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1.5">Periodo</label>
                    <PremiumSelect
                        value={days}
                        onChange={(e) => setDays(Number(e.target.value))}
                        className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-xl text-sm font-semibold text-gray-700 outline-none"
                    >
                        <option value={7}>Últimos 7 días</option>
                        <option value={14}>Últimos 14 días</option>
                    </PremiumSelect>
                </div>
            </div>

            {/* Metrics */}
            {isLoading ? (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-8 animate-pulse">
                    {[1, 2, 3, 4].map((i) => (
                        <div key={i} className="space-y-2">
                            <div className="h-3 w-24 rounded bg-gray-200" />
                            <div className="h-8 w-16 rounded-lg bg-gray-200" />
                            <div className="h-3 w-20 rounded bg-gray-100" />
                        </div>
                    ))}
                </div>
            ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                    <div className="p-4 rounded-2xl border border-gray-100 bg-gray-50/40 relative overflow-hidden">
                        <span className="pointer-events-none absolute top-0 left-0 h-[2px] w-16 bg-gradient-to-r from-[var(--theme-gold)] via-[var(--theme-primary)] to-transparent" aria-hidden="true" />
                        <div className="flex items-center gap-2.5 mb-2">
                            <div className="theme-squircle-gold w-8 h-8 rounded-lg text-gray-950 flex items-center justify-center -rotate-3 shrink-0">
                                <FiActivity className="text-sm" />
                            </div>
                            <p className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">Asistencia promedio</p>
                        </div>
                        <p className="text-2xl font-black text-gray-900">{month.rate}%</p>
                        <p className="text-[11px] font-semibold text-gray-500 mt-0.5">Mes actual</p>
                    </div>
                    <div className="p-4 rounded-2xl border border-gray-100 bg-gray-50/40 relative overflow-hidden">
                        <span className="pointer-events-none absolute top-0 left-0 h-[2px] w-16 bg-gradient-to-r from-[var(--theme-obsidian)] via-[var(--theme-gold)] to-transparent" aria-hidden="true" />
                        <div className="flex items-center gap-2.5 mb-2">
                            <div className="theme-squircle-dark w-8 h-8 rounded-lg text-white flex items-center justify-center -rotate-3 shrink-0">
                                <FiUsers className="text-sm" />
                            </div>
                            <p className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">Total registros</p>
                        </div>
                        <p className="text-2xl font-black text-gray-900">{month.total}</p>
                        <p className="text-[11px] font-semibold text-gray-500 mt-0.5">Mes actual</p>
                    </div>
                    <div className="p-4 rounded-2xl border border-gray-100 bg-gray-50/40 relative overflow-hidden">
                        <span className="pointer-events-none absolute top-0 left-0 h-[2px] w-16 bg-gradient-to-r from-[var(--theme-gold)] via-[var(--theme-obsidian)] to-transparent" aria-hidden="true" />
                        <div className="flex items-center gap-2.5 mb-2">
                            <div className="theme-squircle-gold w-8 h-8 rounded-lg text-gray-950 flex items-center justify-center -rotate-3 shrink-0">
                                <FiCheckCircle className="text-sm" />
                            </div>
                            <p className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">Total asistencias</p>
                        </div>
                        <p className="text-2xl font-black text-gray-900">{month.present}</p>
                        <p className="text-[11px] font-semibold text-emerald-600 mt-0.5">Presentes</p>
                    </div>
                    <div className="p-4 rounded-2xl border border-gray-100 bg-gray-50/40 relative overflow-hidden">
                        <span className="pointer-events-none absolute top-0 left-0 h-[2px] w-16 bg-gradient-to-r from-[var(--theme-primary)] via-[var(--theme-gold)] to-transparent" aria-hidden="true" />
                        <div className="flex items-center gap-2.5 mb-2">
                            <div className="theme-squircle-red w-8 h-8 rounded-lg text-white flex items-center justify-center -rotate-3 shrink-0">
                                <FiXCircle className="text-sm" />
                            </div>
                            <p className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">Total ausencias</p>
                        </div>
                        <p className="text-2xl font-black text-gray-900">{month.absent}</p>
                        <p className="text-[11px] font-semibold text-[var(--theme-primary)] mt-0.5">Ausentes</p>
                    </div>
                </div>
            )}

            {/* Daily Table */}
            <div className="border border-gray-100 rounded-2xl p-6 flex-1">
                <h3 className="text-sm font-extrabold text-gray-900 mb-4 flex items-center gap-2">
                    <span className="w-1 h-4 rounded-full bg-[var(--theme-primary)]" />
                    <FiTrendingUp className="text-[var(--theme-primary)]" /> Evolución del periodo
                </h3>
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                        <thead>
                            <tr className="border-b border-gray-100 text-xs text-gray-400 uppercase">
                                <th className="py-2">{firstColLabel}</th>
                                <th className="py-2 text-center">Presentes</th>
                                <th className="py-2 text-center">Ausentes</th>
                                <th className="py-2 text-right">Tasa</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50">
                            {isLoading ? (
                                <SkeletonTableRows rows={5} columns={4} />
                            ) : activeRows.length === 0 ? (
                                <tr>
                                    <td colSpan={4} className="py-8 text-center text-gray-400 text-sm">
                                        Sin registros para este reporte en el periodo seleccionado.
                                    </td>
                                </tr>
                            ) : (
                                activeRows.map((s: any, idx: number) => (
                                    <tr key={idx}>
                                        <td className="py-2.5 font-medium text-gray-700">{s.label}</td>
                                        <td className="py-2.5 text-center text-green-600 font-bold">{s.present}</td>
                                    <td className="py-2.5 text-center text-red-500 font-bold">{s.absent}</td>
                                    <td className="py-2.5 text-right font-bold text-gray-900">{s.rate}%</td>
                                </tr>
                            ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};
