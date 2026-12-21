import React, { useState, useEffect } from 'react';
import { FiCheckCircle } from 'react-icons/fi';
import { coursesService } from '../../../../services/courses.service';
import type { Course } from '../../../../types/courses.types';
import Swal from 'sweetalert2';
import { PremiumSelect } from '../../../../components/ui/PremiumSelect';

interface CourseBuilderTabProps {
    courseToEdit?: Course | null;
    onSaved?: () => void;
}

export const CourseBuilderTab: React.FC<CourseBuilderTabProps> = ({ courseToEdit, onSaved }) => {
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [beltRequired, setBeltRequired] = useState('Blanco');
    const [price, setPrice] = useState('0');
    const [isFree, setIsFree] = useState(true);
    const [videoUrl, setVideoUrl] = useState('');
    const [thumbnailUrl, setThumbnailUrl] = useState('');
    const [isSaving, setIsSaving] = useState(false);

    useEffect(() => {
        if (courseToEdit) {
            setTitle(courseToEdit.title || '');
            setDescription(courseToEdit.description || '');
            setBeltRequired(courseToEdit.beltRequired || 'Blanco');
            setPrice(String(courseToEdit.price ?? 0));
            setIsFree(Boolean(courseToEdit.isFree));
            setVideoUrl(courseToEdit.videoUrl || '');
            setThumbnailUrl(courseToEdit.thumbnailUrl || '');
        } else {
            setTitle('');
            setDescription('');
            setBeltRequired('Blanco');
            setPrice('0');
            setIsFree(true);
            setVideoUrl('');
            setThumbnailUrl('');
        }
    }, [courseToEdit]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!title.trim() || !description.trim()) return;
        setIsSaving(true);
        try {
            const payload: Partial<Course> = {
                title: title.trim(),
                description: description.trim(),
                beltRequired,
                price: isFree ? 0 : Number(price),
                isFree,
                videoUrl: videoUrl.trim() || undefined,
                thumbnailUrl: thumbnailUrl.trim() || undefined,
            };
            if (courseToEdit) {
                await coursesService.update(courseToEdit.id, payload);
                Swal.fire({ icon: 'success', title: 'Curso actualizado', timer: 1300, showConfirmButton: false });
            } else {
                await coursesService.create(payload);
                Swal.fire({ icon: 'success', title: 'Curso creado', timer: 1300, showConfirmButton: false });
            }
            if (onSaved) onSaved();
        } catch {
            Swal.fire('Error', 'No se pudo guardar el curso', 'error');
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-6">
            <div className="theme-card-luxury relative overflow-hidden p-6 space-y-5">
                <span className="pointer-events-none absolute top-0 left-0 h-[2.5px] w-28 bg-gradient-to-r from-[var(--theme-primary)] via-[var(--theme-gold)] to-transparent" aria-hidden="true" />
                <h3 className="text-lg font-extrabold text-gray-900 flex items-center gap-2">
                    <span className="w-1 h-4 rounded-full bg-[var(--theme-primary)]" />
                    <span>{courseToEdit ? 'Editar Curso' : 'Crear Nuevo Curso'}</span>
                </h3>

                <div>
                    <label className="text-xs font-bold text-gray-500 uppercase tracking-wider block mb-1">Título del Curso</label>
                    <input
                        type="text"
                        required
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        placeholder="Ej. Poomsae Avanzado (Taegeuk 5-8)"
                        className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm font-semibold focus:outline-none focus:border-[var(--theme-primary)]"
                    />
                </div>

                <div>
                    <label className="text-xs font-bold text-gray-500 uppercase tracking-wider block mb-1">Descripción</label>
                    <textarea
                        rows={3}
                        required
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        placeholder="Detalles técnicos del curso..."
                        className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[var(--theme-primary)]"
                    />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                        <label className="text-xs font-bold text-gray-500 uppercase tracking-wider block mb-1">Cinturón Requerido</label>
                        <PremiumSelect
                            value={beltRequired}
                            onChange={(e) => setBeltRequired(e.target.value)}
                            className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm"
                        >
                            {['Blanco', 'Amarillo', 'Verde', 'Azul', 'Rojo', 'Negro'].map(b => (
                                <option key={b} value={b}>{b}</option>
                            ))}
                        </PremiumSelect>
                    </div>
                    <div>
                        <label className="text-xs font-bold text-gray-500 uppercase tracking-wider block mb-1">Precio ($)</label>
                        <input
                            type="number"
                            min="0"
                            step="0.01"
                            disabled={isFree}
                            value={isFree ? '0' : price}
                            onChange={(e) => setPrice(e.target.value)}
                            className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm disabled:bg-gray-50"
                        />
                    </div>
                    <div className="flex items-end pb-2">
                        <label className="flex items-center gap-2 text-sm font-medium text-gray-700 cursor-pointer">
                            <input
                                type="checkbox"
                                checked={isFree}
                                onChange={(e) => setIsFree(e.target.checked)}
                                className="rounded text-[var(--theme-primary)]"
                            />
                            Curso Gratuito
                        </label>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label className="text-xs font-bold text-gray-500 uppercase tracking-wider block mb-1">URL del Video (Opcional)</label>
                        <input
                            type="url"
                            value={videoUrl}
                            onChange={(e) => setVideoUrl(e.target.value)}
                            placeholder="https://..."
                            className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm"
                        />
                    </div>
                    <div>
                        <label className="text-xs font-bold text-gray-500 uppercase tracking-wider block mb-1">URL Portada (Opcional)</label>
                        <input
                            type="url"
                            value={thumbnailUrl}
                            onChange={(e) => setThumbnailUrl(e.target.value)}
                            placeholder="https://..."
                            className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm"
                        />
                    </div>
                </div>

                <div className="flex justify-end pt-4 border-t border-gray-100">
                    <button
                        type="submit"
                        disabled={isSaving}
                        className="bg-gradient-to-r from-[var(--theme-primary)] to-[var(--theme-primary-dark)] hover:opacity-95 text-white px-6 py-2.5 rounded-xl font-bold text-sm flex items-center gap-2 shadow-sm disabled:opacity-60 transition-all"
                    >
                        <FiCheckCircle /> {isSaving ? 'Guardando...' : 'Guardar Curso'}
                    </button>
                </div>
            </div>
        </form>
    );
};
