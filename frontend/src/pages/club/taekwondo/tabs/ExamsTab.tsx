import React, { useEffect, useState } from 'react';
import { FiCalendar, FiClock, FiCheckCircle, FiSearch, FiArrowRight, FiAward, FiTrash2 } from 'react-icons/fi';
import { Link } from 'react-router-dom';
import { taekwondoService } from '../../../../services/taekwondo.service';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import Swal from 'sweetalert2';
import { SkeletonTableRows } from '../../../../components/ui';
import { PremiumSelect } from '../../../../components/ui/PremiumSelect';

export const ExamsTab: React.FC = () => {
    const [exams, setExams] = useState<any[]>([]);
    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState('Todos');
    const [isLoading, setIsLoading] = useState(true);

    const fetchExams = async () => {
        setIsLoading(true);
        try {
            const res = await taekwondoService.getExams();
            setExams(res.data || []);
        } catch (error) {
            console.error('Error loading exams:', error);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchExams();
    }, []);

    const handleDelete = async (id: string) => {
        const confirm = await Swal.fire({
            title: '¿Eliminar examen?',
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#ef4444',
            confirmButtonText: 'Eliminar',
            cancelButtonText: 'Cancelar',
        });
        if (!confirm.isConfirmed) return;
        try {
            await taekwondoService.deleteExam(id);
            fetchExams();
        } catch {
            Swal.fire('Error', 'No se pudo eliminar el examen', 'error');
        }
    };

    const filtered = exams.filter(e => {
        const studentName = e.student?.user ? `${e.student.user.firstName} ${e.student.user.lastName}` : '';
        const beltName = e.targetBelt?.name || '';
        const matchesSearch = !search ||
            studentName.toLowerCase().includes(search.toLowerCase()) ||
            beltName.toLowerCase().includes(search.toLowerCase());
        const matchesStatus = statusFilter === 'Todos' || e.status === statusFilter;
        return matchesSearch && matchesStatus;
    });

    const getStatusLabel = (status: string) => {
        if (status === 'PASSED') return 'Aprobado';
        if (status === 'FAILED') return 'Reprobado';
        return 'Pendiente';
    };

    return (
        <div className="space-y-6">
            {/* Header Actions */}
            <div className="flex flex-col md:flex-row justify-between gap-4">
                <div className="flex flex-1 gap-3 max-w-xl">
                    <div className="relative flex-1">
                        <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                        <input
                            type="text"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Buscar alumno o cinturón..."
                            className="w-full pl-10 pr-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[var(--theme-primary)]/20 focus:border-[var(--theme-primary)] transition-all shadow-sm"
                        />
                    </div>
                    <PremiumSelect
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                        className="bg-white border border-gray-200 text-gray-700 px-4 py-2.5 rounded-xl text-sm font-bold shadow-sm outline-none"
                    >
                        <option value="Todos">Todos</option>
                        <option value="PENDING">Pendientes</option>
                        <option value="PASSED">Aprobados</option>
                        <option value="FAILED">Reprobados</option>
                    </PremiumSelect>
                </div>
            </div>

            {/* Exams List */}
            <div className="theme-card-luxury overflow-hidden">
                <span className="pointer-events-none absolute top-0 left-0 h-[2.5px] w-28 bg-gradient-to-r from-[var(--theme-primary)] via-[var(--theme-gold)] to-transparent" aria-hidden="true" />
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm min-w-[800px]">
                        <thead>
                            <tr className="bg-gray-50/50 border-b border-gray-100">
                                <th className="py-4 px-6 font-bold text-gray-500 text-xs uppercase tracking-wider">Alumno / Examen</th>
                                <th className="py-4 px-6 font-bold text-gray-500 text-xs uppercase tracking-wider">Fecha</th>
                                <th className="py-4 px-6 font-bold text-gray-500 text-xs uppercase tracking-wider">Cinturón Objetivo</th>
                                <th className="py-4 px-6 font-bold text-gray-500 text-xs uppercase tracking-wider text-center">Calificación</th>
                                <th className="py-4 px-6 font-bold text-gray-500 text-xs uppercase tracking-wider">Estado</th>
                                <th className="py-4 px-6 font-bold text-gray-500 text-xs uppercase tracking-wider text-right">Acciones</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50">
                            {isLoading ? (
                                <SkeletonTableRows rows={5} columns={6} />
                            ) : filtered.length === 0 ? (
                                <tr><td colSpan={6} className="p-8 text-center text-gray-400">No hay exámenes registrados.</td></tr>
                            ) : (
                                filtered.map((exam) => {
                                    const studentName = exam.student?.user
                                        ? `${exam.student.user.firstName} ${exam.student.user.lastName}`
                                        : 'Alumno';
                                    return (
                                        <tr key={exam.id} className="hover:bg-gray-50/50 transition-colors group">
                                            <td className="py-4 px-6">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-10 h-10 rounded-xl bg-red-50 flex items-center justify-center text-[var(--theme-primary)] shrink-0 border border-red-100">
                                                        <FiAward className="text-lg" />
                                                    </div>
                                                    <div>
                                                        <p className="font-bold text-gray-900 group-hover:text-[var(--theme-primary)] transition-colors">{studentName}</p>
                                                        <p className="text-xs text-gray-500 mt-0.5">Evaluador: {exam.evaluator || 'Por asignar'}</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="py-4 px-6">
                                                <p className="font-semibold text-gray-800 flex items-center gap-1.5">
                                                    <FiCalendar className="text-gray-400" />
                                                    {exam.date ? format(new Date(exam.date), 'dd MMM yyyy', { locale: es }) : '-'}
                                                </p>
                                            </td>
                                            <td className="py-4 px-6">
                                                <span className="inline-flex px-2.5 py-1 rounded-lg text-xs font-semibold bg-gray-100 text-gray-700">
                                                    {exam.targetBelt?.name || 'N/A'}
                                                </span>
                                            </td>
                                            <td className="py-4 px-6 text-center font-bold text-gray-800">
                                                {exam.score !== null && exam.score !== undefined ? exam.score : '—'}
                                            </td>
                                            <td className="py-4 px-6">
                                                <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold uppercase tracking-wider border ${
                                                    exam.status === 'PENDING' ? 'bg-amber-50 text-amber-700 border-amber-200' :
                                                    exam.status === 'FAILED' ? 'bg-red-50 text-red-700 border-red-200' :
                                                    'bg-emerald-50 text-emerald-700 border-emerald-200'
                                                }`}>
                                                    {exam.status === 'PENDING' ? <FiClock /> : <FiCheckCircle />}
                                                    {getStatusLabel(exam.status)}
                                                </span>
                                            </td>
                                            <td className="py-4 px-6 text-right">
                                                <div className="flex items-center justify-end gap-2">
                                                    <Link
                                                        to={`/club/taekwondo/exams/${exam.id}`}
                                                        className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-red-50 hover:bg-red-100 text-[var(--theme-primary)] font-bold text-xs rounded-lg transition-colors"
                                                    >
                                                        Evaluar <FiArrowRight />
                                                    </Link>
                                                    <button
                                                        onClick={() => handleDelete(exam.id)}
                                                        className="p-1.5 text-gray-400 hover:text-red-500 rounded-lg"
                                                        title="Eliminar"
                                                    >
                                                        <FiTrash2 />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};
