import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { FiUsers, FiAward, FiCalendar, FiTrendingUp, FiEye, FiEdit2, FiMoreVertical, FiArrowRight, FiCheckCircle, FiBell, FiUserPlus, FiFileText, FiPlus, FiTrash2 } from 'react-icons/fi';
import { beltsService, Belt } from '../../../../services/belts.service';
import { studentsService } from '../../../../services/students.service';
import { taekwondoService } from '../../../../services/taekwondo.service';
import { BeltIcon } from '../../../../components/ui';
import { BeltFormModal } from './BeltFormModal';
import Swal from 'sweetalert2';

const formatBeltName = (name: string): string =>
    name
        .trim()
        .toLowerCase()
        .replace(/(^|[\s/-])(\p{L})/gu, (_, sep: string, ch: string) => sep + ch.toUpperCase());

export const TaekwondoBeltsTab: React.FC = () => {
    const navigate = useNavigate();
    const [belts, setBelts] = useState<Belt[]>([]);
    const [beltCounts, setBeltCounts] = useState<Record<string, number>>({});
    const [upcomingExams, setUpcomingExams] = useState<any[]>([]);
    const [recentActivity, setRecentActivity] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [beltToEdit, setBeltToEdit] = useState<Belt | null>(null);

    const fetchData = async () => {
        setIsLoading(true);
        try {
            const [beltsRes, studentsRes, examsRes, promotionsRes, certsRes] = await Promise.all([
                beltsService.getAll(),
                studentsService.getAll({ limit: 1000 }),
                taekwondoService.getExams().catch(() => ({ data: [] })),
                taekwondoService.getPromotions().catch(() => ({ data: [] })),
                taekwondoService.getCertificates().catch(() => ({ data: [] })),
            ]);
            const examsList = (examsRes as any)?.data || [];
            const promotionsList = (promotionsRes as any)?.data || [];
            const certsList = (certsRes as any)?.data || [];
            
            // Sort belts by order
            const sorted = beltsRes.data.sort((a, b) => a.order - b.order);
            setBelts(sorted);

            // Count students per belt (case-insensitive)
            const counts: Record<string, number> = {};
            studentsRes.data.forEach(student => {
                const level = student.beltLevel;
                if (level) {
                    const key = level.trim().toLowerCase();
                    counts[key] = (counts[key] || 0) + 1;
                }
            });
            setBeltCounts(counts);

            const pendingExams = (examsList || [])
                .filter((e: any) => e.status === 'PENDING')
                .sort((a: any, b: any) => new Date(a.date).getTime() - new Date(b.date).getTime())
                .slice(0, 3);
            setUpcomingExams(pendingExams);

            const combinedActivity = [
                ...(promotionsList || []).slice(0, 2).map((p: any) => ({
                    id: `promo-${p.id}`,
                    kind: 'promotion',
                    title: 'Promoción registrada',
                    desc: `${p.student?.user ? `${p.student.user.firstName} ${p.student.user.lastName}` : 'Alumno'} ascendió a ${p.toBelt?.name || 'Nuevo Grado'}`,
                    time: p.date || p.createdAt,
                })),
                ...(examsList || []).slice(0, 2).map((e: any) => ({
                    id: `exam-${e.id}`,
                    kind: 'exam',
                    title: e.status === 'PENDING' ? 'Examen programado' : 'Evaluación completada',
                    desc: `${e.student?.user ? `${e.student.user.firstName} ${e.student.user.lastName}` : 'Candidato'} → ${e.targetBelt?.name || 'Grado'}`,
                    time: e.date || e.createdAt,
                })),
                ...(certsList || []).slice(0, 2).map((c: any) => ({
                    id: `cert-${c.id}`,
                    kind: 'certificate',
                    title: 'Certificado emitido',
                    desc: `${c.student?.user ? `${c.student.user.firstName} ${c.student.user.lastName}` : 'Alumno'} • ${c.course?.title || 'Certificación'}`,
                    time: c.issuedAt || c.createdAt,
                })),
            ]
                .sort((a, b) => new Date(b.time).getTime() - new Date(a.time).getTime())
                .slice(0, 4);
            setRecentActivity(combinedActivity);

        } catch (error) {
            console.error('Error fetching data:', error);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const handleSaveBelt = async (data: Partial<Belt>) => {
        if (beltToEdit) {
            await beltsService.update(beltToEdit.id, data);
        } else {
            await beltsService.create(data);
        }
        await fetchData();
    };

    const handleDeleteBelt = async (id: string) => {
        const result = await Swal.fire({
            title: '¿Estás seguro?',
            text: '¿Deseas eliminar este cinturón? Esta acción no se puede deshacer.',
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#e11d2a',
            cancelButtonColor: '#d33',
            confirmButtonText: 'Sí, eliminar',
            cancelButtonText: 'Cancelar'
        });

        if (result.isConfirmed) {
            try {
                await beltsService.delete(id);
                await fetchData();
                Swal.fire({
                    title: '¡Eliminado!',
                    text: 'El cinturón ha sido eliminado.',
                    icon: 'success',
                    confirmButtonColor: '#e11d2a',
                    timer: 2000,
                    showConfirmButton: false
                });
            } catch (error) {
                console.error('Error deleting belt:', error);
                Swal.fire({
                    title: 'Error',
                    text: 'Hubo un problema al eliminar el cinturón.',
                    icon: 'error',
                    confirmButtonColor: '#e11d2a'
                });
            }
        }
    };

    const openEditModal = (belt: Belt) => {
        setBeltToEdit(belt);
        setIsModalOpen(true);
    };

    const openCreateModal = () => {
        setBeltToEdit(null);
        setIsModalOpen(true);
    };

    return (
        <div className="space-y-6">
            
            {/* Belt Distribution Cards */}
            {belts.length > 0 && (
                <div className="flex gap-3 overflow-x-auto hide-scrollbar pb-2 pt-1 -mx-1 px-1">
                    {belts.map(belt => (
                        <div key={`stat-${belt.id}`} className="flex-1 theme-card-luxury px-4 py-3 flex flex-col items-center text-center cursor-default shrink-0 min-w-[95px]">
                            <span className="pointer-events-none absolute top-0 left-0 h-[2px] w-12 bg-gradient-to-r from-[var(--theme-primary)] via-[var(--theme-gold)] to-transparent" aria-hidden="true" />
                            <BeltIcon color={belt.name} className="w-9 h-2.5 transform -rotate-12 mb-2" />
                            <p className="text-[9px] font-bold text-gray-400 mb-0.5 tracking-wider truncate w-full max-w-[80px]" title={formatBeltName(belt.name)}>{formatBeltName(belt.name)}</p>
                            <p className="text-xl font-black text-gray-900 leading-none mb-1">{beltCounts[belt.name.trim().toLowerCase()] || 0}</p>
                            <p className="text-[9px] font-semibold text-gray-400">Alumnos</p>
                        </div>
                    ))}
                </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                
                {/* Columna Izquierda (Sistema de Grados + Tabla) */}
                <div className="lg:col-span-2 space-y-6">
                    
                    {/* Visual Belt System */}
                    <div className="theme-card-luxury p-6">
                        <span className="pointer-events-none absolute top-0 left-0 h-[2.5px] w-28 bg-gradient-to-r from-[var(--theme-primary)] via-[var(--theme-gold)] to-transparent" aria-hidden="true" />
                        <div className="flex justify-between items-center mb-8">
                            <div>
                                <h3 className="text-lg font-extrabold text-gray-900 flex items-center gap-2">
                                    <span className="w-1 h-4 rounded-full bg-[var(--theme-primary)]" />
                                    <span>Sistema de grados</span>
                                </h3>
                                <p className="text-xs text-gray-500 mt-0.5">Estructura de cinturones y grados del club.</p>
                            </div>
                            <button 
                                onClick={openCreateModal}
                                className="text-sm font-bold text-white bg-gradient-to-r from-[var(--theme-primary)] to-[var(--theme-primary-dark)] hover:brightness-110 px-4 py-2.5 rounded-xl flex items-center gap-2 transition-all shadow-md shadow-red-600/20"
                            >
                                <FiPlus /> Nuevo cinturón
                            </button>
                        </div>
                        
                        <div className="flex justify-between items-start relative py-4 px-2 overflow-x-auto hide-scrollbar">
                            {/* Línea conectora */}
                            {belts.length > 0 && <div className="absolute left-10 right-10 top-9 h-0.5 bg-gray-200 -z-10"></div>}
                            
                            {belts.map((belt) => (
                                <button 
                                    key={belt.id} 
                                    onClick={() => openEditModal(belt)}
                                    className="flex flex-col items-center text-center relative group min-w-[80px] cursor-pointer hover:bg-gray-50/50 rounded-xl p-2 transition-colors focus:outline-none focus:ring-2 focus:ring-[var(--theme-primary)]/20"
                                    title="Haz clic para editar"
                                >
                                    {/* Icono de cinturón simulado con CSS */}
                                    <div className="relative mb-3 transition-transform group-hover:scale-110">
                                        {/* Nodo circular en la línea */}
                                        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-3 h-3 bg-white border-2 border-gray-300 rounded-full -z-10"></div>
                                        
                                        {/* El "Cinturón" */}
                                        <div 
                                            className="w-14 h-6 rounded flex items-center justify-center shadow-sm border border-black/10 overflow-hidden"
                                            style={{ 
                                                background: belt.secondaryColor 
                                                    ? `linear-gradient(to bottom, ${belt.color || '#FFFFFF'} 0%, ${belt.color || '#FFFFFF'} 50%, ${belt.secondaryColor} 50%, ${belt.secondaryColor} 100%)`
                                                    : (belt.color || '#FFFFFF') 
                                            }}
                                        >
                                            <div className="w-full h-1 bg-black/10"></div>
                                        </div>
                                    </div>
                                    <p className="text-xs font-bold text-gray-800">{formatBeltName(belt.name)}</p>
                                    <p className="text-[10px] font-semibold text-gray-400">{belt.kup || '-'}</p>
                                </button>
                            ))}
                            {belts.length === 0 && !isLoading && (
                                <div className="text-center w-full py-4 text-gray-400 text-sm">
                                    No hay cinturones configurados. Haz clic en "Nuevo cinturón" para empezar.
                                </div>
                            )}
                            {isLoading && (
                                <div className="flex items-center gap-4 w-full py-2 animate-pulse overflow-hidden">
                                    {[1, 2, 3, 4, 5, 6].map((i) => (
                                        <div key={i} className="flex flex-col items-center gap-2 shrink-0">
                                            <div className="w-10 h-3 rounded bg-gray-200" />
                                            <div className="w-16 h-5 rounded-md bg-gray-200/80" />
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Tabla de Grados y cinturones */}
                    <div className="theme-card-luxury p-6 overflow-hidden">
                        <span className="pointer-events-none absolute top-0 left-0 h-[2.5px] w-28 bg-gradient-to-r from-[var(--theme-gold)] via-[var(--theme-primary)] to-transparent" aria-hidden="true" />
                        <h3 className="text-lg font-extrabold text-gray-900 mb-6 flex items-center gap-2">
                            <span className="w-1 h-4 rounded-full bg-[var(--theme-gold)]" />
                            <span>Grados y cinturones</span>
                        </h3>
                        
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm min-w-[600px]">
                                <thead>
                                    <tr className="text-[10px] uppercase text-gray-400 font-bold border-b border-gray-100">
                                        <th className="pb-3 px-2">Orden</th>
                                        <th className="pb-3 px-2">Cinturón</th>
                                        <th className="pb-3 px-2">Color</th>
                                        <th className="pb-3 px-2">Nivel</th>
                                        <th className="pb-3 px-2">Requisitos</th>
                                        <th className="pb-3 px-2 text-right">Acciones</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-50">
                                    {belts.map((belt) => (
                                        <tr key={belt.id} className="hover:bg-gray-50/60 transition-colors">
                                            <td className="py-3 px-2 w-12 text-center">
                                                <span className="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-gray-100 text-gray-800 font-extrabold text-xs">
                                                    {belt.order}
                                                </span>
                                            </td>
                                            <td className="py-3 px-2">
                                                <div className="flex items-center gap-2.5">
                                                    <BeltIcon color={belt.name} className="w-6 h-2.5 shrink-0" />
                                                    <span className="font-bold text-gray-900">{formatBeltName(belt.name)}</span>
                                                </div>
                                            </td>
                                            <td className="py-3 px-2">
                                                <div className="flex items-center gap-2">
                                                    <span 
                                                        className="w-4 h-4 rounded-full border border-black/15 shadow-sm overflow-hidden shrink-0"
                                                        style={{ 
                                                            background: belt.secondaryColor 
                                                                ? `linear-gradient(to right, ${belt.color || '#FFFFFF'} 0%, ${belt.color || '#FFFFFF'} 50%, ${belt.secondaryColor} 50%, ${belt.secondaryColor} 100%)`
                                                                : (belt.color || '#FFFFFF') 
                                                        }}
                                                    ></span>
                                                    <span className="text-[10px] font-mono text-gray-500 uppercase">
                                                        {belt.secondaryColor ? `${belt.color} / ${belt.secondaryColor}` : belt.color}
                                                    </span>
                                                </div>
                                            </td>
                                            <td className="py-3 px-2">
                                                <span className="inline-flex px-2.5 py-0.5 rounded-full border border-gray-200 bg-gray-50 text-[11px] font-bold text-gray-700">
                                                    {belt.level || 'Principiante'}
                                                </span>
                                            </td>
                                            <td className="py-3 px-2 text-xs text-gray-500">{belt.reqs || '-'}</td>
                                            <td className="py-3 px-2 text-right">
                                                <div className="flex items-center justify-end gap-1.5">
                                                    <button 
                                                        onClick={() => openEditModal(belt)}
                                                        className="p-1.5 bg-gray-50 border border-gray-200/70 text-gray-500 hover:text-[var(--theme-primary)] hover:bg-red-50 hover:border-red-200 rounded-lg transition-colors"
                                                        title="Editar cinturón"
                                                    >
                                                        <FiEdit2 />
                                                    </button>
                                                    <button 
                                                        onClick={() => handleDeleteBelt(belt.id)}
                                                        className="p-1.5 bg-gray-50 border border-gray-200/70 text-gray-500 hover:text-red-600 hover:bg-red-50 hover:border-red-200 rounded-lg transition-colors"
                                                        title="Eliminar cinturón"
                                                    >
                                                        <FiTrash2 />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                    {belts.length === 0 && !isLoading && (
                                        <tr>
                                            <td colSpan={6} className="py-8 text-center text-gray-400 text-sm">
                                                No hay registros
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>

                {/* Columna Derecha (Próximos exámenes & Actividad) */}
                <div className="space-y-6">
                    
                    {/* Próximos Exámenes */}
                    <div className="theme-card-luxury p-6">
                        <span className="pointer-events-none absolute top-0 left-0 h-[2.5px] w-24 bg-gradient-to-r from-[var(--theme-primary)] via-[var(--theme-gold)] to-transparent" aria-hidden="true" />
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="text-lg font-extrabold text-gray-900 flex items-center gap-2">
                                <span className="w-1 h-4 rounded-full bg-[var(--theme-primary)]" />
                                <span>Próximos exámenes</span>
                            </h3>
                            <button
                                type="button"
                                onClick={() => navigate('/club/courses')}
                                className="text-sm font-semibold text-[var(--theme-primary)] hover:underline flex items-center gap-1"
                            >
                                Ver calendario <FiArrowRight />
                            </button>
                        </div>
                        
                        <div className="space-y-4">
                            {upcomingExams.length === 0 ? (
                                <p className="text-sm text-gray-400 text-center py-4">No hay exámenes pendientes programados.</p>
                            ) : (
                                upcomingExams.map((exam) => {
                                    const studentName = exam.student?.user
                                        ? `${exam.student.user.firstName} ${exam.student.user.lastName}`
                                        : 'Candidato';
                                    const targetName = exam.targetBelt?.name || 'Nuevo Grado';
                                    const currentBeltName = exam.student?.beltLevel || 'Actual';
                                    const examDate = exam.date ? new Date(exam.date) : new Date();
                                    return (
                                        <div
                                            key={exam.id}
                                            onClick={() => navigate(`/club/taekwondo/exams/${exam.id}`)}
                                            className="flex gap-4 p-4 border border-gray-100 rounded-2xl hover:border-gray-200 hover:shadow-sm transition-all cursor-pointer group"
                                        >
                                            <div className="flex-1">
                                                <h4 className="font-bold text-sm text-gray-800 group-hover:text-[var(--theme-primary)] transition-colors">
                                                    Examen {targetName}
                                                </h4>
                                                <div className="flex gap-2 items-center mt-2">
                                                    <div className="flex items-center gap-1 bg-gray-50 border border-gray-100 px-2 py-0.5 rounded text-[10px] font-bold">
                                                        <span>{currentBeltName}</span>
                                                        <span className="text-gray-400 mx-0.5">→</span>
                                                        <span>{targetName}</span>
                                                    </div>
                                                    <span className="text-[10px] font-semibold text-gray-400 truncate max-w-[120px]">{studentName}</span>
                                                </div>
                                            </div>
                                            <div className="text-right">
                                                <p className="font-bold text-sm text-gray-700">
                                                    {format(examDate, 'dd MMM', { locale: es })}
                                                </p>
                                                <p className="text-[10px] text-gray-500">
                                                    {format(examDate, 'yyyy')}
                                                </p>
                                                <span className="inline-block mt-2 px-2 py-0.5 bg-red-50 text-[var(--theme-primary)] border border-red-100 rounded text-[9px] uppercase font-bold tracking-wider">Próximo</span>
                                            </div>
                                        </div>
                                    );
                                })
                            )}
                        </div>
                    </div>

                    {/* Actividad Reciente */}
                    <div className="theme-card-luxury p-6">
                        <span className="pointer-events-none absolute top-0 left-0 h-[2.5px] w-24 bg-gradient-to-r from-[var(--theme-gold)] via-[var(--theme-primary)] to-transparent" aria-hidden="true" />
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="text-lg font-extrabold text-gray-900 flex items-center gap-2">
                                <span className="w-1 h-4 rounded-full bg-[var(--theme-gold)]" />
                                <span>Actividad reciente</span>
                            </h3>
                            <button
                                type="button"
                                onClick={() => navigate('/club/dashboard')}
                                className="text-sm font-semibold text-[var(--theme-primary)] hover:underline"
                            >
                                Ver todas
                            </button>
                        </div>
                        
                        <div className="space-y-5">
                            {recentActivity.length === 0 ? (
                                <p className="text-sm text-gray-400 text-center py-4">Sin actividad reciente registrada.</p>
                            ) : (
                                recentActivity.map((act) => {
                                    const iconCfg =
                                        act.kind === 'promotion'
                                            ? { cls: 'theme-squircle-gold text-gray-950', icon: <FiCheckCircle /> }
                                            : act.kind === 'certificate'
                                                ? { cls: 'theme-squircle-red text-white', icon: <FiAward /> }
                                                : { cls: 'theme-squircle-dark text-white', icon: <FiCalendar /> };
                                    return (
                                        <div key={act.id} className="flex gap-3.5 items-start">
                                            <div className={`w-9 h-9 rounded-xl ${iconCfg.cls} flex items-center justify-center shrink-0 -rotate-3`}>
                                                {iconCfg.icon}
                                            </div>
                                            <div>
                                                <p className="text-sm font-bold text-gray-800">{act.title}</p>
                                                <p className="text-xs text-gray-500 mt-0.5">{act.desc}</p>
                                                <p className="text-[10px] text-gray-400 font-semibold mt-1">
                                                    {act.time ? format(new Date(act.time), "dd MMM yyyy, HH:mm", { locale: es }) : 'Reciente'}
                                                </p>
                                            </div>
                                        </div>
                                    );
                                })
                            )}
                        </div>
                    </div>

                </div>
            </div>
            
            <BeltFormModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onSubmit={handleSaveBelt}
                onDelete={beltToEdit ? () => handleDeleteBelt(beltToEdit.id) : undefined}
                beltToEdit={beltToEdit}
            />
        </div>
    );
};
