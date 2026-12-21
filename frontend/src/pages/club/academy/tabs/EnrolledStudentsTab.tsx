import React, { useEffect, useState, useCallback } from 'react';
import { FiSearch, FiCheckCircle, FiClock } from 'react-icons/fi';
import { coursesService } from '../../../../services/courses.service';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import Swal from 'sweetalert2';
import { SkeletonTableRows } from '../../../../components/ui';

export const EnrolledStudentsTab: React.FC = () => {
    const [enrollments, setEnrollments] = useState<any[]>([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [isLoading, setIsLoading] = useState(true);

    const fetchEnrollments = useCallback(async () => {
        setIsLoading(true);
        try {
            const res = await coursesService.getEnrollments({ page: 1, limit: 100 });
            setEnrollments(res.data || []);
        } catch (error) {
            console.error('Error loading enrollments:', error);
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchEnrollments();
    }, [fetchEnrollments]);

    const handleComplete = async (id: string) => {
        try {
            await coursesService.completeEnrollment(id);
            Swal.fire({ icon: 'success', title: 'Curso completado', text: 'Certificado emitido automáticamente.', timer: 1500, showConfirmButton: false });
            fetchEnrollments();
        } catch {
            Swal.fire('Error', 'No se pudo completar la inscripción', 'error');
        }
    };

    const filtered = enrollments.filter(e => {
        const studentName = e.student?.user ? `${e.student.user.firstName} ${e.student.user.lastName}` : '';
        const courseTitle = e.course?.title || '';
        return !searchTerm ||
            studentName.toLowerCase().includes(searchTerm.toLowerCase()) ||
            courseTitle.toLowerCase().includes(searchTerm.toLowerCase());
    });

    return (
        <div className="space-y-6">
            {/* Toolbar */}
            <div className="flex flex-col md:flex-row justify-between gap-4">
                <div className="flex flex-1 gap-3 max-w-xl">
                    <div className="relative flex-1">
                        <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                        <input
                            type="text"
                            placeholder="Buscar por alumno o nombre del curso..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-10 pr-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[var(--theme-primary)]/20 focus:border-[var(--theme-primary)] transition-all shadow-sm"
                        />
                    </div>
                </div>
            </div>

            {/* List */}
            <div className="theme-card-luxury overflow-hidden relative">
                <span className="pointer-events-none absolute top-0 left-0 h-[2.5px] w-28 bg-gradient-to-r from-[var(--theme-primary)] via-[var(--theme-gold)] to-transparent" aria-hidden="true" />
                <div className="p-6 border-b border-gray-100 bg-gray-50/40 flex items-center justify-between">
                    <div>
                        <h3 className="text-lg font-extrabold text-gray-900 flex items-center gap-2">
                            <span className="w-1 h-4 rounded-full bg-[var(--theme-primary)]" />
                            <span>Progreso de Alumnos</span>
                        </h3>
                        <p className="text-sm text-gray-500 mt-1">Monitorea inscripciones y certifica cursos completados.</p>
                    </div>
                    <span className="text-xs font-bold text-gray-600 bg-white border border-gray-200/80 px-3 py-1 rounded-full shadow-sm">
                        {filtered.length} inscripción{filtered.length === 1 ? '' : 'es'}
                    </span>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm min-w-[800px]">
                        <thead>
                            <tr className="bg-gray-50/50 border-b border-gray-100">
                                <th className="py-4 px-6 font-bold text-gray-500 text-xs uppercase tracking-wider">Alumno</th>
                                <th className="py-4 px-6 font-bold text-gray-500 text-xs uppercase tracking-wider">Curso Inscrito</th>
                                <th className="py-4 px-6 font-bold text-gray-500 text-xs uppercase tracking-wider">Estado</th>
                                <th className="py-4 px-6 font-bold text-gray-500 text-xs uppercase tracking-wider">Fecha</th>
                                <th className="py-4 px-6 font-bold text-gray-500 text-xs uppercase tracking-wider text-right">Acciones</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50">
                            {isLoading ? (
                                <SkeletonTableRows rows={5} columns={5} />
                            ) : filtered.length === 0 ? (
                                <tr><td colSpan={5} className="p-8 text-center text-gray-400">No hay alumnos inscritos en cursos aún.</td></tr>
                            ) : (
                                filtered.map((record) => {
                                    const name = record.student?.user
                                        ? `${record.student.user.firstName} ${record.student.user.lastName}`
                                        : 'Alumno';
                                    const isCompleted = record.status === 'COMPLETED';
                                    return (
                                        <tr key={record.id} className="hover:bg-red-50/20 transition-colors">
                                            <td className="py-4 px-6 font-bold text-gray-900">{name}</td>
                                            <td className="py-4 px-6 text-gray-600 text-xs font-semibold">{record.course?.title || 'Curso'}</td>
                                            <td className="py-4 px-6">
                                                <span className={`px-2.5 py-1 rounded-full text-xs font-bold inline-flex items-center gap-1 ${
                                                    isCompleted ? 'bg-green-50 text-green-700' : 'bg-red-50 text-[var(--theme-primary)]'
                                                }`}>
                                                    {isCompleted ? <><FiCheckCircle /> Completado</> : <><FiClock /> En curso</>}
                                                </span>
                                            </td>
                                            <td className="py-4 px-6 text-xs text-gray-500">
                                                {record.enrolledAt ? format(new Date(record.enrolledAt), 'dd MMM yyyy', { locale: es }) : '-'}
                                            </td>
                                            <td className="py-4 px-6 text-right">
                                                {!isCompleted && (
                                                    <button
                                                        onClick={() => handleComplete(record.id)}
                                                        className="px-3 py-1.5 rounded-lg bg-green-50 hover:bg-green-100 text-green-700 text-xs font-bold"
                                                    >
                                                        Completar y Certificar
                                                    </button>
                                                )}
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
