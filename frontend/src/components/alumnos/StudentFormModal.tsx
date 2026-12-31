import React, { useState, useEffect, useRef } from 'react';
import { FiCamera, FiX, FiCheck, FiClock, FiUsers } from 'react-icons/fi';
import { studentsService } from '../../services/students.service';
import { beltsService, Belt } from '../../services/belts.service';
import { classesService, type ClassGroup } from '../../services/classes.service';
import Swal from 'sweetalert2';
import type { Student } from '../../types/students.types';
import { PremiumSelect } from '../ui/PremiumSelect';
import {
    formatBeltName,
    isPlaceholderEmail,
    sanitizeLocalPhone,
} from '../../utils/formatters';

const API_BASE = (import.meta.env.VITE_API_URL || (import.meta.env.DEV ? 'http://localhost:4000/api' : '/api')).replace(/\/api\/?$/, '');

const resolvePhotoUrl = (url?: string | null): string | null => {
    if (!url) return null;
    if (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('data:') || url.startsWith('blob:')) return url;
    return `${API_BASE}${url.startsWith('/') ? '' : '/'}${url}`;
};

const formatScheduleSummary = (cls: any): string => {
    const tpl = cls?.scheduleTemplate;
    if (tpl) {
        const rawDays: string[] = Array.isArray(tpl.daysOfWeek)
            ? tpl.daysOfWeek
            : typeof tpl.daysOfWeek === 'string'
                ? tpl.daysOfWeek.split(',').map((d: string) => d.trim()).filter(Boolean)
                : [];
        const shortDays = rawDays.map((d) => d.slice(0, 3)).join(', ');
        const start = tpl.startTime ? String(tpl.startTime).slice(0, 5) : '';
        const end = tpl.endTime ? String(tpl.endTime).slice(0, 5) : '';
        const timeRange = start && end ? `${start}–${end}` : '';
        return [shortDays, timeRange].filter(Boolean).join(' · ') || 'Horario asignado';
    }
    if (Array.isArray(cls?.schedules) && cls.schedules.length > 0) {
        const first = cls.schedules[0];
        const days = Array.from(new Set(cls.schedules.map((s: any) => String(s.dayOfWeek || '').slice(0, 3)).filter(Boolean))).join(', ');
        const start = first.startTime ? String(first.startTime).slice(0, 5) : '';
        const end = first.endTime ? String(first.endTime).slice(0, 5) : '';
        return [days, start && end ? `${start}–${end}` : ''].filter(Boolean).join(' · ') || 'Horario asignado';
    }
    return 'Sin horario definido';
};

const INPUT_CLASS =
    'w-full px-3.5 py-2.5 text-sm text-gray-900 bg-gray-50 border border-gray-200 rounded-xl placeholder:text-gray-400 focus:bg-white focus:border-[var(--theme-primary)] focus:ring-2 focus:ring-[var(--theme-primary)]/15 outline-none transition-all';

interface StudentFormModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSuccess: () => void;
    studentToEdit?: Student | null;
}

