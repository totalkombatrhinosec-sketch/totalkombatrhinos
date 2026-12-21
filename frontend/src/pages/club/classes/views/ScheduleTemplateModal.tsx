import React, { useState, useEffect } from 'react';
import { FiX } from 'react-icons/fi';
import { schedulesService, ScheduleTemplate } from '../../../../services/schedules.service';
import Swal from 'sweetalert2';

interface Props {
    isOpen: boolean;
    onClose: () => void;
    onSave: () => void;
    template: ScheduleTemplate | null;
}

const DAYS_OF_WEEK = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];

export const ScheduleTemplateModal: React.FC<Props> = ({ isOpen, onClose, onSave, template }) => {
    const [name, setName] = useState('');
    const [days, setDays] = useState<string[]>([]);
    const [startTime, setStartTime] = useState('17:00');
    const [endTime, setEndTime] = useState('18:00');
    const [isSaving, setIsSaving] = useState(false);

    useEffect(() => {
        if (template) {
            setName(template.name);
            setDays(template.daysOfWeek || []);
            setStartTime(template.startTime.slice(0, 5));
            setEndTime(template.endTime.slice(0, 5));
        } else {
            setName('');
            setDays([]);
            setStartTime('17:00');
            setEndTime('18:00');
        }
    }, [template, isOpen]);

    if (!isOpen) return null;

    const toggleDay = (day: string) => {
        if (days.includes(day)) {
            setDays(days.filter(d => d !== day));
        } else {
            setDays([...days, day]);
        }
    };

    const handleSave = async () => {
        if (!name || days.length === 0 || !startTime || !endTime) {
            Swal.fire('Atención', 'Por favor completa todos los campos requeridos', 'warning');
            return;
        }

        setIsSaving(true);
        try {
            const payload = { name, daysOfWeek: days, startTime, endTime };
            if (template) {
                await schedulesService.update(template.id, payload);
                Swal.fire('Éxito', 'Plantilla actualizada', 'success');
            } else {
                await schedulesService.create(payload);
                Swal.fire('Éxito', 'Plantilla creada', 'success');
            }
            onSave();
            onClose();
        } catch (error: any) {
            Swal.fire('Error', error.response?.data?.message || 'Error al guardar la plantilla', 'error');
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/50 backdrop-blur-sm">
            <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden animate-fade-in">
                <div className="p-5 border-b border-gray-100 flex justify-between items-center">
                    <div>
                        <h2 className="text-xl font-bold text-gray-800">{template ? 'Editar Plantilla' : 'Nueva Plantilla de Horario'}</h2>
                        <p className="text-sm text-gray-500">Configura días y horas reutilizables.</p>
                    </div>
                    <button onClick={onClose} className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-full transition-colors">
                        <FiX className="text-xl" />
                    </button>
                </div>

                <div className="p-6 space-y-5">
                    <div>
                        <label className="block text-sm font-bold text-gray-700 mb-1">Nombre de la Plantilla <span className="text-red-500">*</span></label>
                        <input 
                            type="text" 
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="Ej. Tardes L-M-V"
                            className="w-full p-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 outline-none transition-all text-sm"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-bold text-gray-700 mb-2">Días de entrenamiento <span className="text-red-500">*</span></label>
                        <div className="flex flex-wrap gap-2">
                            {DAYS_OF_WEEK.map(day => (
                                <button
                                    key={day}
                                    type="button"
                                    onClick={() => toggleDay(day)}
                                    className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all border ${
                                        days.includes(day)
                                            ? 'bg-[var(--theme-primary)] text-white border-[var(--theme-primary)] shadow-sm'
                                            : 'bg-white text-gray-600 border-gray-200 hover:border-red-300 hover:bg-red-50'
                                    }`}
                                >
                                    {day.slice(0, 3)}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-bold text-gray-700 mb-1">Hora Inicio <span className="text-red-500">*</span></label>
                            <input 
                                type="time" 
                                value={startTime}
                                onChange={(e) => setStartTime(e.target.value)}
                                className="w-full p-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 outline-none transition-all text-sm"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-bold text-gray-700 mb-1">Hora Fin <span className="text-red-500">*</span></label>
                            <input 
                                type="time" 
                                value={endTime}
                                onChange={(e) => setEndTime(e.target.value)}
                                className="w-full p-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 outline-none transition-all text-sm"
                            />
                        </div>
                    </div>
                </div>

                <div className="p-5 border-t border-gray-100 flex justify-end gap-3 bg-gray-50">
                    <button 
                        onClick={onClose}
                        className="px-5 py-2.5 text-sm font-bold text-gray-600 bg-white border border-gray-300 rounded-xl hover:bg-gray-50 transition-colors"
                    >
                        Cancelar
                    </button>
                    <button 
                        onClick={handleSave}
                        disabled={isSaving}
                        className="px-6 py-2.5 text-sm font-bold text-white bg-[var(--theme-primary)] rounded-xl shadow-md hover:bg-[var(--theme-primary-dark)] transition-all disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center min-w-[120px]"
                    >
                        {isSaving ? (
                            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                        ) : (
                            template ? 'Guardar Cambios' : 'Crear Plantilla'
                        )}
                    </button>
                </div>
            </div>
        </div>
    );
};
