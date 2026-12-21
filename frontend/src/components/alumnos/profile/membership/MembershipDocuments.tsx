import React, { useState, useEffect, useRef } from 'react';
import { FiDownload, FiFileText, FiTrash2, FiUploadCloud } from 'react-icons/fi';
import { studentsService, StudentDocument } from '../../../../services/students.service';
import { format, parseISO } from 'date-fns';
import { es } from 'date-fns/locale';
import Swal from 'sweetalert2';

interface MembershipDocumentsProps {
    studentId: string;
}

export const MembershipDocuments: React.FC<MembershipDocumentsProps> = ({ studentId }) => {
    const [documents, setDocuments] = useState<StudentDocument[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isUploading, setIsUploading] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const API_URL = import.meta.env.VITE_API_URL || (import.meta.env.DEV ? 'http://localhost:4000/api' : '/api');
    const baseUrl = API_URL.replace('/api', '');

    const fetchDocuments = async () => {
        try {
            const docs = await studentsService.getDocuments(studentId);
            setDocuments(docs);
        } catch (error) {
            console.error('Error fetching documents:', error);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        if (studentId) {
            fetchDocuments();
        }
    }, [studentId]);

    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (!e.target.files || e.target.files.length === 0) return;
        const file = e.target.files[0];
        
        const { value: title } = await Swal.fire({
            title: 'Subir Documento',
            input: 'text',
            inputLabel: 'Nombre del documento',
            inputPlaceholder: 'Ej. Contrato firmado',
            showCancelButton: true,
            inputValidator: (value) => {
                if (!value) {
                    return 'Debes escribir un nombre para el documento';
                }
            }
        });

        if (title) {
            setIsUploading(true);
            try {
                await studentsService.uploadDocument(studentId, title, file);
                await fetchDocuments();
                Swal.fire({ icon: 'success', title: 'Subido con éxito', toast: true, position: 'top-end', timer: 3000, showConfirmButton: false });
            } catch (error) {
                console.error(error);
                Swal.fire({ icon: 'error', title: 'Error', text: 'No se pudo subir el archivo.' });
            } finally {
                setIsUploading(false);
            }
        }
        
        // Reset input
        if (fileInputRef.current) fileInputRef.current.value = '';
    };

    const handleDelete = async (docId: string) => {
        const result = await Swal.fire({
            title: '¿Eliminar documento?',
            text: "No podrás revertir esto.",
            icon: 'warning',
            showCancelButton: true,
            confirmButtonText: 'Sí, eliminar',
            cancelButtonText: 'Cancelar'
        });

        if (result.isConfirmed) {
            try {
                await studentsService.deleteDocument(studentId, docId);
                await fetchDocuments();
                Swal.fire({ icon: 'success', title: 'Eliminado', toast: true, position: 'top-end', timer: 3000, showConfirmButton: false });
            } catch (error) {
                console.error(error);
                Swal.fire({ icon: 'error', title: 'Error', text: 'No se pudo eliminar.' });
            }
        }
    };

    const formatBytes = (bytes: number, decimals = 2) => {
        if (!+bytes) return '0 Bytes'
        const k = 1024
        const dm = decimals < 0 ? 0 : decimals
        const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB']
        const i = Math.floor(Math.log(bytes) / Math.log(k))
        return `${parseFloat((bytes / Math.pow(k, i)).toFixed(dm))} ${sizes[i]}`
    };

    return (
        <div className="theme-card-luxury p-6">
            <span className="pointer-events-none absolute top-0 left-0 h-[2.5px] w-24 bg-gradient-to-r from-[var(--theme-primary)] via-[var(--theme-gold)] to-transparent" aria-hidden="true" />
            <h3 className="text-sm font-extrabold text-gray-900 mb-4 flex items-center gap-2">
                <span className="w-1 h-4 rounded-full bg-[var(--theme-primary)]" />
                <span>Documentos Legales</span>
            </h3>
            
            <div className="space-y-3">
                {isLoading ? (
                    <div className="space-y-3 animate-pulse">
                        {[1, 2].map((i) => (
                            <div key={i} className="flex items-center justify-between p-3 bg-gray-50 rounded-xl border border-gray-100">
                                <div className="flex items-center gap-3">
                                    <div className="w-8 h-8 rounded bg-gray-200/80" />
                                    <div className="space-y-1.5">
                                        <div className="h-3.5 w-32 rounded bg-gray-200" />
                                        <div className="h-2.5 w-20 rounded bg-gray-100" />
                                    </div>
                                </div>
                                <div className="h-6 w-16 rounded-lg bg-gray-200/70" />
                            </div>
                        ))}
                    </div>
                ) : documents.length === 0 ? (
                    <div className="text-center text-gray-400 text-sm py-4">No hay documentos subidos.</div>
                ) : (
                    documents.map((doc) => (
                        <div key={doc.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-xl border border-gray-100 hover:bg-gray-100 transition-colors group">
                            <div className="flex items-center gap-3">
                                <div className="bg-white p-2 rounded-lg shadow-sm border border-gray-200 text-[var(--theme-primary)]">
                                    <FiFileText />
                                </div>
                                <div>
                                    <p className="font-semibold text-gray-800 text-xs truncate max-w-[130px] sm:max-w-[180px]">{doc.title}</p>
                                    <p className="text-[10px] text-gray-500">
                                        {format(parseISO(doc.uploadedAt), 'dd/MM/yyyy', { locale: es })} • {formatBytes(doc.fileSize)}
                                    </p>
                                </div>
                            </div>
                            <div className="flex items-center gap-1">
                                <a 
                                    href={`${baseUrl}/uploads/documents/${doc.fileName}`} 
                                    target="_blank"
                                    rel="noreferrer"
                                    className="text-gray-400 hover:text-[var(--theme-primary)] p-2 rounded-lg bg-white shadow-sm border border-gray-200 transition-colors"
                                    title="Descargar documento"
                                >
                                    <FiDownload className="text-sm" />
                                </a>
                                <button 
                                    onClick={() => handleDelete(doc.id)}
                                    className="text-gray-400 hover:text-red-500 p-2 rounded-lg bg-white shadow-sm border border-gray-200 transition-colors"
                                    title="Eliminar documento"
                                >
                                    <FiTrash2 className="text-sm" />
                                </button>
                            </div>
                        </div>
                    ))
                )}
            </div>
            
            <input 
                type="file" 
                ref={fileInputRef}
                onChange={handleFileChange}
                accept="application/pdf,image/*"
                className="hidden"
            />
            
            <button 
                onClick={() => fileInputRef.current?.click()}
                disabled={isUploading}
                className="w-full mt-4 flex items-center justify-center gap-2 text-xs font-semibold text-[var(--theme-primary)] border border-dashed border-red-200 bg-red-50/60 hover:bg-red-50 py-3 rounded-xl transition-colors disabled:opacity-50"
            >
                {isUploading ? 'Subiendo...' : <><FiUploadCloud /> Subir nuevo documento</>}
            </button>
        </div>
    );
};
