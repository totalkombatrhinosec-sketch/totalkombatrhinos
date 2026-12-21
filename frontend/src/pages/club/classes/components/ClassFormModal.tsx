import React, { useState, useEffect } from 'react';
import { FiX, FiInfo, FiClock, FiMapPin, FiUsers, FiAward } from 'react-icons/fi';
import { classesService, ClassGroup } from '../../../../services/classes.service';
import { beltsService, Belt } from '../../../../services/belts.service';
import { taekwondoService, Instructor } from '../../../../services/taekwondo.service';
import { schedulesService, ScheduleTemplate } from '../../../../services/schedules.service';
import Swal from 'sweetalert2';
import { PremiumSelect } from '../../../../components/ui/PremiumSelect';

interface ClassFormModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSave?: () => void;
}

export const ClassFormModal: React.FC<ClassFormModalProps> = ({ isOpen, onClose, onSave }) => {
    
    const [name, setName] = useState('');
    const [subtitle, setSubtitle] = useState('');
    const [level, setLevel] = useState('Principiantes');
    
    // Select multiple belts, storing them in an array
    const [selectedBelts, setSelectedBelts] = useState<string[]>(['Todos']);
    
    // Instead of free-text instructor, we store the selected instructor's name (and degree automatically).
    const [instructorName, setInstructorName] = useState('');
    const [instructorDegree, setInstructorDegree] = useState('');
    
    const [capacity, setCapacity] = useState(20);
    const [location, setLocation] = useState('Dojo Central');
    const [status, setStatus] = useState('Activa');
    const [scheduleTemplateId, setScheduleTemplateId] = useState('');

    // Data from APIs
    const [belts, setBelts] = useState<Belt[]>([]);
    const [instructors, setInstructors] = useState<Instructor[]>([]);
    const [templates, setTemplates] = useState<ScheduleTemplate[]>([]);

    useEffect(() => {
        if (isOpen) {
            // Resetear el formulario al abrir el modal
            setName('');
            setSubtitle('');
            setLevel('Principiantes');
            setSelectedBelts(['Todos']);
            setCapacity(20);
            setStatus('Activa');
            
            beltsService.getAll().then(res => setBelts(res.data)).catch(console.error);
            taekwondoService.getInstructors().then(res => {
                setInstructors(res.data);
                if (res.data.length > 0 && !instructorName) {
                    setInstructorName(res.data[0].name);
                    setInstructorDegree(res.data[0].degree);
                }
            }).catch(console.error);
            schedulesService.getAll().then(res => {
                setTemplates(res.data.data || []);
                if (res.data.data?.length > 0) {
                    setScheduleTemplateId(res.data.data[0].id);
                }
            }).catch(console.error);
        }
    }, [isOpen]);

    const handleInstructorChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const selected = instructors.find(i => i.name === e.target.value);
        if (selected) {
            setInstructorName(selected.name);
            setInstructorDegree(selected.degree);
        }
    };

    const [isSubmitting, setIsSubmitting] = useState(false);
    
    if (!isOpen) return null;

    const handleSubmit = async () => {
        if (!name) {
            Swal.fire('Error', 'El nombre de la clase es obligatorio', 'error');
            return;
        }
        
        const payload: Partial<ClassGroup> = {
            name,
            subtitle,
            level,
            beltColor: selectedBelts.join(', '),
            instructorName,
            instructorDegree,
            capacity: Number(capacity),
            location,
            status,
            scheduleTemplateId: scheduleTemplateId || undefined
        };

        setIsSubmitting(true);
        try {
            await classesService.create(payload);
            Swal.fire('Éxito', 'Clase creada correctamente', 'success');
            if (onSave) onSave();
            onClose();
        } catch (error) {
            console.error(error);
            Swal.fire('Error', 'No se pudo crear la clase', 'error');
        } finally {
            setIsSubmitting(false);
        }
    };

    const selectedTemplateInfo = templates.find(t => t.id === scheduleTemplateId);

    return (
        <div className="fixed inset-0 z-[999] flex justify-end bg-gray-900/40 backdrop-blur-sm transition-all duration-300">
            {/* Modal Container - Offcanvas style on the right */}
            <div className="bg-white w-full max-w-3xl h-full shadow-2xl flex flex-col animate-slide-in-right overflow-hidden relative">
                
                {/* Header */}
                <div className="flex items-center justify-between px-8 py-6 border-b border-gray-100 bg-white z-10 sticky top-0">
                    <div>
                        <h2 className="text-2xl font-bold text-gray-900">Crear Nueva Clase</h2>
                        <p className="text-sm text-gray-500 mt-1">Configura el entrenamiento, horarios y cupos.</p>
                    </div>
                    <button 
                        onClick={onClose}
                        className="p-2 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded-full transition-colors"
                    >
                        <FiX className="text-2xl" />
                    </button>
                </div>

                {/* Body - Scrollable */}
                <div className="flex-1 overflow-y-auto p-8 space-y-10 hide-scrollbar bg-gray-50/30">
                    
                    {/* 1. Información Básica */}
                    <section className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
                        <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
                            <FiInfo className="text-[var(--theme-primary)]" /> Información Básica
                        </h3>
                        
                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-1">Nombre de la clase *</label>
                                <input type="text" value={name} onChange={e => setName(e.target.value)} placeholder="Ej. Principiantes A" className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:border-[var(--theme-primary)] focus:ring-2 focus:ring-[var(--theme-primary)]/20 outline-none transition-all" />
                            </div>
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-1">Descripción corta / Subtítulo</label>
                                <textarea rows={2} value={subtitle} onChange={e => setSubtitle(e.target.value)} placeholder="Breve descripción del entrenamiento..." className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:border-[var(--theme-primary)] focus:ring-2 focus:ring-[var(--theme-primary)]/20 outline-none transition-all resize-none"></textarea>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-1">Nivel</label>
                                    <PremiumSelect value={level} onChange={e => setLevel(e.target.value)} className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:border-[var(--theme-primary)] focus:ring-2 focus:ring-[var(--theme-primary)]/20 outline-none transition-all appearance-none">
                                        <option>Principiantes</option>
                                        <option>Intermedios</option>
                                        <option>Avanzados</option>
                                        <option>Competición</option>
                                    </PremiumSelect>
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-1">Estado</label>
                                    <PremiumSelect value={status} onChange={e => setStatus(e.target.value)} className="w-full p-3 bg-green-50 text-green-700 border border-green-200 rounded-xl outline-none font-medium appearance-none">
                                        <option>Activa</option>
                                        <option>Inactiva / Oculta</option>
                                    </PremiumSelect>
                                </div>
                            </div>
                        </div>
                    </section>

                    {/* 2. Niveles y Cinturones */}
                    <section className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
                        <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
                            <FiAward className="text-[var(--theme-primary)]" /> Cinturones Admitidos
                        </h3>
                        
                        <div className="flex flex-wrap gap-2">
                            <button
                                type="button"
                                onClick={() => setSelectedBelts(['Todos'])}
                                className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all ${selectedBelts.includes('Todos') ? 'bg-[var(--theme-primary)] text-white shadow-md shadow-red-600/20' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
                            >
                                Todos los cinturones
                            </button>
                            {belts.map(b => (
                                <button
                                    key={b.id}
                                    type="button"
                                    onClick={() => {
                                        let newBelts = [...selectedBelts];
                                        if (newBelts.includes('Todos')) {
                                            newBelts = [];
                                        }
                                        if (newBelts.includes(b.name)) {
                                            newBelts = newBelts.filter(belt => belt !== b.name);
                                            if (newBelts.length === 0) newBelts = ['Todos'];
                                        } else {
                                            newBelts.push(b.name);
                                        }
                                        setSelectedBelts(newBelts);
                                    }}
                                    className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all ${selectedBelts.includes(b.name) ? 'bg-[var(--theme-primary)] text-white shadow-md shadow-red-600/20' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
                                >
                                    {b.name}
                                </button>
                            ))}
                        </div>
                    </section>

                    {/* 3. Instructores */}
                    <section className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
                        <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
                            <FiUsers className="text-[var(--theme-primary)]" /> Instructores
                        </h3>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-1">Instructor Principal *</label>
                                {instructors.length > 0 ? (
                                    <PremiumSelect value={instructorName} onChange={handleInstructorChange} className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:border-[var(--theme-primary)] focus:ring-2 focus:ring-[var(--theme-primary)]/20 outline-none transition-all appearance-none">
                                        {instructors.map(inst => (
                                            <option key={inst.id} value={inst.name}>{inst.name}</option>
                                        ))}
                                    </PremiumSelect>
                                ) : (
                                    <input type="text" disabled value="Sin instructores (Crea en Taekwondo > Instructores)" className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl text-gray-500 outline-none" />
                                )}
                            </div>
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-1">Grado Instructor</label>
                                <input type="text" disabled value={instructorDegree} placeholder="Se autocompleta" className="w-full p-3 bg-gray-100 border border-gray-200 rounded-xl outline-none text-gray-500 font-medium" />
                            </div>
                        </div>
                    </section>

                    {/* 4. Horario Semanal */}
                    <section className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
                        <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
                            <FiClock className="text-[var(--theme-primary)]" /> Plantilla de Horario
                        </h3>
                        
                        <div className="mb-5">
                            <label className="block text-sm font-semibold text-gray-700 mb-2">Seleccionar Horario</label>
                            {templates.length > 0 ? (
                                <PremiumSelect 
                                    value={scheduleTemplateId} 
                                    onChange={e => setScheduleTemplateId(e.target.value)} 
                                    className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:border-[var(--theme-primary)] focus:ring-2 focus:ring-[var(--theme-primary)]/20 outline-none transition-all appearance-none"
                                >
                                    {templates.map(t => (
                                        <option key={t.id} value={t.id}>{t.name}</option>
                                    ))}
                                </PremiumSelect>
                            ) : (
                                <div className="p-4 bg-red-50 text-[var(--theme-primary)] rounded-xl text-sm">
                                    No hay plantillas de horarios creadas. Puedes crear una desde la pestaña "Horarios".
                                </div>
                            )}
                        </div>

                        {selectedTemplateInfo && (
                            <div className="p-4 bg-gray-50 border border-gray-200 rounded-xl space-y-2">
                                <div className="flex text-sm">
                                    <span className="font-bold text-gray-600 w-20">Días:</span>
                                    <span className="text-gray-800">{selectedTemplateInfo.daysOfWeek.join(', ')}</span>
                                </div>
                                <div className="flex text-sm">
                                    <span className="font-bold text-gray-600 w-20">Horario:</span>
                                    <span className="text-gray-800">
                                        {selectedTemplateInfo.startTime.slice(0,5)} - {selectedTemplateInfo.endTime.slice(0,5)}
                                    </span>
                                </div>
                            </div>
                        )}
                    </section>

                    {/* 5. Capacidad */}
                    <section className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
                        <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
                            <FiUsers className="text-[var(--theme-primary)]" /> Capacidad
                        </h3>
                        
                        <div className="mb-4">
                            <label className="block text-sm font-semibold text-gray-700 mb-1">Capacidad Máxima</label>
                            <input type="number" value={capacity} onChange={e => setCapacity(Number(e.target.value))} className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:border-[var(--theme-primary)] focus:ring-2 focus:ring-[var(--theme-primary)]/20 outline-none transition-all" />
                        </div>
                    </section>
                    
                    {/* Padding bottom para el scroll */}
                    <div className="h-10"></div>
                </div>

                {/* Footer / Actions */}
                <div className="p-6 border-t border-gray-100 bg-white flex justify-end gap-3 z-10 sticky bottom-0">
                    <button 
                        onClick={onClose}
                        className="px-6 py-2.5 rounded-xl font-bold text-gray-500 hover:bg-gray-100 transition-colors"
                    >
                        Cancelar
                    </button>
                    <button 
                        onClick={handleSubmit}
                        disabled={isSubmitting}
                        className="px-8 py-2.5 rounded-xl font-bold text-white bg-[var(--theme-primary)] hover:bg-[var(--theme-primary-dark)] shadow-md shadow-red-600/20 transition-all disabled:opacity-50"
                    >
                        {isSubmitting ? 'Creando...' : 'Crear Clase'}
                    </button>
                </div>
                
            </div>
            
            {/* Some minimal inline CSS for the toggle since we are restricted with tailwind plugins */}
            <style>{`
                .toggle-checkbox:checked {
                    right: 0;
                    border-color: #e11d2a;
                }
                .toggle-checkbox:checked + .toggle-label {
                    background-color: #e11d2a;
                }
                .toggle-checkbox {
                    right: 20px;
                    border-color: #e5e7eb;
                    z-index: 1;
                }
                .toggle-label {
                    background-color: #e5e7eb;
                }
                .animate-slide-in-right {
                    animation: slideInRight 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards;
                }
                @keyframes slideInRight {
                    from { transform: translateX(100%); }
                    to { transform: translateX(0); }
                }
            `}</style>
        </div>
    );
};
