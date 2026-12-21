import React, { useEffect, useState, useCallback } from 'react';
import { NotesMetricsRow } from './NotesMetricsRow';
import { NotesTimeline } from './NotesTimeline';
import type { NoteInfo } from './NoteCard';
import { FiPlus, FiFilter, FiX } from 'react-icons/fi';
import { studentsService } from '../../../../services/students.service';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import Swal from 'sweetalert2';
import { PremiumSelect } from '../../../ui/PremiumSelect';

interface StudentNotesTabProps {
    studentId?: string;
}

export const StudentNotesTab: React.FC<StudentNotesTabProps> = ({ studentId }) => {
    const [notes, setNotes] = useState<NoteInfo[]>([]);
    const [categoryFilter, setCategoryFilter] = useState<string>('Todas');
    const [isFilterOpen, setIsFilterOpen] = useState(false);
    const [isLoading, setIsLoading] = useState(true);

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingNote, setEditingNote] = useState<NoteInfo | null>(null);
    const [category, setCategory] = useState<'Técnica' | 'Comportamiento' | 'Médica' | 'General'>('General');
    const [content, setContent] = useState('');
    const [isPinned, setIsPinned] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const fetchNotes = useCallback(async () => {
        if (!studentId) return;
        setIsLoading(true);
        try {
            const raw = await studentsService.getNotes(studentId, categoryFilter);
            const mapped: NoteInfo[] = raw.map((n: any) => ({
                id: n.id,
                authorName: n.authorName || 'Administrador',
                date: n.createdAt ? format(new Date(n.createdAt), "dd MMMM, yyyy", { locale: es }) : '',
                time: n.createdAt ? format(new Date(n.createdAt), 'HH:mm') : '',
                category: n.category || 'General',
                content: n.content,
                isPinned: Boolean(n.isPinned),
            }));
            setNotes(mapped);
        } catch (error) {
            console.error('Error fetching notes:', error);
        } finally {
            setIsLoading(false);
        }
    }, [studentId, categoryFilter]);

    useEffect(() => {
        fetchNotes();
    }, [fetchNotes]);

    const openCreateModal = () => {
        setEditingNote(null);
        setCategory('General');
        setContent('');
        setIsPinned(false);
        setIsModalOpen(true);
    };

    const openEditModal = (note: NoteInfo) => {
        setEditingNote(note);
        setCategory(note.category);
        setContent(note.content);
        setIsPinned(Boolean(note.isPinned));
        setIsModalOpen(true);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!studentId || !content.trim()) return;
        setIsSubmitting(true);
        try {
            if (editingNote) {
                await studentsService.updateNote(studentId, editingNote.id, { category, content: content.trim(), isPinned });
            } else {
                await studentsService.createNote(studentId, { category, content: content.trim(), isPinned });
            }
            setIsModalOpen(false);
            fetchNotes();
        } catch (error: any) {
            Swal.fire('Error', error?.response?.data?.message || 'No se pudo guardar la nota', 'error');
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleDelete = async (noteId: string) => {
        if (!studentId) return;
        const confirm = await Swal.fire({
            title: '¿Eliminar nota?',
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#ef4444',
            confirmButtonText: 'Eliminar',
            cancelButtonText: 'Cancelar',
        });
        if (!confirm.isConfirmed) return;
        try {
            await studentsService.deleteNote(studentId, noteId);
            fetchNotes();
        } catch {
            Swal.fire('Error', 'No se pudo eliminar la nota', 'error');
        }
    };

    const technicalCount = notes.filter(n => n.category === 'Técnica').length;
    const behaviorCount = notes.filter(n => n.category === 'Comportamiento').length;
    const medicalCount = notes.filter(n => n.category === 'Médica').length;

    return (
        <div className="flex flex-col h-full min-w-0">
            {/* Header & Actions */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-2 gap-4">
                <div>
                    <h2 className="text-2xl font-extrabold text-gray-900 tracking-tight flex items-center gap-2.5">
                        <span className="w-1.5 h-6 rounded-full bg-gradient-to-b from-[var(--theme-primary)] to-[var(--theme-gold)]" />
                        <span>Notas y Observaciones</span>
                    </h2>
                    <p className="text-sm text-gray-500 mt-1">Registro de comportamiento, evolución técnica y apuntes médicos.</p>
                </div>
                
                <div className="flex items-center gap-3 relative">
                    <div className="relative">
                        <button
                            onClick={() => setIsFilterOpen(!isFilterOpen)}
                            className="bg-white border border-gray-200 hover:border-[var(--theme-gold)]/70 hover:bg-amber-50/30 text-gray-700 px-4 py-2.5 rounded-xl flex items-center gap-2 text-sm font-semibold transition-all shadow-sm"
                        >
                            <FiFilter className="text-[var(--theme-primary)]" />
                            <span>{categoryFilter === 'Todas' ? 'Filtrar' : categoryFilter}</span>
                        </button>
                        {isFilterOpen && (
                            <div className="absolute right-0 mt-2 w-44 bg-white rounded-xl shadow-lg border border-gray-100 py-1 z-30">
                                {['Todas', 'Técnica', 'Comportamiento', 'Médica', 'General'].map(cat => (
                                    <button
                                        key={cat}
                                        onClick={() => {
                                            setCategoryFilter(cat);
                                            setIsFilterOpen(false);
                                        }}
                                        className={`w-full text-left px-4 py-2 text-xs font-medium hover:bg-gray-50 ${
                                            categoryFilter === cat ? 'text-[var(--theme-primary)] font-bold' : 'text-gray-700'
                                        }`}
                                    >
                                        {cat}
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>
                    <button
                        onClick={openCreateModal}
                        className="bg-gradient-to-r from-[var(--theme-primary)] to-[var(--theme-primary-dark)] hover:brightness-110 text-white px-5 py-2.5 rounded-xl flex items-center gap-2 shadow-md shadow-red-600/20 transition-all font-semibold text-sm"
                    >
                        <FiPlus className="text-lg" />
                        <span>Nueva Nota</span>
                    </button>
                </div>
            </div>
            
            {isLoading ? (
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6 animate-pulse">
                    {[1, 2, 3, 4].map((i) => (
                        <div key={i} className="bg-white rounded-2xl border border-gray-100 p-5 h-24 flex items-center gap-4">
                            <div className="w-11 h-11 rounded-xl bg-gray-200/80" />
                            <div className="space-y-2">
                                <div className="h-3 w-20 rounded bg-gray-200" />
                                <div className="h-6 w-10 rounded bg-gray-200" />
                            </div>
                        </div>
                    ))}
                </div>
            ) : (
                <NotesMetricsRow
                    total={notes.length}
                    technical={technicalCount}
                    behavior={behaviorCount}
                    medical={medicalCount}
                />
            )}
            
            <div className="theme-card-luxury p-4 sm:p-8 min-w-0">
                <span className="pointer-events-none absolute top-0 left-0 h-[2.5px] w-28 bg-gradient-to-r from-[var(--theme-primary)] via-[var(--theme-gold)] to-transparent" aria-hidden="true" />
                {isLoading ? (
                    <div className="space-y-4 animate-pulse">
                        {[1, 2, 3].map((i) => (
                            <div key={i} className="rounded-2xl border border-gray-100 p-5 space-y-3">
                                <div className="flex items-center justify-between">
                                    <div className="h-5 w-24 rounded-full bg-gray-200" />
                                    <div className="h-3 w-20 rounded bg-gray-100" />
                                </div>
                                <div className="h-3.5 w-full rounded bg-gray-200/80" />
                                <div className="h-3.5 w-2/3 rounded bg-gray-100" />
                            </div>
                        ))}
                    </div>
                ) : (
                    <NotesTimeline notes={notes} onEdit={openEditModal} onDelete={handleDelete} />
                )}
            </div>

            {isModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/50 backdrop-blur-sm">
                    <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl overflow-hidden border border-gray-100">
                        <div className="h-1 w-full bg-gradient-to-r from-[var(--theme-primary)] via-[var(--theme-gold)] to-[var(--theme-obsidian)]" />
                        <div className="flex justify-between items-center p-5 border-b border-gray-100 bg-gray-50/50">
                            <h3 className="text-lg font-extrabold text-gray-900">{editingNote ? 'Editar Nota' : 'Nueva Nota'}</h3>
                            <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-gray-600 p-1 rounded-full">
                                <FiX className="text-xl" />
                            </button>
                        </div>
                        <form onSubmit={handleSubmit} className="p-5 space-y-4">
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-1">Categoría</label>
                                <PremiumSelect
                                    value={category}
                                    onChange={(e) => setCategory(e.target.value as any)}
                                    className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-[var(--theme-primary)] focus:ring-4 focus:ring-[var(--theme-primary)]/10"
                                >
                                    <option value="General">General</option>
                                    <option value="Técnica">Técnica</option>
                                    <option value="Comportamiento">Comportamiento</option>
                                    <option value="Médica">Médica</option>
                                </PremiumSelect>
                            </div>
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-1">Observación</label>
                                <textarea
                                    rows={4}
                                    required
                                    value={content}
                                    onChange={(e) => setContent(e.target.value)}
                                    placeholder="Escribe el detalle técnico, médico o de comportamiento..."
                                    className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-[var(--theme-primary)] focus:ring-4 focus:ring-[var(--theme-primary)]/10"
                                />
                            </div>
                            <label className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={isPinned}
                                    onChange={(e) => setIsPinned(e.target.checked)}
                                    className="rounded text-[var(--theme-primary)] focus:ring-[var(--theme-primary)]"
                                />
                                <span>Fijar nota en la parte superior</span>
                            </label>
                            <div className="flex justify-end gap-2 pt-2">
                                <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-xl">
                                    Cancelar
                                </button>
                                <button
                                    type="submit"
                                    disabled={isSubmitting}
                                    className="px-5 py-2 text-sm font-semibold text-white bg-gradient-to-r from-[var(--theme-primary)] to-[var(--theme-primary-dark)] hover:brightness-110 rounded-xl shadow-md shadow-red-600/20 disabled:opacity-60"
                                >
                                    {isSubmitting ? 'Guardando...' : 'Guardar'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};
