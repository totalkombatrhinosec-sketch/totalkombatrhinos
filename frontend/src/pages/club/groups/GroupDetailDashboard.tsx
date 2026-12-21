import React, { useState, useEffect, useCallback } from 'react';
import { TopNavLayout } from '../../../components/layout/TopNavLayout';
import { FiArrowLeft, FiEdit2, FiUsers, FiMail, FiSearch, FiTrash2 } from 'react-icons/fi';
import { useNavigate, useParams } from 'react-router-dom';
import { classesService, type ClassGroup } from '../../../services/classes.service';
import { studentsService } from '../../../services/students.service';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { useUrlTab } from '../../../hooks/useUrlTab';
import Swal from 'sweetalert2';

export const GroupDetailDashboard: React.FC = () => {
    const navigate = useNavigate();
    const { id } = useParams<{ id: string }>();
    const [activeTab, setActiveTab] = useUrlTab<'miembros' | 'clases'>('miembros', ['miembros', 'clases']);
    const [groupData, setGroupData] = useState<ClassGroup | null>(null);
    const [search, setSearch] = useState('');
    const [isLoading, setIsLoading] = useState(true);

    const fetchGroup = useCallback(async () => {
        if (!id) return;
        setIsLoading(true);
        try {
            const res = await classesService.getById(id);
            setGroupData(res.data);
        } catch (error) {
            console.error('Error fetching group detail:', error);
        } finally {
            setIsLoading(false);
        }
    }, [id]);

    useEffect(() => {
        fetchGroup();
    }, [fetchGroup]);

    const enrolledStudents = (groupData?.enrolledStudents || []).filter((item: any) => {
        const name = item.student?.user ? `${item.student.user.firstName} ${item.student.user.lastName}` : '';
        return name.toLowerCase().includes(search.toLowerCase());
    });

    const handleRemoveStudent = async (studentId: string) => {
        if (!id) return;
        try {
            await studentsService.removeClass(studentId, id);
            fetchGroup();
        } catch {
            Swal.fire('Error', 'No se pudo retirar al alumno del grupo', 'error');
        }
    };

    return (
        <TopNavLayout>
            <div className="flex flex-col min-h-[calc(100vh-120px)] bg-transparent">
                {/* Back Button */}
                <div className="mb-4">
                    <button
                        onClick={() => navigate('/club/courses')}
                        className="flex items-center gap-2 text-sm font-semibold text-gray-500 hover:text-[var(--theme-primary)] transition-colors"
                    >
                        <FiArrowLeft /> Volver al listado
                    </button>
                </div>

                {/* Main Header Card */}
                <div className="theme-card-luxury p-6 md:p-8 mb-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                    <span className="pointer-events-none absolute top-0 left-0 h-[2.5px] w-32 bg-gradient-to-r from-[var(--theme-primary)] via-[var(--theme-gold)] to-transparent" aria-hidden="true" />
                    <div className="flex items-start gap-5">
                        <div className="theme-squircle-red p-4 rounded-2xl text-white shadow-sm">
                            <FiUsers className="text-3xl" />
                        </div>
                        <div>
                            <div className="flex items-center gap-3 mb-1">
                                <h1 className="text-2xl font-extrabold text-gray-900 tracking-tight">
                                    {isLoading ? (
                                        <span className="inline-block h-7 w-44 rounded-lg bg-gray-200 animate-pulse align-middle" />
                                    ) : (
                                        groupData?.name || 'Grupo'
                                    )}
                                </h1>
                                <span className="px-2.5 py-1 rounded-md bg-red-50 text-[var(--theme-primary)] font-bold text-[10px] uppercase border border-red-100">
                                    {groupData?.level || 'General'}
                                </span>
                            </div>
                            <div className="flex items-center gap-3 text-sm text-gray-500 font-medium">
                                <span>{groupData?.location || 'Dojo Central'}</span>
                                <span>•</span>
                                <span>{groupData?.beltColor || 'Todos los cinturones'}</span>
                                <span className="hidden md:inline">•</span>
                                <span className="hidden md:inline font-bold text-gray-800">{groupData?.enrolled ?? 0} Alumnos</span>
                            </div>
                        </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
                        <button
                            onClick={() => id && navigate(`/club/courses/${id}`)}
                            className="flex-1 md:flex-none bg-white border border-amber-200 text-amber-800 px-4 py-2.5 rounded-xl flex justify-center items-center gap-2 text-sm font-bold hover:bg-amber-100 transition-colors shadow-sm"
                        >
                            <FiEdit2 />
                            <span>Editar Grupo</span>
                        </button>
                        <button
                            onClick={() => navigate('/club/communication')}
                            className="flex-1 md:flex-none bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-xl flex justify-center items-center gap-2 shadow-sm transition-all font-bold text-sm"
                        >
                            <FiMail />
                            <span>Comunicado Masivo</span>
                        </button>
                    </div>
                </div>

                {/* Sub Navigation */}
                <div className="flex overflow-x-auto hide-scrollbar gap-1 mb-6 bg-white p-1.5 rounded-2xl border border-gray-100 shadow-sm w-max max-w-full">
                    <button
                        onClick={() => setActiveTab('miembros')}
                        className={`px-5 py-2.5 text-sm font-bold rounded-xl whitespace-nowrap transition-all ${
                            activeTab === 'miembros'
                                ? 'bg-gray-900 text-white shadow-md'
                                : 'text-gray-500 hover:text-gray-900 hover:bg-gray-100'
                        }`}
                    >
                        Miembros ({groupData?.enrolled ?? 0})
                    </button>
                    <button
                        onClick={() => setActiveTab('clases')}
                        className={`px-5 py-2.5 text-sm font-bold rounded-xl whitespace-nowrap transition-all ${
                            activeTab === 'clases'
                                ? 'bg-gray-900 text-white shadow-md'
                                : 'text-gray-500 hover:text-gray-900 hover:bg-gray-100'
                        }`}
                    >
                        Horario Asignado
                    </button>
                </div>

                {/* Dashboard Content */}
                <div className="flex-1">
                    {activeTab === 'miembros' && (
                        <div className="theme-card-luxury overflow-hidden">
                            <div className="p-4 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
                                <div className="relative w-72">
                                    <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                                    <input
                                        type="text"
                                        value={search}
                                        onChange={(e) => setSearch(e.target.value)}
                                        placeholder="Buscar en el grupo..."
                                        className="w-full pl-9 pr-4 py-2 bg-white border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-[var(--theme-primary)] transition-colors shadow-sm"
                                    />
                                </div>
                                <button
                                    onClick={() => id && navigate(`/club/courses/${id}`)}
                                    className="bg-amber-50 text-amber-800 border border-amber-200 hover:bg-amber-100 font-bold px-4 py-2 rounded-lg text-sm transition-colors"
                                >
                                    + Añadir Alumnos
                                </button>
                            </div>

                            <div className="overflow-x-auto">
                                <table className="w-full text-left border-collapse">
                                    <thead>
                                        <tr className="border-b border-gray-100 text-[11px] uppercase tracking-wider text-gray-400 font-semibold bg-white">
                                            <th className="p-4 pl-6">Alumno</th>
                                            <th className="p-4">Cinturón</th>
                                            <th className="p-4">Puntos</th>
                                            <th className="p-4">En el grupo desde</th>
                                            <th className="p-4 text-center pr-6">Acciones</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-50 text-sm">
                                        {enrolledStudents.length === 0 ? (
                                            <tr><td colSpan={5} className="p-8 text-center text-gray-400">No hay alumnos en este grupo.</td></tr>
                                        ) : (
                                            enrolledStudents.map((item: any) => {
                                                const st = item.student;
                                                const name = st?.user ? `${st.user.firstName} ${st.user.lastName}` : 'Alumno';
                                                return (
                                                    <tr key={item.enrollmentId || st?.id} className="hover:bg-gray-50/50 transition-colors">
                                                        <td className="p-4 pl-6">
                                                            <div className="flex items-center gap-3">
                                                                <img
                                                                    src={`https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=random&size=40`}
                                                                    alt="avatar"
                                                                    className="w-10 h-10 rounded-full border border-gray-100"
                                                                />
                                                                <span className="font-bold text-gray-800">{name}</span>
                                                            </div>
                                                        </td>
                                                        <td className="p-4 font-semibold text-gray-700">{st?.beltLevel || 'Blanco'}</td>
                                                        <td className="p-4 font-semibold text-gray-700">{st?.points ?? 0}</td>
                                                        <td className="p-4 text-gray-500">
                                                            {item.enrolledAt ? format(new Date(item.enrolledAt), 'MMM yyyy', { locale: es }) : ''}
                                                        </td>
                                                        <td className="p-4 pr-6 text-center">
                                                            <button
                                                                onClick={() => st?.id && handleRemoveStudent(st.id)}
                                                                className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded transition-colors"
                                                                title="Retirar del grupo"
                                                            >
                                                                <FiTrash2 />
                                                            </button>
                                                        </td>
                                                    </tr>
                                                );
                                            })
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}

                    {activeTab === 'clases' && (
                        <div className="bg-white rounded-2xl border border-gray-100 p-8 shadow-sm">
                            <h3 className="text-lg font-bold text-gray-800 mb-2">Horario del Grupo</h3>
                            {groupData?.scheduleTemplate ? (
                                <p className="text-sm text-gray-600">
                                    <strong>{groupData.scheduleTemplate.name}:</strong> {groupData.scheduleTemplate.days?.join(', ')} ({groupData.scheduleTemplate.startTime} - {groupData.scheduleTemplate.endTime})
                                </p>
                            ) : (
                                <p className="text-sm text-gray-400">Sin horario asignado.</p>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </TopNavLayout>
    );
};

export default GroupDetailDashboard;
