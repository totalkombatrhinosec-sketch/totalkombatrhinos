import React, { useState, useEffect } from 'react';
import { FiPlus, FiClock, FiCalendar, FiTrash2, FiEdit2 } from 'react-icons/fi';
import { schedulesService, ScheduleTemplate } from '../../../../services/schedules.service';
import Swal from 'sweetalert2';
import { ScheduleTemplateModal } from './ScheduleTemplateModal';
import { SkeletonCardGrid } from '../../../../components/ui';

export const ClassesScheduleGrid: React.FC = () => {
    const [templates, setTemplates] = useState<ScheduleTemplate[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingTemplate, setEditingTemplate] = useState<ScheduleTemplate | null>(null);

    const fetchTemplates = async () => {
        setIsLoading(true);
        try {
            const res = await schedulesService.getAll();
            setTemplates(res.data.data || []);
        } catch (error) {
            console.error('Error fetching schedules:', error);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchTemplates();
    }, []);

    const handleDelete = async (id: string) => {
        const result = await Swal.fire({
            title: '¿Eliminar plantilla?',
            text: 'Esta acción no se puede deshacer.',
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#d33',
            cancelButtonColor: '#3085d6',
            confirmButtonText: 'Sí, eliminar',
            cancelButtonText: 'Cancelar'
        });

        if (result.isConfirmed) {
            try {
                await schedulesService.delete(id);
                Swal.fire('Eliminada', 'La plantilla ha sido eliminada.', 'success');
                fetchTemplates();
            } catch (error) {
                Swal.fire('Error', 'No se pudo eliminar la plantilla.', 'error');
            }
        }
    };

    const openEditModal = (template: ScheduleTemplate) => {
        setEditingTemplate(template);
        setIsModalOpen(true);
    };

    const openCreateModal = () => {
        setEditingTemplate(null);
        setIsModalOpen(true);
    };

    return (
        <div className="flex flex-col h-full">
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h2 className="text-xl font-extrabold text-gray-900 flex items-center gap-2">
                        <span className="w-1 h-5 rounded-full bg-[var(--theme-primary)]" />
                        <span>Plantillas de Horarios</span>
                    </h2>
                    <p className="text-sm text-gray-500 mt-0.5">Administra los horarios reutilizables para tus grupos.</p>
                </div>
                <button 
                    onClick={openCreateModal}
                    className="flex items-center gap-2 px-4 py-2.5 text-white bg-gradient-to-r from-[var(--theme-primary)] to-[var(--theme-primary-dark)] hover:brightness-110 rounded-xl shadow-md shadow-red-600/20 text-sm font-bold transition-all"
                >
                    <FiPlus /> Nueva Plantilla
                </button>
            </div>

            {isLoading ? (
                <SkeletonCardGrid count={3} columnsClass="grid-cols-1 md:grid-cols-2 lg:grid-cols-3" cardHeightClass="h-40" />
            ) : templates.length === 0 ? (
                <div className="theme-card-luxury p-10 flex flex-col items-center justify-center text-center">
                    <span className="pointer-events-none absolute top-0 left-0 h-[2.5px] w-28 bg-gradient-to-r from-[var(--theme-primary)] via-[var(--theme-gold)] to-transparent" aria-hidden="true" />
                    <div className="theme-squircle-red w-12 h-12 rounded-xl text-white flex items-center justify-center mb-4 -rotate-3">
                        <FiCalendar className="text-xl" />
                    </div>
                    <h3 className="text-lg font-extrabold text-gray-900 mb-1">No hay plantillas de horarios</h3>
                    <p className="text-gray-500 text-sm max-w-md mb-6">
                        Crea plantillas con días y horas predefinidas para asignarlas fácilmente a tus nuevos grupos de entrenamiento.
                    </p>
                    <button 
                        onClick={openCreateModal}
                        className="flex items-center gap-2 px-5 py-2.5 text-white bg-gradient-to-r from-[var(--theme-primary)] to-[var(--theme-primary-dark)] hover:brightness-110 rounded-xl shadow-md shadow-red-600/20 text-sm font-bold transition-all"
                    >
                        <FiPlus /> Crear mi primera plantilla
                    </button>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {templates.map(template => (
                        <div key={template.id} className="theme-card-luxury p-5 relative group">
                            <span className="pointer-events-none absolute top-0 left-0 h-[2.5px] w-24 bg-gradient-to-r from-[var(--theme-primary)] via-[var(--theme-gold)] to-transparent" aria-hidden="true" />
                            <div className="flex justify-between items-start mb-4">
                                <h3 className="text-lg font-bold text-gray-800 leading-tight">{template.name}</h3>
                                <div className="flex gap-1">
                                    <button onClick={() => openEditModal(template)} className="p-1.5 text-gray-400 hover:text-[var(--theme-primary)] hover:bg-red-50 rounded-lg transition-colors">
                                        <FiEdit2 size={14} />
                                    </button>
                                    <button onClick={() => handleDelete(template.id)} className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors">
                                        <FiTrash2 size={14} />
                                    </button>
                                </div>
                            </div>
                            
                            <div className="space-y-3">
                                <div className="flex items-start gap-2 text-sm text-gray-600">
                                    <FiCalendar className="mt-1 text-[var(--theme-primary)]" />
                                    <div className="flex flex-wrap gap-1">
                                        {template.daysOfWeek.map(day => (
                                            <span key={day} className="bg-gray-100 text-gray-700 px-2 py-0.5 rounded text-xs font-medium">
                                                {day}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                                <div className="flex items-center gap-2 text-sm text-gray-600">
                                    <FiClock className="text-[var(--theme-primary)]" />
                                    <span className="font-medium">
                                        {template.startTime.slice(0,5)} - {template.endTime.slice(0,5)}
                                    </span>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {isModalOpen && (
                <ScheduleTemplateModal 
                    isOpen={isModalOpen}
                    onClose={() => setIsModalOpen(false)}
                    onSave={fetchTemplates}
                    template={editingTemplate}
                />
            )}
        </div>
    );
};
