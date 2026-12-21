import React from 'react';
import { FiFileText, FiImage, FiMoreVertical, FiDownload, FiTrash2, FiEdit2 } from 'react-icons/fi';

export interface DocumentInfo {
    id: string;
    name: string;
    type: 'pdf' | 'image';
    size: string;
    date: string;
    status: 'vigente' | 'vencido' | 'pendiente';
    url?: string;
}

interface DocumentCardProps {
    document: DocumentInfo;
    onDelete?: (id: string) => void;
}

export const DocumentCard: React.FC<DocumentCardProps> = ({ document, onDelete }) => {
    const handleDownload = () => {
        if (document.url) {
            window.open(document.url, '_blank', 'noopener,noreferrer');
        }
    };

    return (
        <div className="bg-white border border-gray-100 rounded-xl p-4 hover:shadow-md transition-shadow group relative flex flex-col">
            
            {/* Status Indicator */}
            {document.status === 'vencido' && (
                <div className="absolute top-0 right-0 bg-red-500 text-white text-[9px] font-bold px-2 py-0.5 rounded-bl-lg rounded-tr-xl">
                    VENCIDO
                </div>
            )}
            
            <div className="flex justify-between items-start mb-4">
                <div className={`p-3 rounded-xl border ${document.type === 'pdf' ? 'bg-red-50 text-[var(--theme-primary)] border-red-100' : 'bg-amber-50 text-[var(--theme-gold-dark)] border-amber-100'}`}>
                    {document.type === 'pdf' ? <FiFileText className="text-2xl" /> : <FiImage className="text-2xl" />}
                </div>
                
                {/* Opciones ocultas que aparecen con hover */}
                <div className="opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1">
                    <button
                        onClick={handleDownload}
                        className="p-1.5 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded"
                        title="Descargar"
                    >
                        <FiDownload className="text-sm" />
                    </button>
                    {onDelete && (
                        <button
                            onClick={() => onDelete(document.id)}
                            className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded"
                            title="Eliminar"
                        >
                            <FiTrash2 className="text-sm" />
                        </button>
                    )}
                </div>
                {/* Botón de puntos que siempre se ve en movil o cuando no hay hover */}
                <button className="p-1.5 text-gray-400 md:hidden group-hover:hidden">
                    <FiMoreVertical />
                </button>
            </div>
            
            <div className="mt-auto">
                <h4 className="font-bold text-gray-800 text-sm mb-1 truncate" title={document.name}>{document.name}</h4>
                <div className="flex items-center justify-between text-[10px] text-gray-500">
                    <span>{document.date}</span>
                    <span>{document.size}</span>
                </div>
            </div>
            
        </div>
    );
};
