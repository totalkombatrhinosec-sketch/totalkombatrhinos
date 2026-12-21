import React, { useState, useEffect } from 'react';
import { TopNavLayout } from '../../../components/layout/TopNavLayout';
import { FinancialReportTab } from './tabs/FinancialReportTab';
import { RetentionReportTab } from './tabs/RetentionReportTab';
import { AcademicReportTab } from './tabs/AcademicReportTab';
import { FiDownload } from 'react-icons/fi';
import { analyticsService } from '../../../services/analytics.service';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { useUrlTab } from '../../../hooks/useUrlTab';

const ReportsDashboard: React.FC = () => {
    const [activeTab, setActiveTab] = useUrlTab<'finanzas' | 'retencion' | 'academico'>('finanzas', ['finanzas', 'retencion', 'academico']);
    const [reports, setReports] = useState<any>(null);
    const [isLoading, setIsLoading] = useState(true);

    const tabs = [
        { id: 'finanzas', label: 'Reporte Financiero' },
        { id: 'retencion', label: 'Retención y Asistencia' },
        { id: 'academico', label: 'Estadísticas Académicas' }
    ] as const;

    useEffect(() => {
        analyticsService.getReports()
            .then(setReports)
            .catch(err => console.error('Error loading reports:', err))
            .finally(() => setIsLoading(false));
    }, []);

    const handleExportPdf = () => {
        const doc = new jsPDF();
        doc.setFontSize(18);
        doc.text('Reporte Integral del Club - Taekwondo SaaS', 14, 20);
        doc.setFontSize(11);
        doc.text(`Fecha: ${new Date().toLocaleDateString()}`, 14, 28);

        const fin = reports?.financial || {};
        const ret = reports?.retention || {};
        const acad = reports?.academic || {};

        autoTable(doc, {
            startY: 36,
            head: [['Módulo', 'Indicador', 'Valor']],
            body: [
                ['Finanzas', 'Ingresos del mes', `$${Number(fin.monthlyIncome || 0).toFixed(2)}`],
                ['Finanzas', 'Gastos del mes', `$${Number(fin.monthlyExpenses || 0).toFixed(2)}`],
                ['Finanzas', 'Ganancia neta', `$${Number(fin.netProfit || 0).toFixed(2)}`],
                ['Finanzas', 'Morosidad', `${fin.delinquencyRate || 0}%`],
                ['Retención', 'Alumnos activos', `${ret.activeCount || 0}`],
                ['Retención', 'Tasa de abandono', `${ret.churnRate || 0}%`],
                ['Retención', 'Asistencia promedio', `${ret.attendanceRate || 0}%`],
                ['Académico', 'Tasa de aprobación', `${acad.passRate || 0}%`],
                ['Académico', 'Total exámenes', `${acad.totalExams || 0}`],
            ],
        });

        doc.save('reporte_club_taekwondo.pdf');
    };

    return (
        <TopNavLayout>
            <div className="flex flex-col min-h-[calc(100vh-120px)] bg-transparent">
                {/* Main Header */}
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
                    <div>
                        <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight flex items-center gap-3">
                            <span className="w-1.5 h-7 rounded-full bg-gradient-to-b from-[var(--theme-primary)] to-[var(--theme-gold)]" />
                            <span>Reportes</span>
                        </h1>
                        <p className="text-sm text-gray-500 mt-1">Análisis integral y salud de tu academia.</p>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                        <button
                            onClick={handleExportPdf}
                            className="bg-gradient-to-r from-[var(--theme-primary)] to-[var(--theme-primary-dark)] hover:brightness-110 text-white px-5 py-2.5 rounded-xl flex items-center gap-2 shadow-md shadow-red-600/20 transition-all font-bold text-sm"
                        >
                            <FiDownload className="text-lg" />
                            <span>Exportar PDF</span>
                        </button>
                    </div>
                </div>

                {/* Sub Navigation */}
                <div className="flex items-center gap-1 mb-6 border-b border-gray-200 overflow-x-auto hide-scrollbar">
                    {tabs.map(tab => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id as any)}
                            className={`px-4 py-2 text-sm transition-colors whitespace-nowrap ${
                                activeTab === tab.id
                                    ? 'font-bold text-[var(--theme-primary)] border-b-2 border-[var(--theme-primary)]'
                                    : 'font-medium text-gray-500 hover:text-gray-800'
                            }`}
                        >
                            {tab.label}
                        </button>
                    ))}
                </div>

                {/* Content Area */}
                <div className="flex-1 pb-10">
                    {isLoading ? (
                        <div className="space-y-6 animate-pulse">
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                                {[1, 2, 3].map((i) => (
                                    <div key={i} className="bg-white rounded-3xl border border-gray-100 p-6 h-32 space-y-3">
                                        <div className="h-3.5 w-28 rounded bg-gray-200" />
                                        <div className="h-8 w-20 rounded-lg bg-gray-200" />
                                        <div className="h-3 w-24 rounded bg-gray-100" />
                                    </div>
                                ))}
                            </div>
                            <div className="bg-white rounded-3xl border border-gray-100 p-6 h-72" />
                        </div>
                    ) : (
                        <>
                            {activeTab === 'finanzas' && <FinancialReportTab data={reports?.financial} />}
                            {activeTab === 'retencion' && <RetentionReportTab data={reports?.retention} />}
                            {activeTab === 'academico' && <AcademicReportTab data={reports?.academic} />}
                        </>
                    )}
                </div>
            </div>
        </TopNavLayout>
    );
};

export default ReportsDashboard;
