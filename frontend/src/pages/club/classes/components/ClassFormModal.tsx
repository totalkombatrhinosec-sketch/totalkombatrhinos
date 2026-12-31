import React, { useState, useEffect } from 'react';
import { FiX, FiClock, FiUsers, FiMapPin, FiAward } from 'react-icons/fi';
import { classesService, type ClassGroup } from '../../../../services/classes.service';
import { taekwondoService, Instructor } from '../../../../services/taekwondo.service';
import { settingsService } from '../../../../services/settings.service';
import Swal from 'sweetalert2';
import { PremiumSelect } from '../../../../components/ui/PremiumSelect';

interface ClassFormModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSave?: () => void;
    scheduleToEdit?: ClassGroup | null;
}

const WEEK_DAYS = [
    { value: 'Lunes', label: 'Lun' },
    { value: 'Martes', label: 'Mar' },
    { value: 'Miércoles', label: 'Mié' },
    { value: 'Jueves', label: 'Jue' },
    { value: 'Viernes', label: 'Vie' },
    { value: 'Sábado', label: 'Sáb' },
    { value: 'Domingo', label: 'Dom' },
];

const INPUT_CLASS =
    'w-full px-3.5 py-2.5 text-sm text-gray-900 bg-gray-50 border border-gray-200 rounded-xl placeholder:text-gray-400 focus:bg-white focus:border-[var(--theme-primary)] focus:ring-2 focus:ring-[var(--theme-primary)]/15 outline-none transition-all';

