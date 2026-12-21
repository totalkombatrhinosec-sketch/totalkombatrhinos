import React from 'react';
import { DocumentCard, DocumentInfo } from './DocumentCard';

interface DocumentsGridProps {
    documents: DocumentInfo[];
    onDelete?: (id: string) => void;
}

export const DocumentsGrid: React.FC<DocumentsGridProps> = ({ documents, onDelete }) => {
    const imageDocs = documents.filter(d => d.type === 'image');
    const pdfDocs = documents.filter(d => d.type === 'pdf');

    return (
        <div className="flex flex-col gap-8 min-w-0">
            <div>
                <h3 className="text-sm font-extrabold text-gray-900 mb-4 flex items-center gap-2">
                    <span className="w-1 h-4 rounded-full bg-[var(--theme-primary)]" />
                    <span>Identificación y Personales</span>
                    <span className="bg-red-50 text-[var(--theme-primary)] border border-red-100 px-2 py-0.5 rounded-full text-[10px] font-bold">{imageDocs.length}</span>
                </h3>
                {imageDocs.length === 0 ? (
                    <p className="text-xs text-gray-400">No hay imágenes registradas.</p>
                ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                        {imageDocs.map(doc => <DocumentCard key={doc.id} document={doc} onDelete={onDelete} />)}
                    </div>
                )}
            </div>

            <hr className="border-gray-100" />

            <div>
                <h3 className="text-sm font-extrabold text-gray-900 mb-4 flex items-center gap-2">
                    <span className="w-1 h-4 rounded-full bg-[var(--theme-gold)]" />
                    <span>Documentos PDF y Certificados</span>
                    <span className="bg-amber-50 text-amber-700 border border-amber-100 px-2 py-0.5 rounded-full text-[10px] font-bold">{pdfDocs.length}</span>
                </h3>
                {pdfDocs.length === 0 ? (
                    <p className="text-xs text-gray-400">No hay documentos PDF registrados.</p>
                ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                        {pdfDocs.map(doc => <DocumentCard key={doc.id} document={doc} onDelete={onDelete} />)}
                    </div>
                )}
            </div>
        </div>
    );
};
