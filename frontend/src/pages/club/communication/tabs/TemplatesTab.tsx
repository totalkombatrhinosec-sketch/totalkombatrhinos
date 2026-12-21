import React, { useState, useEffect, useCallback } from 'react';
import { FiTrash2, FiPlus, FiMessageSquare, FiX } from 'react-icons/fi';
import { communicationService } from '../../../../services/communication.service';
import Swal from 'sweetalert2';
import { SkeletonCardGrid } from '../../../../components/ui';
import { PremiumSelect } from '../../../../components/ui/PremiumSelect';

export const TemplatesTab: React.FC = () => {
    const [templates, setTemplates] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);

    const [name, setName] = useState('');
    const [subject, setSubject] = useState('');
    const [category, setCategory] = useState('General');
    const [content, setContent] = useState('');

    const fetchTemplates = useCallback(async () => {
        setIsLoading(true);
        try {
            const res = await communicationService.getTemplates();
            setTemplates(res.data || []);
        } catch (error) {
            console.error('Error loading templates:', error);
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchTemplates();
    }, [fetchTemplates]);

    const handleCreate = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!name.trim() || !content.trim()) return;
        try {
            await communicationService.createTemplate({
                name: name.trim(),
                subject: subject.trim() || name.trim(),
                category,
                content: content.trim(),
            });
            Swal.fire({ icon: 'success', title: 'Plantilla guardada', timer: 1200, showConfirmButton: false });
            setIsModalOpen(false);
            setName('');
            setSubject('');
            setContent('');
            fetchTemplates();
        } catch {
            Swal.fire('Error', 'No se pudo guardar la plantilla', 'error');
        }
    };

    const handleDelete = async (id: string) => {
        const confirm = await Swal.fire({
            title: '¿Eliminar plantilla?',
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#ef4444',
            confirmButtonText: 'Eliminar',
            cancelButtonText: 'Cancelar',
        });
        if (!confirm.isConfirmed) return;
        try {
            await communicationService.deleteTemplate(id);
            fetchTemplates();
        } catch {
            Swal.fire('Error', 'No se pudo eliminar la plantilla', 'error');
        }
    };

    return (
        <div className="space-y-6">
            {/* Header & Actions */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h3 className="text-lg font-extrabold text-gray-900 flex items-center gap-2">
                        <span className="w-1 h-4 rounded-full bg-[var(--theme-primary)]" />
                        <span>Mis Plantillas</span>
                        <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-white border border-gray-200/80 text-gray-600 shadow-sm">
                            {templates.length}
                        </span>
                    </h3>
                    <p className="text-sm text-gray-500 mt-1">Ahorra tiempo guardando los mensajes que envías con más frecuencia.</p>
                </div>
                <div>
                    <button
                        onClick={() => setIsModalOpen(true)}
                        className="bg-gradient-to-r from-[var(--theme-primary)] to-[var(--theme-primary-dark)] hover:opacity-95 text-white px-5 py-2.5 rounded-xl flex items-center gap-2 shadow-sm transition-all font-bold text-sm"
                    >
                        <FiPlus className="text-lg" />
                        <span>Nueva Plantilla</span>
                    </button>
                </div>
            </div>

            {isLoading ? (
                <SkeletonCardGrid count={4} columnsClass="grid-cols-1 md:grid-cols-2" cardHeightClass="h-44" />
            ) : templates.length === 0 ? (
                <div className="theme-card-luxury relative overflow-hidden p-12 flex flex-col items-center text-center">
                    <span className="pointer-events-none absolute top-0 left-0 h-[2.5px] w-28 bg-gradient-to-r from-[var(--theme-primary)] via-[var(--theme-gold)] to-transparent" aria-hidden="true" />
                    <div className="theme-squircle-gold w-14 h-14 mb-4">
                        <FiMessageSquare className="text-2xl" />
                    </div>
                    <p className="font-bold text-gray-800">No tienes plantillas guardadas aún</p>
                    <p className="text-xs text-gray-400 mt-1">Crea tu primera plantilla para agilizar el envío de comunicados.</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {templates.map(template => (
                        <div key={template.id} className="theme-card-luxury relative overflow-hidden p-6 flex flex-col group hover:shadow-md transition-all">
                            <span className="pointer-events-none absolute top-0 left-0 h-[2.5px] w-28 bg-gradient-to-r from-[var(--theme-primary)] via-[var(--theme-gold)] to-transparent" aria-hidden="true" />
                            <div className="flex justify-between items-start mb-4">
                                <div className="flex items-center gap-3 min-w-0">
                                    <div className="theme-squircle-red w-10 h-10 shrink-0">
                                        <FiMessageSquare className="text-base" />
                                    </div>
                                    <div className="min-w-0">
                                        <span className="inline-block px-2.5 py-0.5 bg-red-50 text-[var(--theme-primary)] border border-red-100 text-[10px] font-black uppercase tracking-wider rounded-full mb-1">
                                            {template.category}
                                        </span>
                                        <h4 className="text-base font-extrabold text-gray-900 truncate">{template.name}</h4>
                                    </div>
                                </div>
                                <button
                                    onClick={() => handleDelete(template.id)}
                                    className="p-2 text-gray-400 hover:text-red-600 bg-gray-50 hover:bg-red-50 border border-gray-200/70 rounded-xl transition-colors shrink-0"
                                    title="Eliminar"
                                >
                                    <FiTrash2 />
                                </button>
                            </div>

                            <div className="bg-gradient-to-br from-red-50/35 via-white to-amber-50/25 border border-gray-200/70 rounded-2xl p-4 mt-1 flex-1">
                                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">Asunto</p>
                                <p className="text-sm font-bold text-gray-800 mb-3">{template.subject}</p>
                                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">Mensaje</p>
                                <p className="text-sm text-gray-600 italic leading-relaxed">"{template.content}"</p>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {isModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/40 backdrop-blur-sm">
                    <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl relative overflow-hidden border border-gray-100">
                        <span className="pointer-events-none absolute top-0 left-0 h-[2.5px] w-28 bg-gradient-to-r from-[var(--theme-primary)] via-[var(--theme-gold)] to-transparent" aria-hidden="true" />
                        <div className="flex justify-between items-center p-5 border-b border-gray-100">
                            <div className="flex items-center gap-2.5">
                                <span className="w-1 h-4 rounded-full bg-[var(--theme-primary)]" />
                                <h3 className="text-lg font-extrabold text-gray-900">Nueva Plantilla</h3>
                            </div>
                            <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-gray-600 p-1 rounded-full">
                                <FiX className="text-xl" />
                            </button>
                        </div>
                        <form onSubmit={handleCreate} className="p-5 space-y-4">
                            <div>
                                <label className="block text-xs font-bold text-gray-600 mb-1">Nombre</label>
                                <input type="text" required value={name} onChange={(e) => setName(e.target.value)} className="w-full bg-gray-50/60 border border-gray-200 rounded-xl px-3 py-2 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-[var(--theme-primary)]/20 focus:border-[var(--theme-primary)]" />
                            </div>
                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-xs font-bold text-gray-600 mb-1">Asunto</label>
                                    <input type="text" value={subject} onChange={(e) => setSubject(e.target.value)} className="w-full bg-gray-50/60 border border-gray-200 rounded-xl px-3 py-2 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-[var(--theme-primary)]/20 focus:border-[var(--theme-primary)]" />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-gray-600 mb-1">Categoría</label>
                                    <PremiumSelect value={category} onChange={(e) => setCategory(e.target.value)} className="w-full bg-gray-50/60 border border-gray-200 rounded-xl px-3 py-2 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-[var(--theme-primary)]/20 focus:border-[var(--theme-primary)]">
                                        <option value="General">General</option>
                                        <option value="Finanzas">Finanzas</option>
                                        <option value="Académico">Académico</option>
                                        <option value="Retención">Retención</option>
                                    </PremiumSelect>
                                </div>
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-gray-600 mb-1">Contenido</label>
                                <textarea rows={4} required value={content} onChange={(e) => setContent(e.target.value)} className="w-full bg-gray-50/60 border border-gray-200 rounded-xl px-3 py-2 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-[var(--theme-primary)]/20 focus:border-[var(--theme-primary)]" />
                            </div>
                            <div className="flex justify-end gap-2 pt-2">
                                <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 text-sm font-semibold text-gray-600 hover:bg-gray-100 rounded-xl">Cancelar</button>
                                <button type="submit" className="px-5 py-2 text-sm font-bold text-white bg-gradient-to-r from-[var(--theme-primary)] to-[var(--theme-primary-dark)] hover:opacity-95 rounded-xl shadow-sm">Guardar</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};