export const ClassFormModal: React.FC<ClassFormModalProps> = ({ isOpen, onClose, onSave, scheduleToEdit }) => {
    const [name, setName] = useState('');
    const [level, setLevel] = useState('Novato');
    const [daysOfWeek, setDaysOfWeek] = useState<string[]>(['Lunes', 'Miércoles', 'Viernes']);
    const [startTime, setStartTime] = useState('18:00');
    const [endTime, setEndTime] = useState('19:30');
    const [instructorName, setInstructorName] = useState('');
    const [instructorDegree, setInstructorDegree] = useState('');
    const [capacity, setCapacity] = useState(20);
    const [location, setLocation] = useState('Dojo Central');
    const [instructors, setInstructors] = useState<Instructor[]>([]);
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        if (!isOpen) return;

        if (scheduleToEdit) {
            const tpl: any = scheduleToEdit.scheduleTemplate;
            const rawDays: string[] = tpl?.daysOfWeek
                ? (Array.isArray(tpl.daysOfWeek) ? tpl.daysOfWeek : String(tpl.daysOfWeek).split(',').map((d: string) => d.trim()).filter(Boolean))
                : Array.isArray((scheduleToEdit as any).schedules)
                    ? Array.from(new Set((scheduleToEdit as any).schedules.map((s: any) => s.dayOfWeek).filter(Boolean)))
                    : [];

            setName(scheduleToEdit.name || '');
            setLevel(scheduleToEdit.level || 'Novato');
            setDaysOfWeek(rawDays.length > 0 ? rawDays : ['Lunes', 'Miércoles', 'Viernes']);
            setStartTime(tpl?.startTime ? String(tpl.startTime).slice(0, 5) : '18:00');
            setEndTime(tpl?.endTime ? String(tpl.endTime).slice(0, 5) : '19:30');
            setInstructorName(scheduleToEdit.instructorName || '');
            setInstructorDegree(scheduleToEdit.instructorDegree || '');
            setCapacity(scheduleToEdit.capacity || 20);
            setLocation(scheduleToEdit.location || 'Dojo Central');
        } else {
            setName('');
            setLevel('Novato');
            setDaysOfWeek(['Lunes', 'Miércoles', 'Viernes']);
            setStartTime('18:00');
            setEndTime('19:30');
            setCapacity(20);
            setLocation('Dojo Central');
        }

        Promise.allSettled([
            taekwondoService.getInstructors(),
            settingsService.getStaff(),
        ]).then(([tkdRes, staffRes]) => {
            const merged = new Map<string, Instructor>();

            if (tkdRes.status === 'fulfilled') {
                (tkdRes.value?.data || []).forEach((inst: any) => {
                    if (inst?.name && (!inst.status || inst.status.toLowerCase() !== 'inactivo')) {
                        merged.set(inst.name.trim().toLowerCase(), {
                            id: inst.id,
                            name: inst.name.trim(),
                            degree: inst.degree || '',
                            photo: inst.photo || '',
                            status: inst.status || 'Activo',
                        });
                    }
                });
            }

            if (staffRes.status === 'fulfilled') {
                const rawStaff = Array.isArray(staffRes.value)
                    ? staffRes.value
                    : ((staffRes.value as any)?.data || []);
                rawStaff.forEach((u: any) => {
                    if (u.role === 'INSTRUCTOR' || u.role === 'CLUB_OWNER' || u.role === 'CLUB_ADMIN') {
                        const fullName = `${u.firstName || ''} ${u.lastName || ''}`.trim();
                        if (fullName && !merged.has(fullName.toLowerCase())) {
                            const roleLabel =
                                u.role === 'CLUB_OWNER' ? 'Dueño del Club' :
                                u.role === 'CLUB_ADMIN' ? 'Administrador' :
                                'Instructor';
                            merged.set(fullName.toLowerCase(), {
                                id: u.id,
                                name: fullName,
                                degree: roleLabel,
                                photo: u.profileImage || '',
                                status: 'Activo',
                            });
                        }
                    }
                });
            }

            const list = Array.from(merged.values());
            setInstructors(list);
            if (!scheduleToEdit && list.length > 0) {
                setInstructorName(list[0].name);
                setInstructorDegree(list[0].degree);
            }
        });
    }, [isOpen, scheduleToEdit]);

    if (!isOpen) return null;

    const toggleDay = (day: string) => {
        setDaysOfWeek(prev =>
            prev.includes(day) ? prev.filter(d => d !== day) : [...prev, day]
        );
    };

    const handleInstructorChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const selected = instructors.find(i => i.name === e.target.value);
        if (selected) {
            setInstructorName(selected.name);
            setInstructorDegree(selected.degree);
        } else {
            setInstructorName(e.target.value);
            setInstructorDegree('');
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!name.trim()) {
            Swal.fire('Error', 'El nombre del horario es obligatorio.', 'error');
            return;
        }
        if (daysOfWeek.length === 0) {
            Swal.fire('Error', 'Selecciona al menos un día de la semana.', 'error');
            return;
        }
        if (!startTime || !endTime || startTime >= endTime) {
            Swal.fire('Error', 'La hora de fin debe ser posterior a la hora de inicio.', 'error');
            return;
        }

        setIsSubmitting(true);
        try {
            const payload = {
                name: name.trim(),
                level,
                beltColor: level,
                instructorName,
                instructorDegree,
                capacity: Number(capacity) || 20,
                location: location.trim() || 'Dojo Central',
                daysOfWeek,
                startTime,
                endTime,
            };

            if (scheduleToEdit) {
                await classesService.update(scheduleToEdit.id, payload);
                Swal.fire({
                    icon: 'success',
                    title: '¡Horario actualizado!',
                    timer: 1400,
                    showConfirmButton: false,
                });
            } else {
                await classesService.create(payload);
                Swal.fire({
                    icon: 'success',
                    title: '¡Horario creado!',
                    text: 'Ya está disponible en Calendario, Alumnos y Asistencia.',
                    timer: 1500,
                    showConfirmButton: false,
                });
            }
            onSave?.();
            onClose();
        } catch (error: any) {
            Swal.fire('Error', error?.response?.data?.message || 'No se pudo guardar el horario.', 'error');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div
            className="fixed inset-0 z-[999] flex items-center justify-center p-4 bg-gray-900/40 backdrop-blur-sm"
            onClick={(e) => {
                if (e.target === e.currentTarget) onClose();
            }}
        >
            <div className="bg-white w-full max-w-xl max-h-[90vh] rounded-2xl shadow-2xl flex flex-col overflow-hidden relative border border-gray-100">
                <span
                    className="pointer-events-none absolute top-0 left-0 right-0 h-[3px] bg-gradient-to-r from-[var(--theme-primary)] via-[var(--theme-gold)] to-transparent z-20"
                    aria-hidden="true"
                />

                {/* Header */}
                <div className="flex items-center justify-between px-6 py-5 border-b border-gray-100 bg-white shrink-0">
                    <div className="flex items-center gap-2.5">
                        <span className="w-1 h-5 rounded-full bg-[var(--theme-primary)]" />
                        <div>
                            <h2 className="text-lg font-extrabold text-gray-900 leading-tight">
                                {scheduleToEdit ? 'Editar Horario' : 'Nuevo Horario'}
                            </h2>
                            <p className="text-xs text-gray-500 mt-0.5">
                                {scheduleToEdit
                                    ? 'Modifica los días, horas, nivel o cupos de este horario.'
                                    : 'Define el nombre, días, horas y cupos en un solo paso.'}
                            </p>
                        </div>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        className="p-2 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded-full transition-colors"
                    >
                        <FiX className="text-xl" />
                    </button>
                </div>

                {/* Body */}
                <form id="create-schedule-form" onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-5 bg-gray-50/40">
                    {/* Nombre y Nivel */}
                    <section className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm space-y-4">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                            <div>
                                <label className="block text-xs font-semibold text-gray-700 mb-1.5">Nombre del Horario *</label>
                                <input
                                    type="text"
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    required
                                    placeholder="Ej. Adultos Noche"
                                    className={INPUT_CLASS}
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-semibold text-gray-700 mb-1.5 flex items-center gap-1">
                                    <FiAward className="text-[var(--theme-primary)]" /> Nivel
                                </label>
                                <PremiumSelect
                                    value={level}
                                    onChange={(e) => setLevel(e.target.value)}
                                    className="w-full px-3.5 py-2.5 text-sm text-gray-900 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:border-[var(--theme-primary)] focus:ring-2 focus:ring-[var(--theme-primary)]/15 outline-none"
                                >
                                    <option value="Novato">Novato</option>
                                    <option value="Intermedio">Intermedio</option>
                                    <option value="Avanzado">Avanzado</option>
                                </PremiumSelect>
                            </div>
                        </div>

                        {/* Días */}
                        <div>
                            <label className="block text-xs font-semibold text-gray-700 mb-2">Días de entrenamiento *</label>
                            <div className="flex flex-wrap gap-2">
                                {WEEK_DAYS.map((d) => {
                                    const active = daysOfWeek.includes(d.value);
                                    return (
                                        <button
                                            key={d.value}
                                            type="button"
                                            onClick={() => toggleDay(d.value)}
                                            className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition-all ${
                                                active
                                                    ? 'bg-gradient-to-r from-[var(--theme-primary)] to-[var(--theme-primary-dark)] text-white border-transparent shadow-sm'
                                                    : 'bg-gray-50 border-gray-200 text-gray-600 hover:bg-white hover:border-gray-300'
                                            }`}
                                        >
                                            {d.label}
                                        </button>
                                    );
                                })}
                            </div>
                        </div>

                        {/* Horas */}
                        <div className="grid grid-cols-2 gap-3.5">
                            <div>
                                <label className="block text-xs font-semibold text-gray-700 mb-1.5 flex items-center gap-1">
                                    <FiClock className="text-[var(--theme-primary)]" /> Hora de inicio *
                                </label>
                                <input
                                    type="time"
                                    value={startTime}
                                    onChange={(e) => setStartTime(e.target.value)}
                                    required
                                    className={INPUT_CLASS}
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-semibold text-gray-700 mb-1.5 flex items-center gap-1">
                                    <FiClock className="text-[var(--theme-primary)]" /> Hora de fin *
                                </label>
                                <input
                                    type="time"
                                    value={endTime}
                                    onChange={(e) => setEndTime(e.target.value)}
                                    required
                                    className={INPUT_CLASS}
                                />
                            </div>
                        </div>
                    </section>

                    {/* Logística */}
                    <section className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm space-y-4">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                            <div>
                                <label className="block text-xs font-semibold text-gray-700 mb-1.5">Instructor</label>
                                <PremiumSelect
                                    value={instructorName}
                                    onChange={handleInstructorChange}
                                    className="w-full px-3.5 py-2.5 text-sm text-gray-900 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:border-[var(--theme-primary)] focus:ring-2 focus:ring-[var(--theme-primary)]/15 outline-none"
                                >
                                    {instructors.length === 0 ? (
                                        <option value="">Sin instructores creados</option>
                                    ) : (
                                        <>
                                            <option value="">Seleccionar instructor...</option>
                                            {instructors.map((inst) => (
                                                <option key={inst.id || inst.name} value={inst.name}>
                                                    {inst.name}{inst.degree ? ` (${inst.degree})` : ''}
                                                </option>
                                            ))}
                                            {instructorName && !instructors.some((i) => i.name === instructorName) && (
                                                <option value={instructorName}>{instructorName}</option>
                                            )}
                                        </>
                                    )}
                                </PremiumSelect>
                                {instructors.length === 0 && (
                                    <p className="text-[11px] text-amber-700 mt-1">
                                        Crea un instructor en Taekwondo o Configuración → Equipo.
                                    </p>
                                )}
                            </div>
                            <div>
                                <label className="block text-xs font-semibold text-gray-700 mb-1.5 flex items-center gap-1">
                                    <FiUsers className="text-[var(--theme-primary)]" /> Cupos máximos
                                </label>
                                <input
                                    type="number"
                                    min={1}
                                    value={capacity}
                                    onChange={(e) => setCapacity(Number(e.target.value) || 1)}
                                    className={INPUT_CLASS}
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-xs font-semibold text-gray-700 mb-1.5 flex items-center gap-1">
                                <FiMapPin className="text-[var(--theme-primary)]" /> Ubicación / Área
                            </label>
                            <input
                                type="text"
                                value={location}
                                onChange={(e) => setLocation(e.target.value)}
                                placeholder="Dojo Central"
                                className={INPUT_CLASS}
                            />
                        </div>
                    </section>
                </form>

                {/* Footer */}
                <div className="px-6 py-4 border-t border-gray-100 bg-white flex justify-end gap-3 shrink-0">
                    <button
                        type="button"
                        onClick={onClose}
                        disabled={isSubmitting}
                        className="px-5 py-2.5 rounded-xl text-sm font-semibold text-gray-500 hover:bg-gray-100 transition-colors"
                    >
                        Cancelar
                    </button>
                    <button
                        type="submit"
                        form="create-schedule-form"
                        disabled={isSubmitting}
                        className="px-6 py-2.5 rounded-xl text-sm font-bold text-white bg-gradient-to-r from-[var(--theme-primary)] to-[var(--theme-primary-dark)] hover:brightness-110 shadow-sm transition-all disabled:opacity-50"
                    >
                        {isSubmitting ? 'Guardando...' : (scheduleToEdit ? 'Guardar Cambios' : 'Guardar Horario')}
                    </button>
                </div>
            </div>
        </div>
    );
};
