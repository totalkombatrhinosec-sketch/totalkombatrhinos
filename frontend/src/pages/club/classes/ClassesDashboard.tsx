import React, { useState, useEffect } from 'react';
import { TopNavLayout } from '../../../components/layout/TopNavLayout';
import { ClassSubNav } from './components/ClassSubNav';
import { ClassesMetrics } from './components/ClassesMetrics';
import { ClassesFilterBar, type ClassFilters } from './components/ClassesFilterBar';
import { SchedulesCardGrid } from './components/SchedulesCardGrid';
import { ClassFormModal } from './components/ClassFormModal';
import { ClassesCalendarView } from './views/ClassesCalendarView';
import { FiPrinter, FiPlus } from 'react-icons/fi';
import { classesService, ClassGroup } from '../../../services/classes.service';
import { SkeletonMetricCard } from '../../../components/ui';
import { useUrlTab } from '../../../hooks/useUrlTab';
import { useClubStore } from '../../../store/club.store';
import { generateSchedulesPdf, type SchedulePdfMode } from '../../../utils/schedulesPdf';
import Swal from 'sweetalert2';

const ClassesDashboard: React.FC = () => {
    const clubName = useClubStore((s) => s.clubDetails?.name) || 'Academia de Taekwondo';
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
    const [scheduleToEdit, setScheduleToEdit] = useState<ClassGroup | null>(null);
    const [activeTab, setActiveTab] = useUrlTab<'todas' | 'calendario'>('todas', ['todas', 'calendario']);
    const [classes, setClasses] = useState<ClassGroup[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [filters, setFilters] = useState<ClassFilters>({
        search: '',
        day: 'Todos',
        level: 'Todos',
        instructor: 'Todos',
    });

    const fetchClasses = async () => {
        setIsLoading(true);
        try {
            const res = await classesService.getAll();
            setClasses(res.data || []);
        } catch (error) {
            console.error('Error fetching schedules:', error);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchClasses();
    }, []);

    const uniqueInstructors = Array.from(new Set(classes.map(c => c.instructorName).filter(Boolean)));

    const filteredClasses = classes.filter(c => {
        if (filters.search && !c.name.toLowerCase().includes(filters.search.toLowerCase())) return false;
        if (filters.level !== 'Todos' && c.level !== filters.level) return false;
        if (filters.instructor !== 'Todos' && c.instructorName !== filters.instructor) return false;
        if (filters.day !== 'Todos') {
            const days = c.scheduleTemplate?.daysOfWeek || c.scheduleTemplate?.days || [];
            if (!days.some((d: string) => d.toLowerCase().includes(filters.day.toLowerCase()))) return false;
        }
        return true;
    });

    const handleOpenCreate = () => {
        setScheduleToEdit(null);
        setIsCreateModalOpen(true);
    };

    const handleEditSchedule = (schedule: ClassGroup) => {
        setScheduleToEdit(schedule);
        setIsCreateModalOpen(true);
    };

    const handleDeleteSchedule = async (schedule: ClassGroup) => {
        const confirm = await Swal.fire({
            title: '¿Eliminar este horario?',
            text: `Se eliminará "${schedule.name}".`,
            icon: 'warning',
            showCancelButton: true,
            confirmButtonText: 'Sí, eliminar',
            cancelButtonText: 'Cancelar',
            confirmButtonColor: '#374151',
        });
        if (!confirm.isConfirmed) return;

        try {
            await classesService.delete(schedule.id);
            Swal.fire({
                icon: 'success',
                title: 'Horario eliminado',
                timer: 1300,
                showConfirmButton: false,
            });
            fetchClasses();
        } catch (error: any) {
            Swal.fire('Error', error?.response?.data?.message || 'No se pudo eliminar el horario.', 'error');
        }
    };

    const handlePrintPdf = async () => {
        const list = activeTab === 'calendario' ? classes : filteredClasses;
        if (list.length === 0) {
            Swal.fire('Sin datos', 'No hay horarios para imprimir.', 'info');
            return;
        }

        const result = await Swal.fire({
            title: 'Imprimir Horarios (PDF)',
            text: 'Elige el formato que deseas generar en A4 horizontal:',
            icon: 'question',
            showCancelButton: true,
            showDenyButton: true,
            confirmButtonText: 'Cartelera Semanal',
            denyButtonText: 'Tabla Cronológica',
            cancelButtonText: 'Cancelar',
            confirmButtonColor: '#9f121f',
            denyButtonColor: '#1f2937',
        });

        let mode: SchedulePdfMode | null = null;
        if (result.isConfirmed) mode = 'weekly';
        else if (result.isDenied) mode = 'table';
        if (!mode) return;

        generateSchedulesPdf({
            schedules: list,
            mode,
            clubName,
            filters: activeTab === 'calendario' ? undefined : filters,
        });
    };

    return (
        <TopNavLayout>
            <div className="flex flex-col min-h-[calc(100vh-120px)] bg-transparent">
                {/* Main Header */}
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
                    <div>
                        <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight flex items-center gap-3">
                            <span className="w-1.5 h-7 rounded-full bg-gradient-to-b from-[var(--theme-primary)] to-[var(--theme-gold)]" />
                            <span>Horarios</span>
                        </h1>
                        <p className="text-sm text-gray-500 mt-1">Crea y administra los horarios de entrenamiento del club.</p>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                        <button
                            onClick={handlePrintPdf}
                            className="bg-white border border-gray-200 hover:border-[var(--theme-gold)]/70 hover:bg-amber-50/30 text-gray-700 px-4 py-2.5 rounded-xl flex items-center gap-2 text-sm font-semibold transition-all shadow-sm"
                        >
                            <FiPrinter className="text-[var(--theme-primary)]" />
                            <span>Imprimir PDF</span>
                        </button>

                        <button
                            onClick={handleOpenCreate}
                            className="bg-gradient-to-r from-[var(--theme-primary)] to-[var(--theme-primary-dark)] hover:brightness-110 text-white px-5 py-2.5 rounded-xl flex items-center gap-2 text-sm font-bold shadow-sm transition-all"
                        >
                            <FiPlus className="text-lg" />
                            <span>Nuevo Horario</span>
                        </button>
                    </div>
                </div>

                {/* Sub Navigation */}
                <ClassSubNav activeTab={activeTab} setActiveTab={setActiveTab} />

                {/* Content Area */}
                <div className={`flex-1 ${activeTab === 'calendario' ? 'pb-2' : 'pb-10'}`}>
                    {activeTab === 'todas' && (
                        <>
                            {isLoading ? (
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 mb-6">
                                    {[1, 2, 3, 4].map((i) => <SkeletonMetricCard key={i} />)}
                                </div>
                            ) : (
                                <ClassesMetrics classes={filteredClasses} />
                            )}
                            <div className="mb-6">
                                <ClassesFilterBar
                                    filters={filters}
                                    onFilterChange={setFilters}
                                    instructors={uniqueInstructors}
                                />
                            </div>
                            <SchedulesCardGrid
                                schedules={filteredClasses}
                                isLoading={isLoading}
                                onEdit={handleEditSchedule}
                                onDelete={handleDeleteSchedule}
                                onCreateNew={handleOpenCreate}
                            />
                        </>
                    )}
                    {activeTab === 'calendario' && <ClassesCalendarView classes={classes} />}
                </div>

                <ClassFormModal
                    isOpen={isCreateModalOpen}
                    onClose={() => {
                        setIsCreateModalOpen(false);
                        setScheduleToEdit(null);
                    }}
                    onSave={fetchClasses}
                    scheduleToEdit={scheduleToEdit}
                />
            </div>
        </TopNavLayout>
    );
};

export default ClassesDashboard;