export const StudentFormModal: React.FC<StudentFormModalProps> = ({ isOpen, onClose, onSuccess, studentToEdit }) => {
    const [isLoading, setIsLoading] = useState(false);
    const [belts, setBelts] = useState<Belt[]>([]);
    const [classes, setClasses] = useState<ClassGroup[]>([]);
    const [loadingClasses, setLoadingClasses] = useState(false);
    const [selectedClassIds, setSelectedClassIds] = useState<string[]>([]);
    const [photoFile, setPhotoFile] = useState<File | null>(null);
    const [photoPreview, setPhotoPreview] = useState<string | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [formData, setFormData] = useState({
        firstName: '',
        lastName: '',
        cedula: '',
        email: '',
        beltLevel: 'Blanco',
        birthDate: '',
        phone: '',
        gender: 'Masculino',
        address: ''
    });

    useEffect(() => {
        if (!isOpen) return;
        const fetchBelts = async () => {
            try {
                const res = await beltsService.getAll();
                const sorted = res.data.sort((a, b) => a.order - b.order);
                setBelts(sorted);
                if (!studentToEdit && sorted.length > 0 && formData.beltLevel === 'Blanco') {
                    setFormData(prev => ({ ...prev, beltLevel: sorted[0].name }));
                }
            } catch (error) {
                console.error('Error fetching belts:', error);
            }
        };
        fetchBelts();

        if (!studentToEdit) {
            setLoadingClasses(true);
            classesService.getAll()
                .then(res => {
                    const active = (res.data || []).filter(
                        (c: any) => !c.status || c.status.toLowerCase() === 'activa' || c.status.toLowerCase() === 'active'
                    );
                    setClasses(active);
                })
                .catch(() => setClasses([]))
                .finally(() => setLoadingClasses(false));
        }
    }, [isOpen, studentToEdit]);

    useEffect(() => {
        setPhotoFile(null);
        setSelectedClassIds([]);
        if (studentToEdit) {
            const existingEmail = studentToEdit.email || studentToEdit.user?.email || '';
            setPhotoPreview(resolvePhotoUrl(studentToEdit.profileImage || studentToEdit.user?.profileImage));
            setFormData({
                firstName: studentToEdit.firstName || studentToEdit.user?.firstName || '',
                lastName: studentToEdit.lastName || studentToEdit.user?.lastName || '',
                cedula: studentToEdit.cedula || '',
                email: isPlaceholderEmail(existingEmail) ? '' : existingEmail,
                beltLevel: formatBeltName(studentToEdit.beltLevel || 'Blanco'),
                birthDate: studentToEdit.birthDate ? new Date(studentToEdit.birthDate).toISOString().split('T')[0] : '',
                phone: sanitizeLocalPhone(studentToEdit.phone),
                gender: studentToEdit.gender || 'Masculino',
                address: studentToEdit.address || ''
            });
        } else {
            setPhotoPreview(null);
            setFormData({
                firstName: '',
                lastName: '',
                cedula: '',
                email: '',
                beltLevel: belts.length > 0 ? formatBeltName(belts[0].name) : 'Blanco',
                birthDate: '',
                phone: '',
                gender: 'Masculino',
                address: ''
            });
        }
    }, [studentToEdit, isOpen, belts]);

    if (!isOpen) return null;

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        if (name === 'phone') {
            setFormData(prev => ({ ...prev, phone: sanitizeLocalPhone(value) }));
            return;
        }
        if (name === 'cedula') {
            setFormData(prev => ({ ...prev, cedula: value.replace(/\D/g, '').slice(0, 10) }));
            return;
        }
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handlePhotoSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        setPhotoFile(file);
        setPhotoPreview(URL.createObjectURL(file));
    };

    const toggleClassSelection = (classId: string) => {
        setSelectedClassIds(prev => (prev[0] === classId ? [] : [classId]));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        try {
            const payload: Record<string, any> = {
                firstName: formData.firstName.trim(),
                lastName: formData.lastName.trim(),
                beltLevel: formatBeltName(formData.beltLevel || 'Blanco'),
                gender: formData.gender,
                address: formData.address.trim() || undefined,
                cedula: formData.cedula.trim() || undefined,
                phone: sanitizeLocalPhone(formData.phone) || undefined,
            };
            if (formData.email.trim()) {
                payload.email = formData.email.trim().toLowerCase();
            }
            if (formData.birthDate) {
                payload.birthDate = formData.birthDate;
            }

            if (studentToEdit) {
                await studentsService.update(studentToEdit.id, payload);
                if (photoFile) {
                    await studentsService.uploadPhoto(studentToEdit.id, photoFile);
                }
                Swal.fire('¡Éxito!', 'Alumno actualizado correctamente', 'success');
            } else {
                const created = await studentsService.create(payload);
                if (created?.id) {
                    if (photoFile) {
                        await studentsService.uploadPhoto(created.id, photoFile);
                    }
                    if (selectedClassIds.length > 0) {
                        await Promise.all(
                            selectedClassIds.map(classGroupId =>
                                studentsService.assignClass(created.id, classGroupId).catch(err => {
                                    console.warn('No se pudo asignar clase:', classGroupId, err);
                                })
                            )
                        );
                    }
                }
                Swal.fire('¡Éxito!', 'Alumno registrado correctamente', 'success');
            }
            onSuccess();
            onClose();
        } catch (error: any) {
            console.error('Error saving student:', error);
            Swal.fire('Error', error.response?.data?.message || 'Ocurrió un error al guardar el alumno', 'error');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div
            className="fixed inset-0 z-[999] flex items-center justify-center p-4 bg-gray-900/40 backdrop-blur-sm animate-fade-in"
            onClick={(e) => {
                if (e.target === e.currentTarget) onClose();
            }}
        >
            {/* Centered Modal */}
            <div className="bg-white w-full max-w-2xl max-h-[90vh] rounded-2xl shadow-2xl flex flex-col overflow-hidden relative border border-gray-100">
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
                                {studentToEdit ? 'Editar Alumno' : 'Registrar Nuevo Alumno'}
                            </h2>
                            <p className="text-xs text-gray-500 mt-0.5">
                                {studentToEdit
                                    ? 'Actualiza los datos personales del alumno.'
                                    : 'Completa la ficha y opcionalmente asigna un horario.'}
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
                <form id="student-form-drawer" onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-5 bg-gray-50/40">
                    {/* Block 1: Photo & Personal Info */}
                    <section className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm space-y-4">
                        <div className="flex items-center gap-4 pb-3 border-b border-gray-100">
                            <div className="relative w-14 h-14 rounded-2xl overflow-hidden bg-gray-100 border border-gray-200 flex items-center justify-center shrink-0">
                                {photoPreview ? (
                                    <img src={photoPreview} alt="Foto del alumno" className="w-full h-full object-cover" />
                                ) : (
                                    <span className="text-lg font-extrabold text-gray-400">
                                        {(formData.firstName?.[0] || 'A').toUpperCase()}
                                    </span>
                                )}
                            </div>
                            <div className="flex-1 min-w-0">
                                <input
                                    ref={fileInputRef}
                                    type="file"
                                    accept="image/jpeg,image/png,image/webp,image/gif"
                                    onChange={handlePhotoSelect}
                                    className="hidden"
                                />
                                <button
                                    type="button"
                                    onClick={() => fileInputRef.current?.click()}
                                    className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-800 text-xs font-bold transition-colors"
                                >
                                    <FiCamera />
                                    <span>{photoPreview ? 'Cambiar foto' : 'Subir foto de perfil'}</span>
                                </button>
                                <p className="text-[11px] text-gray-400 mt-1">Se optimiza automáticamente (WebP).</p>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                            <div>
                                <label className="block text-xs font-semibold text-gray-700 mb-1.5">Nombres *</label>
                                <input
                                    type="text"
                                    name="firstName"
                                    value={formData.firstName}
                                    onChange={handleChange}
                                    required
                                    placeholder="Ej. Carlos Andrés"
                                    className={INPUT_CLASS}
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-semibold text-gray-700 mb-1.5">Apellidos *</label>
                                <input
                                    type="text"
                                    name="lastName"
                                    value={formData.lastName}
                                    onChange={handleChange}
                                    required
                                    placeholder="Ej. Pérez López"
                                    className={INPUT_CLASS}
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                            <div>
                                <label className="block text-xs font-semibold text-gray-700 mb-1.5">Número de Cédula *</label>
                                <input
                                    type="text"
                                    inputMode="numeric"
                                    maxLength={10}
                                    name="cedula"
                                    value={formData.cedula}
                                    onChange={handleChange}
                                    required={!studentToEdit}
                                    placeholder="Ej. 1712345678"
                                    className={INPUT_CLASS}
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-semibold text-gray-700 mb-1.5">Correo Electrónico *</label>
                                <input
                                    type="email"
                                    name="email"
                                    value={formData.email}
                                    onChange={handleChange}
                                    required
                                    placeholder="alumno@ejemplo.com"
                                    className={INPUT_CLASS}
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                            <div>
                                <label className="block text-xs font-semibold text-gray-700 mb-1.5">Fecha de Nacimiento (Opcional)</label>
                                <input
                                    type="date"
                                    name="birthDate"
                                    value={formData.birthDate}
                                    onChange={handleChange}
                                    className={INPUT_CLASS}
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-semibold text-gray-700 mb-1.5">Género</label>
                                <PremiumSelect
                                    name="gender"
                                    value={formData.gender}
                                    onChange={handleChange}
                                    className="w-full px-3.5 py-2.5 text-sm text-gray-900 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:border-[var(--theme-primary)] focus:ring-2 focus:ring-[var(--theme-primary)]/15 outline-none"
                                >
                                    <option value="Masculino">Masculino</option>
                                    <option value="Femenino">Femenino</option>
                                    <option value="Otro">Otro</option>
                                </PremiumSelect>
                            </div>
                        </div>
                    </section>

                    {/* Block 2: Taekwondo & Contact */}
                    <section className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm space-y-4">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                            <div>
                                <label className="block text-xs font-semibold text-gray-700 mb-1.5">Cinturón Inicial</label>
                                <PremiumSelect
                                    name="beltLevel"
                                    value={formData.beltLevel}
                                    onChange={handleChange}
                                    className="w-full px-3.5 py-2.5 text-sm text-gray-900 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:border-[var(--theme-primary)] focus:ring-2 focus:ring-[var(--theme-primary)]/15 outline-none"
                                >
                                    {belts.length > 0 ? (
                                        belts.map(b => {
                                            const formatted = formatBeltName(b.name);
                                            return (
                                                <option key={b.id} value={formatted}>{formatted}</option>
                                            );
                                        })
                                    ) : (
                                        <>
                                            <option value="Blanco">Blanco</option>
                                            <option value="Amarillo">Amarillo</option>
                                            <option value="Verde">Verde</option>
                                            <option value="Azul">Azul</option>
                                            <option value="Rojo">Rojo</option>
                                            <option value="Negro">Negro</option>
                                        </>
                                    )}
                                </PremiumSelect>
                            </div>
                            <div>
                                <label className="block text-xs font-semibold text-gray-700 mb-1.5">Teléfono (Opcional)</label>
                                <input
                                    type="tel"
                                    inputMode="numeric"
                                    maxLength={10}
                                    name="phone"
                                    value={formData.phone}
                                    onChange={handleChange}
                                    placeholder="Ej. 0997985449"
                                    className={INPUT_CLASS}
                                />
                                <p className="text-[11px] text-gray-400 mt-1">Sin código de país. Para WhatsApp se agrega +593 automáticamente.</p>
                            </div>
                        </div>

                        <div>
                            <label className="block text-xs font-semibold text-gray-700 mb-1.5">Dirección (Opcional)</label>
                            <input
                                type="text"
                                name="address"
                                value={formData.address}
                                onChange={handleChange}
                                placeholder="Calle Principal 123"
                                className={INPUT_CLASS}
                            />
                        </div>
                    </section>

                    {/* Block 3: Grupo y Horario (Only when creating) */}
                    {!studentToEdit && (
                        <section className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm space-y-3">
                            <div className="flex items-center justify-between gap-2">
                                <div>
                                    <h3 className="text-sm font-bold text-gray-800 flex items-center gap-1.5">
                                        <FiClock className="text-[var(--theme-primary)]" />
                                        Horario (Opcional)
                                    </h3>
                                    <p className="text-[11px] text-gray-400 mt-0.5">
                                        Puedes asignar un horario ahora, o hacerlo después.
                                    </p>
                                </div>
                                {selectedClassIds.length > 0 && (
                                    <button
                                        type="button"
                                        onClick={() => setSelectedClassIds([])}
                                        className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-gray-100 hover:bg-gray-200 text-gray-600 transition-colors"
                                    >
                                        Quitar selección
                                    </button>
                                )}
                            </div>

                            {loadingClasses ? (
                                <div className="space-y-2 animate-pulse">
                                    <div className="h-14 rounded-xl bg-gray-100" />
                                    <div className="h-14 rounded-xl bg-gray-100" />
                                </div>
                            ) : classes.length === 0 ? (
                                <p className="text-xs text-gray-400 bg-gray-50 border border-dashed border-gray-200 rounded-xl p-3 text-center">
                                    No hay horarios activos creados todavía.
                                </p>
                            ) : (
                                <div className="space-y-2">
                                    {classes.map((cls: any) => {
                                        const isSelected = selectedClassIds.includes(cls.id);
                                        const enrolled = Number(cls.enrolled ?? 0);
                                        const capacity = Number(cls.capacity ?? 0);
                                        const isFull = capacity > 0 && enrolled >= capacity;

                                        return (
                                            <button
                                                key={cls.id}
                                                type="button"
                                                onClick={() => toggleClassSelection(cls.id)}
                                                className={`w-full p-3 rounded-xl border text-left flex items-center justify-between gap-3 transition-all ${
                                                    isSelected
                                                        ? 'bg-red-50/50 border-[var(--theme-primary)] ring-1 ring-[var(--theme-primary)]/20'
                                                        : 'bg-gray-50/70 border-gray-200 hover:bg-white hover:border-gray-300'
                                                }`}
                                            >
                                                <div className="min-w-0">
                                                    <p className="text-xs font-extrabold text-gray-900 truncate">{cls.name}</p>
                                                    <p className="text-[11px] text-gray-500 mt-0.5 truncate">
                                                        {formatScheduleSummary(cls)}
                                                    </p>
                                                </div>
                                                <div className="flex items-center gap-2 shrink-0">
                                                    {capacity > 0 && (
                                                        <span className={`inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full ${
                                                            isFull
                                                                ? 'bg-red-50 text-red-700 border border-red-200'
                                                                : 'bg-white text-gray-600 border border-gray-200'
                                                        }`}>
                                                            <FiUsers className="text-[10px]" />
                                                            {enrolled}/{capacity}
                                                        </span>
                                                    )}
                                                    <span className={`w-5 h-5 rounded-full flex items-center justify-center border transition-colors ${
                                                        isSelected
                                                            ? 'bg-[var(--theme-primary)] border-[var(--theme-primary)] text-white'
                                                            : 'bg-white border-gray-300 text-transparent'
                                                    }`}>
                                                        <FiCheck className="text-xs" />
                                                    </span>
                                                </div>
                                            </button>
                                        );
                                    })}
                                </div>
                            )}
                        </section>
                    )}
                </form>

                {/* Footer */}
                <div className="px-6 py-4 border-t border-gray-100 bg-white flex justify-end gap-3 shrink-0">
                    <button
                        type="button"
                        onClick={onClose}
                        disabled={isLoading}
                        className="px-5 py-2.5 rounded-xl text-sm font-semibold text-gray-500 hover:bg-gray-100 transition-colors"
                    >
                        Cancelar
                    </button>
                    <button
                        type="submit"
                        form="student-form-drawer"
                        disabled={isLoading}
                        className="px-6 py-2.5 rounded-xl text-sm font-bold text-white bg-gradient-to-r from-[var(--theme-primary)] to-[var(--theme-primary-dark)] hover:brightness-110 shadow-sm transition-all disabled:opacity-50"
                    >
                        {isLoading ? 'Guardando...' : (studentToEdit ? 'Guardar Cambios' : 'Registrar Alumno')}
                    </button>
                </div>
            </div>

            <style>{`
                .animate-fade-in {
                    animation: fadeInModal 0.18s ease-out forwards;
                }
                @keyframes fadeInModal {
                    from { opacity: 0; }
                    to { opacity: 1; }
                }
            `}</style>
        </div>
    );
};
