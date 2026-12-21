import React, { useState, useEffect } from 'react';
import { TopNavLayout } from '../../../components/layout/TopNavLayout';
import { TaekwondoBeltsTab } from './tabs/TaekwondoBeltsTab';
import { ExamsTab } from './tabs/ExamsTab';
import { EvaluationsTab } from './tabs/EvaluationsTab';
import { TaekwondoPromotionsTab } from './tabs/TaekwondoPromotionsTab';
import { TaekwondoCertificatesTab } from './tabs/TaekwondoCertificatesTab';
import { MembershipsTab } from './tabs/MembershipsTab';
import { InstructorsTab } from './tabs/InstructorsTab';
import { FiSettings, FiPlus, FiX } from 'react-icons/fi';
import { studentsService } from '../../../services/students.service';
import { beltsService, type Belt } from '../../../services/belts.service';
import { taekwondoService } from '../../../services/taekwondo.service';
import { format } from 'date-fns';
import { useUrlTab } from '../../../hooks/useUrlTab';
import Swal from 'sweetalert2';
import { PremiumSelect } from '../../../components/ui/PremiumSelect';

const TaekwondoDashboard: React.FC = () => {
    const [activeTab, setActiveTab] = useUrlTab<'cinturones' | 'examenes' | 'evaluaciones' | 'promociones' | 'certificados' | 'membresias' | 'instructores'>('cinturones', ['cinturones', 'examenes', 'evaluaciones', 'promociones', 'certificados', 'membresias', 'instructores']);
    const [isExamModalOpen, setIsExamModalOpen] = useState(false);
    const [students, setStudents] = useState<any[]>([]);
    const [belts, setBelts] = useState<Belt[]>([]);
    const [studentId, setStudentId] = useState('');
    const [targetBeltId, setTargetBeltId] = useState('');
    const [examDate, setExamDate] = useState(format(new Date(), 'yyyy-MM-dd'));
    const [evaluator, setEvaluator] = useState('');
    const [notes, setNotes] = useState('');
    const [refreshKey, setRefreshKey] = useState(0);

    const tabs = [
        { id: 'cinturones', label: 'Cinturones' },
        { id: 'examenes', label: 'Exámenes' },
        { id: 'evaluaciones', label: 'Evaluaciones' },
        { id: 'promociones', label: 'Promociones' },
        { id: 'certificados', label: 'Certificados' },
        { id: 'membresias', label: 'Membresías' },
        { id: 'instructores', label: 'Instructores' }
    ] as const;

    useEffect(() => {
        if (isExamModalOpen) {
            studentsService.getAll({ page: 1, limit: 100 }).then(r => setStudents(r.data || [])).catch(() => {});
            beltsService.getAll().then(r => setBelts(r.data || [])).catch(() => {});
        }
    }, [isExamModalOpen]);

    const handleCreateExam = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!studentId || !targetBeltId) return;
        try {
            await taekwondoService.createExam({
                studentId,
                targetBeltId,
                date: examDate,
                evaluator: evaluator || undefined,
                notes: notes || undefined,
            });
            Swal.fire({ icon: 'success', title: 'Examen programado', timer: 1300, showConfirmButton: false });
            setIsExamModalOpen(false);
            setActiveTab('examenes');
            setRefreshKey(k => k + 1);
        } catch {
            Swal.fire('Error', 'No se pudo programar el examen', 'error');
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
                            <span>Taekwondo</span>
                        </h1>
                        <p className="text-sm text-gray-500 mt-1">Gestiona grados, exámenes, evaluaciones y certificaciones.</p>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                        <button
                            onClick={() => setActiveTab('cinturones')}
                            className="bg-white border border-gray-200 hover:border-[var(--theme-gold)]/70 hover:bg-amber-50/30 text-gray-700 px-4 py-2.5 rounded-xl flex items-center gap-2 text-sm font-bold transition-all shadow-sm"
                        >
                            <FiSettings className="text-lg text-[var(--theme-primary)]" />
                            <span>Configurar sistema</span>
                        </button>

                        <button
                            onClick={() => setIsExamModalOpen(true)}
                            className="bg-gradient-to-r from-[var(--theme-primary)] to-[var(--theme-primary-dark)] hover:brightness-110 text-white px-5 py-2.5 rounded-xl flex items-center gap-2 shadow-md shadow-red-600/20 transition-all font-bold text-sm"
                        >
                            <FiPlus className="text-lg" />
                            <span>Nuevo examen</span>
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
                    {activeTab === 'cinturones' && <TaekwondoBeltsTab />}
                    {activeTab === 'examenes' && <ExamsTab key={refreshKey} />}
                    {activeTab === 'evaluaciones' && <EvaluationsTab />}
                    {activeTab === 'promociones' && <TaekwondoPromotionsTab />}
                    {activeTab === 'certificados' && <TaekwondoCertificatesTab />}
                    {activeTab === 'membresias' && <MembershipsTab />}
                    {activeTab === 'instructores' && <InstructorsTab />}
                </div>
            </div>

            {isExamModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/50 backdrop-blur-sm">
                    <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl overflow-hidden border border-gray-100">
                        <div className="h-1 w-full bg-gradient-to-r from-[var(--theme-primary)] via-[var(--theme-gold)] to-[var(--theme-obsidian)]" />
                        <div className="flex justify-between items-center p-5 border-b border-gray-100 bg-gray-50/50">
                            <h3 className="text-lg font-extrabold text-gray-900">Programar Nuevo Examen</h3>
                            <button onClick={() => setIsExamModalOpen(false)} className="text-gray-400 hover:text-gray-600 p-1 rounded-full">
                                <FiX className="text-xl" />
                            </button>
                        </div>
                        <form onSubmit={handleCreateExam} className="p-5 space-y-4">
                            <div>
                                <label className="block text-xs font-bold text-gray-600 mb-1">Alumno</label>
                                <PremiumSelect required value={studentId} onChange={(e) => setStudentId(e.target.value)} className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm">
                                    <option value="">Seleccionar alumno...</option>
                                    {students.map(s => (
                                        <option key={s.id} value={s.id}>
                                            {s.user ? `${s.user.firstName} ${s.user.lastName}` : s.firstName} ({s.beltLevel})
                                        </option>
                                    ))}
                                </PremiumSelect>
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-gray-600 mb-1">Cinturón Objetivo</label>
                                <PremiumSelect required value={targetBeltId} onChange={(e) => setTargetBeltId(e.target.value)} className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm">
                                    <option value="">Seleccionar cinturón...</option>
                                    {belts.map(b => (
                                        <option key={b.id} value={b.id}>{b.name}</option>
                                    ))}
                                </PremiumSelect>
                            </div>
                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-xs font-bold text-gray-600 mb-1">Fecha</label>
                                    <input type="date" required value={examDate} onChange={(e) => setExamDate(e.target.value)} className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm" />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-gray-600 mb-1">Evaluador</label>
                                    <input type="text" value={evaluator} onChange={(e) => setEvaluator(e.target.value)} placeholder="Master / Sabum" className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm" />
                                </div>
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-gray-600 mb-1">Notas</label>
                                <textarea rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm" />
                            </div>
                            <div className="flex justify-end gap-2 pt-2">
                                <button type="button" onClick={() => setIsExamModalOpen(false)} className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-xl">Cancelar</button>
                                <button type="submit" className="px-5 py-2 text-sm font-semibold text-white bg-gradient-to-r from-[var(--theme-primary)] to-[var(--theme-primary-dark)] hover:brightness-110 rounded-xl shadow-md shadow-red-600/20">Programar</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </TopNavLayout>
    );
};

export default TaekwondoDashboard;
