import React, { useState, useEffect, useCallback } from 'react';
import { TopNavLayout } from '../../../components/layout/TopNavLayout';
import { ClassSummaryTab } from './tabs/ClassSummaryTab';
import { ClassStudentsTab } from './tabs/ClassStudentsTab';
import { ClassAttendanceTab } from './tabs/ClassAttendanceTab';
import { ClassInstructorTab } from './tabs/ClassInstructorTab';
import { ClassScheduleTab } from './tabs/ClassScheduleTab';
import { ClassHistoryTab } from './tabs/ClassHistoryTab';
import { FiArrowLeft, FiEdit2, FiCheckSquare, FiUsers, FiX } from 'react-icons/fi';
import { useNavigate, useParams } from 'react-router-dom';
import { classesService, type ClassGroup } from '../../../services/classes.service';
import { useUrlTab } from '../../../hooks/useUrlTab';
import Swal from 'sweetalert2';
import { PremiumSelect } from '../../../components/ui/PremiumSelect';

const ClassDetailDashboard: React.FC = () => {
    const navigate = useNavigate();
    const { id } = useParams<{ id: string }>();
    const [activeTab, setActiveTab] = useUrlTab<string>('resumen', [
        'resumen',
        'alumnos',
        'asistencia',
        'instructor',
        'horario',
        'historial',
    ]);
    const [classData, setClassData] = useState<ClassGroup | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isEditOpen, setIsEditOpen] = useState(false);

    const [editName, setEditName] = useState('');
    const [editLevel, setEditLevel] = useState('');
    const [editLocation, setEditLocation] = useState('');
    const [editCapacity, setEditCapacity] = useState(20);
    const [editStatus, setEditStatus] = useState('Activa');

    const fetchDetail = useCallback(async () => {
        if (!id) return;
        setIsLoading(true);
        try {
            const res = await classesService.getById(id);
            setClassData(res.data);
        } catch (error) {
            console.error('Error loading class detail:', error);
        } finally {
            setIsLoading(false);
        }
    }, [id]);

    useEffect(() => {
        fetchDetail();
    }, [fetchDetail]);

    const openEditModal = () => {
        if (!classData) return;
        setEditName(classData.name);
        setEditLevel(classData.level || 'Principiantes');
        setEditLocation(classData.location || 'Dojo Central');
        setEditCapacity(classData.capacity || 20);
        setEditStatus(classData.status || 'Activa');
        setIsEditOpen(true);
    };

    const handleSaveEdit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!id) return;
        try {
            await classesService.update(id, {
                name: editName,
                level: editLevel,
                location: editLocation,
                capacity: Number(editCapacity),
                status: editStatus,
            });
            Swal.fire({ icon: 'success', title: 'Clase actualizada', timer: 1300, showConfirmButton: false });
            setIsEditOpen(false);
            fetchDetail();
        } catch {
            Swal.fire('Error', 'No se pudo actualizar la clase', 'error');
        }
    };

    const tabs = [
        { id: 'resumen', label: 'Resumen' },
        { id: 'alumnos', label: 'Alumnos' },
        { id: 'asistencia', label: 'Asistencia' },
        { id: 'instructor', label: 'Instructor' },
        { id: 'horario', label: 'Horario' },
        { id: 'historial', label: 'Historial' }
    ];

    return (
        <TopNavLayout>
            <div className="flex flex-col min-h-[calc(100vh-120px)] bg-transparent">
                {/* Back Button */}
                <div className="mb-4">
                    <button
                        onClick={() => navigate('/club/courses')}
                        className="flex items-center gap-2 text-sm font-semibold text-gray-500 hover:text-[var(--theme-primary)] transition-colors"
                    >
                        <FiArrowLeft /> Volver a todas las clases
                    </button>
                </div>

                {/* Main Header Card */}
                <div className="theme-card-luxury p-6 md:p-8 mb-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                    <span className="pointer-events-none absolute top-0 left-0 h-[2.5px] w-32 bg-gradient-to-r from-[var(--theme-primary)] via-[var(--theme-gold)] to-transparent" aria-hidden="true" />
                    <div className="flex items-start gap-5">
                        <div className="theme-squircle-red p-4 rounded-2xl text-white">
                            <FiUsers className="text-3xl" />
                        </div>
                        <div>
                            <div className="flex items-center gap-3 mb-1">
                                <h1 className="text-2xl font-extrabold text-gray-900 tracking-tight">
                                    {isLoading ? (
                                        <span className="inline-block h-7 w-48 rounded-lg bg-gray-200 animate-pulse align-middle" />
                                    ) : (
                                        classData?.name || 'Clase no encontrada'
                                    )}
                                </h1>
                                <span className={`px-2.5 py-1 rounded-md font-bold text-[10px] uppercase border ${
                                    classData?.status === 'Activa' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-gray-100 text-gray-600 border-gray-200'
                                }`}>
                                    {classData?.status || 'Activa'}
                                </span>
                            </div>
                            <div className="flex items-center gap-3 text-sm text-gray-500 font-medium">
                                <span className="px-2 py-0.5 bg-red-50 text-[var(--theme-primary)] border border-red-100 rounded text-[10px] uppercase tracking-wider font-bold">
                                    {classData?.level || 'General'}
                                </span>
                                <span>•</span>
                                <span>{classData?.beltColor || 'Todos los cinturones'}</span>
                                <span className="hidden md:inline">•</span>
                                <span className="hidden md:inline">{classData?.instructorName || 'Sin instructor'}</span>
                            </div>
                        </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
                        <button
                            onClick={openEditModal}
                            className="flex-1 md:flex-none bg-white border border-gray-200 hover:border-[var(--theme-gold)]/70 hover:bg-amber-50/30 text-gray-700 px-4 py-2.5 rounded-xl flex justify-center items-center gap-2 text-sm font-semibold transition-all shadow-sm"
                        >
                            <FiEdit2 className="text-[var(--theme-primary)]" />
                            <span>Editar Clase</span>
                        </button>
                        <button
                            onClick={() => setActiveTab('asistencia')}
                            className="flex-1 md:flex-none bg-gradient-to-r from-[var(--theme-primary)] to-[var(--theme-primary-dark)] hover:brightness-110 text-white px-5 py-2.5 rounded-xl flex justify-center items-center gap-2 shadow-md shadow-red-600/20 transition-all font-bold text-sm"
                        >
                            <FiCheckSquare className="text-lg" />
                            <span>Tomar Asistencia</span>
                        </button>
                    </div>
                </div>

                {/* Sub Navigation */}
                <div className="flex overflow-x-auto hide-scrollbar gap-1 mb-6 bg-white p-1.5 rounded-2xl border border-gray-100 shadow-sm w-max max-w-full">
                    {tabs.map(tab => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={`px-5 py-2.5 text-sm font-bold rounded-xl whitespace-nowrap transition-all ${
                                activeTab === tab.id
                                    ? 'bg-gray-900 text-white shadow-md'
                                    : 'text-gray-500 hover:text-gray-900 hover:bg-gray-100'
                            }`}
                        >
                            {tab.label}
                        </button>
                    ))}
                </div>

                {/* Dashboard Content */}
                <div className="flex-1">
                    {activeTab === 'resumen' && <ClassSummaryTab classData={classData} />}
                    {activeTab === 'alumnos' && <ClassStudentsTab classData={classData} onRefresh={fetchDetail} />}
                    {activeTab === 'asistencia' && <ClassAttendanceTab classData={classData} />}
                    {activeTab === 'instructor' && <ClassInstructorTab classData={classData} />}
                    {activeTab === 'horario' && <ClassScheduleTab classData={classData} />}
                    {activeTab === 'historial' && <ClassHistoryTab classData={classData} />}
                </div>
            </div>

            {isEditOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/40 backdrop-blur-sm">
                    <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl overflow-hidden">
                        <div className="flex justify-between items-center p-5 border-b border-gray-100">
                            <h3 className="text-lg font-bold text-gray-800">Editar Clase</h3>
                            <button onClick={() => setIsEditOpen(false)} className="text-gray-400 hover:text-gray-600 p-1 rounded-full">
                                <FiX className="text-xl" />
                            </button>
                        </div>
                        <form onSubmit={handleSaveEdit} className="p-5 space-y-4">
                            <div>
                                <label className="block text-xs font-bold text-gray-600 mb-1">Nombre</label>
                                <input type="text" required value={editName} onChange={(e) => setEditName(e.target.value)} className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm" />
                            </div>
                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-xs font-bold text-gray-600 mb-1">Nivel</label>
                                    <PremiumSelect value={editLevel} onChange={(e) => setEditLevel(e.target.value)} className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm">
                                        <option value="Principiantes">Principiantes</option>
                                        <option value="Intermedios">Intermedios</option>
                                        <option value="Avanzados">Avanzados</option>
                                        <option value="Competición">Competición</option>
                                    </PremiumSelect>
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-gray-600 mb-1">Estado</label>
                                    <PremiumSelect value={editStatus} onChange={(e) => setEditStatus(e.target.value)} className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm">
                                        <option value="Activa">Activa</option>
                                        <option value="Inactiva">Inactiva</option>
                                    </PremiumSelect>
                                </div>
                            </div>
                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-xs font-bold text-gray-600 mb-1">Ubicación</label>
                                    <input type="text" value={editLocation} onChange={(e) => setEditLocation(e.target.value)} className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm" />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-gray-600 mb-1">Capacidad</label>
                                    <input type="number" min={1} value={editCapacity} onChange={(e) => setEditCapacity(Number(e.target.value))} className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm" />
                                </div>
                            </div>
                            <div className="flex justify-end gap-2 pt-2">
                                <button type="button" onClick={() => setIsEditOpen(false)} className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-xl">Cancelar</button>
                                <button type="submit" className="px-5 py-2 text-sm font-semibold text-white bg-[var(--theme-primary)] hover:bg-[var(--theme-primary-dark)] rounded-xl">Guardar</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </TopNavLayout>
    );
};

export default ClassDetailDashboard;
