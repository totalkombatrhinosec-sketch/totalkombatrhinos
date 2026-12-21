import React, { useEffect, useState, useCallback } from 'react';
import { DocsMetricsRow } from './DocsMetricsRow';
import { DocumentsGrid } from './DocumentsGrid';
import type { DocumentInfo } from './DocumentCard';
import { FiUploadCloud, FiX } from 'react-icons/fi';
import { studentsService } from '../../../../services/students.service';
import type { StudentDocument } from '../../../../types/students.types';
import { format } from 'date-fns';
import Swal from 'sweetalert2';

interface StudentDocumentsTabProps {
    studentId?: string;
}

export const StudentDocumentsTab: React.FC<StudentDocumentsTabProps> = ({ studentId }) => {
    const [docs, setDocs] = useState<DocumentInfo[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [title, setTitle] = useState('');
    const [file, setFile] = useState<File | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const fetchDocs = useCallback(async () => {
        if (!studentId) return;
        setIsLoading(true);
        try {
            const rawDocs: StudentDocument[] = await studentsService.getDocuments(studentId);
            const mapped: DocumentInfo[] = rawDocs.map(d => {
                const isImage = d.mimeType?.startsWith('image/');
                const sizeKb = d.fileSize ? (d.fileSize / 1024).toFixed(0) : '0';
                const sizeText = Number(sizeKb) >= 1024 ? `${(Number(sizeKb) / 1024).toFixed(1)} MB` : `${sizeKb} KB`;
                return {
                    id: d.id,
                    name: d.title || d.fileName,
                    type: isImage ? 'image' : 'pdf',
                    size: sizeText,
                    date: d.uploadedAt ? format(new Date(d.uploadedAt), 'dd/MM/yyyy') : '',
                    status: 'vigente',
                    url: `${import.meta.env.DEV ? 'http://localhost:4000' : ''}/uploads/documents/${d.fileName}`,
                };
            });
            setDocs(mapped);
        } catch (error) {
            console.error('Error fetching student documents:', error);
        } finally {
            setIsLoading(false);
        }
    }, [studentId]);

    useEffect(() => {
        fetchDocs();
    }, [fetchDocs]);

    const handleUpload = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!studentId || !title.trim() || !file) return;
        setIsSubmitting(true);
        try {
            await studentsService.uploadDocument(studentId, title.trim(), file);
            Swal.fire({ icon: 'success', title: 'Documento subido', timer: 1400, showConfirmButton: false });
            setTitle('');
            setFile(null);
            setIsModalOpen(false);
            fetchDocs();
        } catch (error: any) {
            Swal.fire('Error', error?.response?.data?.message || 'No se pudo subir el documento', 'error');
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleDelete = async (docId: string) => {
        if (!studentId) return;
        const result = await Swal.fire({
            title: '¿Eliminar documento?',
            text: 'Esta acción no se puede deshacer.',
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#ef4444',
            confirmButtonText: 'Sí, eliminar',
            cancelButtonText: 'Cancelar',
        });
        if (!result.isConfirmed) return;
        try {
            await studentsService.deleteDocument(studentId, docId);
            fetchDocs();
        } catch {
            Swal.fire('Error', 'No se pudo eliminar el documento', 'error');
        }
    };

    const pdfCount = docs.filter(d => d.type === 'pdf').length;
    const imageCount = docs.filter(d => d.type === 'image').length;

    return (
        <div className="flex flex-col h-full min-w-0">
            {/* Header & Actions */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-2 gap-4">
                <div>
                    <h2 className="text-2xl font-extrabold text-gray-900 tracking-tight flex items-center gap-2.5">
                        <span className="w-1.5 h-6 rounded-full bg-gradient-to-b from-[var(--theme-primary)] to-[var(--theme-gold)]" />
                        <span>Documentos del Alumno</span>
                    </h2>
                    <p className="text-sm text-gray-500 mt-1">Gestión de archivos, certificados y requerimientos legales.</p>
                </div>
                
                <div className="flex items-center gap-3">
                    <button
                        onClick={() => setIsModalOpen(true)}
                        className="bg-gradient-to-r from-[var(--theme-primary)] to-[var(--theme-primary-dark)] hover:brightness-110 text-white px-5 py-2.5 rounded-xl flex items-center gap-2 shadow-md shadow-red-600/20 transition-all font-semibold text-sm"
                    >
                        <FiUploadCloud className="text-lg" />
                        <span>Subir Documento</span>
                    </button>
                </div>
            </div>
            
            {isLoading ? (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6 animate-pulse">
                    {[1, 2, 3].map((i) => (
                        <div key={i} className="bg-white rounded-2xl border border-gray-100 p-5 h-24 flex items-center gap-4">
                            <div className="w-11 h-11 rounded-xl bg-gray-200/80" />
                            <div className="space-y-2">
                                <div className="h-3 w-20 rounded bg-gray-200" />
                                <div className="h-6 w-12 rounded bg-gray-200" />
                            </div>
                        </div>
                    ))}
                </div>
            ) : (
                <DocsMetricsRow total={docs.length} pdfCount={pdfCount} imageCount={imageCount} />
            )}
            
            <div className="theme-card-luxury p-6 min-w-0 flex-grow">
                <span className="pointer-events-none absolute top-0 left-0 h-[2.5px] w-28 bg-gradient-to-r from-[var(--theme-primary)] via-[var(--theme-gold)] to-transparent" aria-hidden="true" />
                {isLoading ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 animate-pulse">
                        {[1, 2, 3].map((i) => (
                            <div key={i} className="rounded-xl border border-gray-100 p-4 space-y-3">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-xl bg-gray-200/80" />
                                    <div className="space-y-1.5 flex-1">
                                        <div className="h-3.5 w-3/4 rounded bg-gray-200" />
                                        <div className="h-2.5 w-1/2 rounded bg-gray-100" />
                                    </div>
                                </div>
                                <div className="h-8 w-full rounded-lg bg-gray-100" />
                            </div>
                        ))}
                    </div>
                ) : (
                    <DocumentsGrid documents={docs} onDelete={handleDelete} />
                )}
            </div>

            {isModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/50 backdrop-blur-sm">
                    <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl overflow-hidden border border-gray-100">
                        <div className="h-1 w-full bg-gradient-to-r from-[var(--theme-primary)] via-[var(--theme-gold)] to-[var(--theme-obsidian)]" />
                        <div className="flex justify-between items-center p-5 border-b border-gray-100 bg-gray-50/50">
                            <h3 className="text-lg font-extrabold text-gray-900">Subir Documento</h3>
                            <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-gray-600 p-1 rounded-full">
                                <FiX className="text-xl" />
                            </button>
                        </div>
                        <form onSubmit={handleUpload} className="p-5 space-y-4">
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-1">Título del documento</label>
                                <input
                                    type="text"
                                    required
                                    value={title}
                                    onChange={(e) => setTitle(e.target.value)}
                                    placeholder="Ej. Ficha Médica 2026"
                                    className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-[var(--theme-primary)] focus:ring-4 focus:ring-[var(--theme-primary)]/10"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-1">Archivo (PDF o Imagen)</label>
                                <input
                                    type="file"
                                    required
                                    accept=".pdf,image/*"
                                    onChange={(e) => setFile(e.target.files?.[0] || null)}
                                    className="w-full text-sm text-gray-600"
                                />
                            </div>
                            <div className="flex justify-end gap-2 pt-2">
                                <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-xl">
                                    Cancelar
                                </button>
                                <button
                                    type="submit"
                                    disabled={isSubmitting}
                                    className="px-5 py-2 text-sm font-semibold text-white bg-gradient-to-r from-[var(--theme-primary)] to-[var(--theme-primary-dark)] hover:brightness-110 rounded-xl shadow-md shadow-red-600/20 disabled:opacity-60"
                                >
                                    {isSubmitting ? 'Subiendo...' : 'Subir'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};
