import React, { useState, useEffect } from 'react';
import { TopNavLayout } from '../../../components/layout/TopNavLayout';
import { OverviewTab } from './tabs/OverviewTab';
import { IncomesTab } from './tabs/IncomesTab';
import { ExpensesTab } from './tabs/ExpensesTab';
import { SettingsTab } from './tabs/SettingsTab';
import { FiDownload, FiPlus, FiX } from 'react-icons/fi';
import { paymentsService } from '../../../services/payments.service';
import { studentsService } from '../../../services/students.service';
import { format } from 'date-fns';
import { useUrlTab } from '../../../hooks/useUrlTab';
import Swal from 'sweetalert2';
import { PremiumSelect } from '../../../components/ui/PremiumSelect';

const PaymentsDashboard: React.FC = () => {
    const [activeTab, setActiveTab] = useUrlTab<'resumen' | 'ingresos' | 'gastos' | 'configuracion'>('resumen', ['resumen', 'ingresos', 'gastos', 'configuracion']);
    const [isChargeOpen, setIsChargeOpen] = useState(false);
    const [students, setStudents] = useState<any[]>([]);
    const [studentId, setStudentId] = useState('');
    const [concept, setConcept] = useState('Mensualidad');
    const [amount, setAmount] = useState('');
    const [dueDate, setDueDate] = useState(format(new Date(), 'yyyy-MM-dd'));
    const [refreshKey, setRefreshKey] = useState(0);

    const tabs = [
        { id: 'resumen', label: 'Resumen' },
        { id: 'ingresos', label: 'Ingresos' },
        { id: 'gastos', label: 'Gastos' },
        { id: 'configuracion', label: 'Configuración' }
    ] as const;

    useEffect(() => {
        if (isChargeOpen) {
            studentsService.getAll({ page: 1, limit: 100 })
                .then(r => setStudents(r.data || []))
                .catch(() => {});
        }
    }, [isChargeOpen]);

    const handleExport = async () => {
        try {
            const res = await paymentsService.getAll({ page: 1, limit: 200 });
            const rows = res.data || [];
            if (rows.length === 0) {
                Swal.fire('Sin datos', 'No hay pagos registrados para exportar.', 'info');
                return;
            }
            const header = 'Alumno,Concepto,Monto,Estado,Vencimiento\n';
            const body = rows.map((p: any) => {
                const name = p.student?.user ? `${p.student.user.firstName} ${p.student.user.lastName}` : 'Alumno';
                return `"${name}","${p.concept || ''}",${p.amount},${p.status},${String(p.dueDate).split('T')[0]}`;
            }).join('\n');
            const blob = new Blob([header + body], { type: 'text/csv;charset=utf-8;' });
            const url = URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', 'reporte_finanzas.csv');
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            URL.revokeObjectURL(url);
        } catch {
            Swal.fire('Error', 'No se pudo exportar el reporte', 'error');
        }
    };

    const handleCreateCharge = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!studentId || !amount) return;
        try {
            await paymentsService.create({
                studentId,
                concept,
                amount: Number(amount),
                dueDate,
            });
            Swal.fire({ icon: 'success', title: 'Cobro registrado', timer: 1300, showConfirmButton: false });
            setIsChargeOpen(false);
            setAmount('');
            setRefreshKey(k => k + 1);
        } catch {
            Swal.fire('Error', 'No se pudo registrar el cobro', 'error');
        }
    };

    return (
        <TopNavLayout>
            <div className="flex flex-col min-h-[calc(100vh-120px)] bg-transparent">
                {/* Main Header */}
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
                    <div>
                        <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight flex items-center gap-3">
                            <span className="w-1.5 h-7 rounded-full bg-gradient-to-b from-[var(--theme-primary)] to-[var(--theme-gold)]" />
                            <span>Finanzas</span>
                        </h1>
                        <p className="text-sm text-gray-500 mt-1">Centro de control de ingresos, gastos y rentabilidad.</p>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                        <button
                            onClick={handleExport}
                            className="bg-white border border-gray-200 hover:border-[var(--theme-gold)]/70 hover:bg-amber-50/30 text-gray-700 px-4 py-2.5 rounded-xl flex items-center gap-2 text-sm font-bold transition-all shadow-sm"
                        >
                            <FiDownload className="text-lg text-[var(--theme-primary)]" />
                            <span>Exportar Reporte</span>
                        </button>

                        <button
                            onClick={() => setIsChargeOpen(true)}
                            className="bg-gradient-to-r from-[var(--theme-primary)] to-[var(--theme-primary-dark)] hover:brightness-110 text-white px-5 py-2.5 rounded-xl flex items-center gap-2 shadow-md shadow-red-600/20 transition-all font-bold text-sm"
                        >
                            <FiPlus className="text-lg" />
                            <span>Registrar Transacción</span>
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
                    {activeTab === 'resumen' && <OverviewTab key={refreshKey} onViewAll={() => setActiveTab('ingresos')} />}
                    {activeTab === 'ingresos' && <IncomesTab key={refreshKey} onNewCharge={() => setIsChargeOpen(true)} />}
                    {activeTab === 'gastos' && <ExpensesTab key={refreshKey} />}
                    {activeTab === 'configuracion' && <SettingsTab />}
                </div>
            </div>

            {isChargeOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/50 backdrop-blur-sm">
                    <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl overflow-hidden border border-gray-100">
                        <div className="h-1 w-full bg-gradient-to-r from-[var(--theme-primary)] via-[var(--theme-gold)] to-[var(--theme-obsidian)]" />
                        <div className="flex justify-between items-center p-5 border-b border-gray-100 bg-gray-50/50">
                            <h3 className="text-lg font-extrabold text-gray-900">Registrar Cobro a Alumno</h3>
                            <button onClick={() => setIsChargeOpen(false)} className="text-gray-400 hover:text-gray-600 p-1 rounded-full">
                                <FiX className="text-xl" />
                            </button>
                        </div>
                        <form onSubmit={handleCreateCharge} className="p-5 space-y-4">
                            <div>
                                <label className="block text-xs font-bold text-gray-600 mb-1">Alumno</label>
                                <PremiumSelect required value={studentId} onChange={(e) => setStudentId(e.target.value)} className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm">
                                    <option value="">Seleccionar alumno...</option>
                                    {students.map(s => (
                                        <option key={s.id} value={s.id}>
                                            {s.user ? `${s.user.firstName} ${s.user.lastName}` : s.firstName}
                                        </option>
                                    ))}
                                </PremiumSelect>
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-gray-600 mb-1">Concepto</label>
                                <input type="text" required value={concept} onChange={(e) => setConcept(e.target.value)} className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm" />
                            </div>
                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-xs font-bold text-gray-600 mb-1">Monto ($)</label>
                                    <input type="number" step="0.01" min="0" required value={amount} onChange={(e) => setAmount(e.target.value)} className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm" />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-gray-600 mb-1">Vencimiento</label>
                                    <input type="date" required value={dueDate} onChange={(e) => setDueDate(e.target.value)} className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm" />
                                </div>
                            </div>
                            <div className="flex justify-end gap-2 pt-2">
                                <button type="button" onClick={() => setIsChargeOpen(false)} className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-xl">Cancelar</button>
                                <button type="submit" className="px-5 py-2 text-sm font-semibold text-white bg-gradient-to-r from-[var(--theme-primary)] to-[var(--theme-primary-dark)] hover:brightness-110 rounded-xl shadow-md shadow-red-600/20">Guardar</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </TopNavLayout>
    );
};

export default PaymentsDashboard;
