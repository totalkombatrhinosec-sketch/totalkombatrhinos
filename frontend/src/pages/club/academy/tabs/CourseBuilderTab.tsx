import React, { useState, useEffect } from 'react';
import { FiX, FiInfo, FiAward, FiVideo, FiCheckCircle } from 'react-icons/fi';
import { coursesService } from '../../../../services/courses.service';
import { beltsService, type Belt } from '../../../../services/belts.service';
import type { Course } from '../../../../types/courses.types';
import Swal from 'sweetalert2';

interface CourseBuilderTabProps {
    courseToEdit?: Course | null;
    onSaved?: () => void;
    onClose?: () => void;
}

export const CourseBuilderTab: React.FC<CourseBuilderTabProps> = ({ courseToEdit, onSaved, onClose }) => {
    const [belts, setBelts] = useState<Belt[]>([]);
    const [isLoadingBelts, setIsLoadingBelts] = useState(true);
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [beltRequired, setBeltRequired] = useState('');
    const [price, setPrice] = useState('0');
    const [isFree, setIsFree] = useState(true);
    const [videoUrl, setVideoUrl] = useState('');
    const [thumbnailUrl, setThumbnailUrl] = useState('');
    const [isSaving, setIsSaving] = useState(false);

    useEffect(() => {
        setIsLoadingBelts(true);
        beltsService
            .getAll()
            .then((res) => {
                const sorted = [...(res.data || [])].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
                setBelts(sorted);
                if (!courseToEdit && sorted.length > 0) {
                    setBeltRequired((prev) => prev || sorted[0].name);
                }
            })
            .catch(() => setBelts([]))
            .finally(() => setIsLoadingBelts(false));
    }, []);

    useEffect(() => {
        if (courseToEdit) {
            setTitle(courseToEdit.title || '');
            setDescription(courseToEdit.description || '');
            setBeltRequired(courseToEdit.beltRequired || '');
            setPrice(String(courseToEdit.price ?? 0));
            setIsFree(Boolean(courseToEdit.isFree));
            setVideoUrl(courseToEdit.videoUrl || '');
            setThumbnailUrl(courseToEdit.thumbnailUrl || '');
        } else {
            setTitle('');
            setDescription('');
            setBeltRequired(belts[0]?.name || '');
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
        <form onSubmit={handleSubmit} className="flex flex-col h-full bg-white">
            {/* Drawer Header */}
            <div className="px-6 py-5 border-b border-gray-100 flex items-start justify-between gap-4 shrink-0">
                <div>
                    <h2 className="text-xl font-extrabold text-gray-900">
                        {courseToEdit ? 'Editar Curso' : 'Crear Nuevo Curso'}
                    </h2>
                    <p className="text-xs text-gray-500 mt-0.5">
                        Configura el contenido, cinturón requerido y precio.
                    </p>
                </div>
                {onClose && (
                    <button
                        type="button"
                        onClick={onClose}
                        className="p-1.5 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors"
                        aria-label="Cerrar panel"
                    >
                        <FiX className="text-xl" />
                    </button>
                )}
            </div>

            {/* Scrollable Drawer Body */}
            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5 bg-slate-50/40">
                {/* Información Básica */}
                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 space-y-4">
                    <h3 className="text-sm font-extrabold text-gray-900 flex items-center gap-2">
                        <FiInfo className="text-[var(--theme-primary)]" />
                        <span>Información Básica</span>
                    </h3>

                    <div>
                        <label className="text-xs font-semibold text-gray-700 block mb-1.5">
                            Título del curso <span className="text-[var(--theme-primary)]">*</span>
                        </label>
                        <input
                            type="text"
                            required
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            placeholder="Ej. Poomsae Avanzado (Taegeuk 5-8)"
                            className="w-full bg-gray-50/70 border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm text-gray-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[var(--theme-primary)]/15 focus:border-[var(--theme-primary)] transition-all"
                        />
                    </div>

                    <div>
                        <label className="text-xs font-semibold text-gray-700 block mb-1.5">
                            Descripción <span className="text-[var(--theme-primary)]">*</span>
                        </label>
                        <textarea
                            rows={3}
                            required
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            placeholder="Detalles técnicos del curso..."
                            className="w-full bg-gray-50/70 border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm text-gray-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[var(--theme-primary)]/15 focus:border-[var(--theme-primary)] transition-all resize-none"
                        />
                    </div>
                </div>

                {/* Cinturón y Precio */}
                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 space-y-4">
                    <h3 className="text-sm font-extrabold text-gray-900 flex items-center gap-2">
                        <FiAward className="text-[var(--theme-primary)]" />
                        <span>Cinturón Requerido y Precio</span>
                    </h3>

                    <div className="flex flex-wrap gap-2">
                        {isLoadingBelts ? (
                            <span className="text-xs text-gray-400">Cargando cinturones del club...</span>
                        ) : belts.length === 0 ? (
                            <span className="text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2">
                                Aún no has creado cinturones en el módulo de Taekwondo.
                            </span>
                        ) : (
                            belts.map((belt) => {
                                const selected = beltRequired === belt.name;
                                return (
                                    <button
                                        key={belt.id}
                                        type="button"
                                        onClick={() => setBeltRequired(belt.name)}
                                        className={`px-3.5 py-1.5 rounded-xl text-xs font-bold border transition-all flex items-center gap-2 ${
                                            selected
                                                ? 'bg-[var(--theme-primary)] border-[var(--theme-primary)] text-white shadow-sm'
                                                : 'bg-gray-50 border-gray-200 text-gray-700 hover:bg-gray-100'
                                        }`}
                                    >
                                        <span
                                            className="w-2.5 h-2.5 rounded-full border border-black/20 shrink-0"
                                            style={{ backgroundColor: belt.color || '#ffffff' }}
                                        />
                                        <span>{belt.name}</span>
                                    </button>
                                );
                            })
                        )}
                    </div>

                    <div className="pt-2 grid grid-cols-1 sm:grid-cols-2 gap-3 items-end">
                        <div>
                            <label className="text-xs font-semibold text-gray-700 block mb-1.5">
                                Precio ($)
                            </label>
                            <input
                                type="number"
                                min="0"
                                step="0.01"
                                disabled={isFree}
                                value={isFree ? '0' : price}
                                onChange={(e) => setPrice(e.target.value)}
                                className="w-full bg-gray-50/70 border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-gray-900 disabled:bg-gray-100 disabled:text-gray-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[var(--theme-primary)]/15 focus:border-[var(--theme-primary)] transition-all"
                            />
                        </div>
                        <label className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl border border-gray-200 bg-gray-50/60 cursor-pointer select-none">
                            <input
                                type="checkbox"
                                checked={isFree}
                                onChange={(e) => setIsFree(e.target.checked)}
                                className="w-4 h-4 rounded accent-[var(--theme-primary)]"
                            />
                            <span className="text-xs font-bold text-gray-800">Curso Gratuito</span>
                        </label>
                    </div>
                </div>

                {/* Multimedia */}
                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 space-y-4">
                    <h3 className="text-sm font-extrabold text-gray-900 flex items-center gap-2">
                        <FiVideo className="text-[var(--theme-primary)]" />
                        <span>Multimedia (Opcional)</span>
                    </h3>

                    <div>
                        <label className="text-xs font-semibold text-gray-700 block mb-1.5">URL del Video</label>
                        <input
                            type="url"
                            value={videoUrl}
                            onChange={(e) => setVideoUrl(e.target.value)}
                            placeholder="https://..."
                            className="w-full bg-gray-50/70 border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm text-gray-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[var(--theme-primary)]/15 focus:border-[var(--theme-primary)] transition-all"
                        />
                    </div>

                    <div>
                        <label className="text-xs font-semibold text-gray-700 block mb-1.5">URL Portada</label>
                        <input
                            type="url"
                            value={thumbnailUrl}
                            onChange={(e) => setThumbnailUrl(e.target.value)}
                            placeholder="https://..."
                            className="w-full bg-gray-50/70 border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm text-gray-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[var(--theme-primary)]/15 focus:border-[var(--theme-primary)] transition-all"
                        />
                    </div>

                    {(() => {
                        const ytMatch = videoUrl.trim().match(
                            /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/
                        );
                        const previewSrc = thumbnailUrl.trim()
                            ? thumbnailUrl.trim()
                            : ytMatch
                              ? `https://img.youtube.com/vi/${ytMatch[1]}/hqdefault.jpg`
                              : null;
                        if (!previewSrc) return null;
                        return (
                            <div className="pt-1">
                                <p className="text-[10px] font-bold uppercase tracking-wider text-gray-400 mb-1.5">
                                    Vista previa de portada
                                </p>
                                <div className="aspect-video w-full rounded-xl overflow-hidden border border-gray-200 bg-gray-50">
                                    <img src={previewSrc} alt="Vista previa" className="w-full h-full object-cover" />
                                </div>
                            </div>
                        );
                    })()}
                </div>
            </div>

            {/* Sticky Drawer Footer */}
            <div className="px-6 py-4 border-t border-gray-100 bg-white flex items-center justify-end gap-3 shrink-0">
                {onClose && (
                    <button
                        type="button"
                        onClick={onClose}
                        className="px-5 py-2.5 rounded-xl text-sm font-bold text-gray-600 hover:bg-gray-100 transition-colors"
                    >
                        Cancelar
                    </button>
                )}
                <button
                    type="submit"
                    disabled={isSaving}
                    className="bg-gradient-to-r from-[var(--theme-primary)] to-[var(--theme-primary-dark)] hover:brightness-110 text-white px-6 py-2.5 rounded-xl font-bold text-sm flex items-center gap-2 shadow-md shadow-red-600/20 transition-all disabled:opacity-60"
                >
                    <FiCheckCircle />
                    <span>{isSaving ? 'Guardando...' : courseToEdit ? 'Guardar Cambios' : 'Crear Curso'}</span>
                </button>
            </div>
        </form>
    );
};
