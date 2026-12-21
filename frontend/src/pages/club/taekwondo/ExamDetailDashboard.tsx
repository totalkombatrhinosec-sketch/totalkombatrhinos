import React, { useState, useEffect, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { TopNavLayout } from '../../../components/layout/TopNavLayout';
import { FiArrowLeft, FiCalendar, FiUsers, FiAward, FiCheckCircle, FiPrinter } from 'react-icons/fi';
import { EvaluationModal } from './components/EvaluationModal';
import { taekwondoService } from '../../../services/taekwondo.service';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import Swal from 'sweetalert2';

export default function ExamDetailDashboard() {
    const { id } = useParams<{ id: string }>();
    const [exam, setExam] = useState<any | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [selectedCandidate, setSelectedCandidate] = useState<any | null>(null);
    const [isModalOpen, setIsModalOpen] = useState(false);

    const fetchExam = useCallback(async () => {
        if (!id) return;
        setIsLoading(true);
        try {
            const res = await taekwondoService.getExamById(id);
            setExam(res.data);
        } catch (error) {
            console.error('Error loading exam detail:', error);
        } finally {
            setIsLoading(false);
        }
    }, [id]);

    useEffect(() => {
        fetchExam();
    }, [fetchExam]);

    const studentName = exam?.student?.user
        ? `${exam.student.user.firstName} ${exam.student.user.lastName}`
        : 'Alumno';

    const candidateObj = exam ? {
        id: exam.studentId,
        name: studentName,
        currentBelt: exam.student?.beltLevel || 'Blanco',
        targetBelt: exam.targetBelt?.name || 'N/A',
        evalStatus: exam.status === 'PENDING' ? 'Pendiente' : 'Completada',
        score: exam.score,
        notes: exam.notes
    } : null;

    const handleSaveEvaluation = async (data: { score: number; status: 'PASSED' | 'FAILED'; notes: string }) => {
        if (!id) return;
        try {
            await taekwondoService.updateExam(id, data);
            Swal.fire({ icon: 'success', title: 'Evaluación guardada', timer: 1300, showConfirmButton: false });
            fetchExam();
        } catch {
            Swal.fire('Error', 'No se pudo guardar la evaluación', 'error');
        }
    };

    const handlePromoteStudent = async () => {
        if (!exam?.studentId || !exam?.targetBelt?.name) return;
        try {
            await taekwondoService.createPromotion({
                studentId: exam.studentId,
                toBeltName: exam.targetBelt.name,
                date: format(new Date(), 'yyyy-MM-dd'),
                notes: `Promoción por examen aprobado (${exam.score ?? '-'})`,
            });
            Swal.fire({ icon: 'success', title: '¡Alumno promovido!', text: `Nuevo cinturón: ${exam.targetBelt.name}`, timer: 1600, showConfirmButton: false });
            fetchExam();
        } catch {
            Swal.fire('Error', 'No se pudo promover al alumno', 'error');
        }
    };

    return (
        <TopNavLayout>
            <div className="flex flex-col min-h-[calc(100vh-120px)] bg-transparent space-y-6">
                {/* Header & Breadcrumb */}
                <div className="flex flex-col gap-4">
                    <Link to="/club/taekwondo" className="text-sm font-semibold text-[var(--theme-primary)] hover:underline flex items-center gap-1 w-fit">
                        <FiArrowLeft /> Volver a Taekwondo
                    </Link>

                    <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                        <div>
                            <div className="flex items-center gap-3 mb-2">
                                <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight flex items-center gap-2.5">
                                    <span className="w-1.5 h-7 rounded-full bg-gradient-to-b from-[var(--theme-primary)] to-[var(--theme-gold)]" />
                                    <span>
                                        {isLoading ? (
                                            <span className="inline-block h-8 w-56 rounded-lg bg-gray-200 animate-pulse align-middle" />
                                        ) : (
                                            `Examen a ${exam?.targetBelt?.name || 'Grado'}`
                                        )}
                                    </span>
                                </h1>
                                <span className={`px-2.5 py-1 rounded-lg text-xs font-bold uppercase tracking-wider border ${
                                    exam?.status === 'PENDING' ? 'bg-amber-50 text-amber-700 border-amber-200' :
                                    exam?.status === 'FAILED' ? 'bg-red-50 text-red-700 border-red-200' :
                                    'bg-emerald-50 text-emerald-700 border-emerald-200'
                                }`}>
                                    {exam?.status === 'PASSED' ? 'Aprobado' : exam?.status === 'FAILED' ? 'Reprobado' : 'Pendiente'}
                                </span>
                            </div>
                            <div className="flex items-center gap-4 text-sm text-gray-500 font-medium">
                                <span className="flex items-center gap-1.5">
                                    <FiCalendar /> {exam?.date ? format(new Date(exam.date), 'dd MMM yyyy', { locale: es }) : '-'}
                                </span>
                                <span className="flex items-center gap-1.5 bg-gray-100 px-2 py-0.5 rounded-md text-gray-700">
                                    {exam?.student?.beltLevel || 'Blanco'} → {exam?.targetBelt?.name || 'N/A'}
                                </span>
                            </div>
                        </div>

                        <div className="flex items-center gap-3">
                            <button
                                onClick={() => window.print()}
                                className="bg-white border border-gray-200 hover:bg-gray-50 text-gray-700 px-4 py-2.5 rounded-xl flex items-center gap-2 text-sm font-bold transition-colors shadow-sm"
                            >
                                <FiPrinter className="text-lg" />
                                <span>Acta de examen</span>
                            </button>
                            <button
                                onClick={() => {
                                    setSelectedCandidate(candidateObj);
                                    setIsModalOpen(true);
                                }}
                                disabled={!candidateObj}
                                className="bg-gradient-to-r from-[var(--theme-primary)] to-[var(--theme-primary-dark)] hover:brightness-110 text-white px-5 py-2.5 rounded-xl flex items-center gap-2 shadow-md shadow-red-600/20 transition-all font-bold text-sm"
                            >
                                <FiCheckCircle className="text-lg" />
                                <span>Comenzar Evaluación</span>
                            </button>
                        </div>
                    </div>
                </div>

                {/* Main Content Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    <div className="lg:col-span-2 space-y-6">
                        <div className="theme-card-luxury p-6">
                            <span className="pointer-events-none absolute top-0 left-0 h-[2.5px] w-28 bg-gradient-to-r from-[var(--theme-primary)] via-[var(--theme-gold)] to-transparent" aria-hidden="true" />
                            <div className="flex justify-between items-center mb-6">
                                <h3 className="text-lg font-extrabold text-gray-900 flex items-center gap-2">
                                    <FiUsers className="text-[var(--theme-primary)]" /> Candidato <span className="bg-red-50 text-[var(--theme-primary)] border border-red-100 text-xs px-2 py-0.5 rounded-full">1</span>
                                </h3>
                            </div>

                            {candidateObj && (
                                <div className="overflow-x-auto">
                                    <table className="w-full text-left text-sm">
                                        <thead>
                                            <tr className="text-xs uppercase text-gray-400 font-bold border-b border-gray-100">
                                                <th className="pb-3 px-2">Alumno</th>
                                                <th className="pb-3 px-2 text-center">Transición</th>
                                                <th className="pb-3 px-2 text-center">Estado</th>
                                                <th className="pb-3 px-2 text-right">Nota</th>
                                                <th className="pb-3 px-2 text-right">Acción</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            <tr>
                                                <td className="py-3 px-2 font-bold text-gray-800">{candidateObj.name}</td>
                                                <td className="py-3 px-2 text-center">
                                                    <span className="text-xs font-semibold text-gray-600">{candidateObj.currentBelt}</span> →{' '}
                                                    <span className="text-xs font-bold text-gray-900">{candidateObj.targetBelt}</span>
                                                </td>
                                                <td className="py-3 px-2 text-center">
                                                    <span className="inline-block px-2 py-0.5 rounded text-[10px] font-bold bg-gray-100 text-gray-700">
                                                        {candidateObj.evalStatus}
                                                    </span>
                                                </td>
                                                <td className="py-3 px-2 text-right font-bold text-gray-800">
                                                    {candidateObj.score ?? '-'}
                                                </td>
                                                <td className="py-3 px-2 text-right">
                                                    <button
                                                        onClick={() => {
                                                            setSelectedCandidate(candidateObj);
                                                            setIsModalOpen(true);
                                                        }}
                                                        className="text-sm font-semibold text-[var(--theme-primary)] hover:brightness-110 bg-red-50 hover:bg-red-100 px-3 py-1.5 rounded-lg transition-colors"
                                                    >
                                                        {candidateObj.evalStatus === 'Completada' ? 'Editar' : 'Evaluar'}
                                                    </button>
                                                </td>
                                            </tr>
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </div>
                    </div>

                    <div className="space-y-6">
                        <div className="theme-card-luxury p-6">
                            <span className="pointer-events-none absolute top-0 left-0 h-[2.5px] w-24 bg-gradient-to-r from-[var(--theme-gold)] via-[var(--theme-primary)] to-transparent" aria-hidden="true" />
                            <h3 className="text-lg font-extrabold text-gray-900 mb-4 flex items-center gap-2">
                                <span className="w-1 h-5 rounded-full bg-[var(--theme-gold)]" />
                                <span>Resumen</span>
                            </h3>
                            <div className="space-y-4">
                                <div className="flex justify-between items-center pb-3 border-b border-gray-50">
                                    <span className="text-sm text-gray-500">Evaluador principal</span>
                                    <span className="text-sm font-bold text-gray-800">{exam?.evaluator || 'Por asignar'}</span>
                                </div>
                                <div className="flex justify-between items-center pb-3 border-b border-gray-50">
                                    <span className="text-sm text-gray-500">Calificación</span>
                                    <span className="text-sm font-bold text-gray-800">{exam?.score ?? 'Pendiente'}</span>
                                </div>
                            </div>

                            <div className="mt-6 pt-6 border-t border-gray-100">
                                <p className="text-xs font-bold text-gray-500 mb-3 uppercase tracking-wider">Próximos pasos</p>
                                <button
                                    onClick={handlePromoteStudent}
                                    disabled={exam?.status !== 'PASSED'}
                                    className="w-full bg-green-50 hover:bg-green-100 text-green-700 py-2.5 rounded-xl text-sm font-bold transition-colors flex items-center justify-center gap-2 border border-green-200 disabled:opacity-50"
                                >
                                    <FiAward /> Cerrar examen y promover
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <EvaluationModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                candidate={selectedCandidate}
                onSave={handleSaveEvaluation}
            />
        </TopNavLayout>
    );
}
