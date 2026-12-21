import React from 'react';
import { FiMoreVertical, FiPaperclip, FiEdit2, FiTrash2 } from 'react-icons/fi';
import { BsPinAngleFill } from 'react-icons/bs';

export interface NoteInfo {
    id: string;
    authorName: string;
    date: string;
    time: string;
    category: 'Técnica' | 'Comportamiento' | 'Médica' | 'General';
    content: string;
    isPinned?: boolean;
    hasAttachment?: boolean;
}

interface NoteCardProps {
    note: NoteInfo;
    onEdit?: (note: NoteInfo) => void;
    onDelete?: (id: string) => void;
}

export const NoteCard: React.FC<NoteCardProps> = ({ note, onEdit, onDelete }) => {
    
    const getCategoryStyles = (category: string) => {
        switch (category) {
            case 'Técnica': return 'bg-blue-50 text-blue-600 border-blue-100';
            case 'Comportamiento': return 'bg-orange-50 text-orange-600 border-orange-100';
            case 'Médica': return 'bg-red-50 text-red-600 border-red-100';
            default: return 'bg-gray-100 text-gray-600 border-gray-200';
        }
    };

    return (
        <div className={`bg-white border rounded-2xl p-5 hover:shadow-md transition-shadow relative group ${note.isPinned ? 'border-[var(--theme-gold)]/60 bg-amber-50/15' : 'border-gray-100'}`}>
            
            {note.isPinned && (
                <div className="absolute -top-3 -right-3 bg-white p-1.5 rounded-full shadow-sm border border-amber-200 text-[var(--theme-primary)] rotate-12">
                    <BsPinAngleFill className="text-lg" />
                </div>
            )}

            <div className="flex justify-between items-start mb-3">
                <div className="flex items-center gap-3">
                    <img 
                        src={`https://ui-avatars.com/api/?name=${note.authorName.replace(' ', '+')}&background=random&size=40`} 
                        alt={note.authorName} 
                        className="w-10 h-10 rounded-full border border-gray-100"
                    />
                    <div>
                        <h4 className="font-bold text-gray-800 text-sm leading-tight">{note.authorName}</h4>
                        <div className="flex items-center gap-2 mt-0.5 text-[10px] text-gray-400">
                            <span>{note.date}</span>
                            <span>•</span>
                            <span>{note.time}</span>
                        </div>
                    </div>
                </div>
                
                <div className="flex items-center gap-3">
                    <span className={`px-2.5 py-0.5 rounded text-[10px] font-bold border ${getCategoryStyles(note.category)}`}>
                        {note.category}
                    </span>
                    <div className="relative group/menu">
                        <button className="text-gray-400 hover:text-gray-600 p-1 rounded-md transition-colors">
                            <FiMoreVertical />
                        </button>
                        {/* Dropdown Menu (Hover based for simplicity in mockup) */}
                        <div className="absolute right-0 top-full mt-1 w-32 bg-white rounded-lg shadow-lg border border-gray-100 py-1 opacity-0 invisible group-hover/menu:opacity-100 group-hover/menu:visible transition-all z-10">
                            {onEdit && (
                                <button
                                    onClick={() => onEdit(note)}
                                    className="w-full text-left px-3 py-1.5 text-xs text-gray-600 hover:bg-gray-50 hover:text-[var(--theme-primary)] flex items-center gap-2"
                                >
                                    <FiEdit2 /> Editar
                                </button>
                            )}
                            {onDelete && (
                                <button
                                    onClick={() => onDelete(note.id)}
                                    className="w-full text-left px-3 py-1.5 text-xs text-gray-600 hover:bg-red-50 hover:text-red-600 flex items-center gap-2"
                                >
                                    <FiTrash2 /> Eliminar
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            <p className="text-gray-600 text-sm leading-relaxed whitespace-pre-line mt-2">
                {note.content}
            </p>

            {note.hasAttachment && (
                <div className="mt-4 flex items-center gap-2 text-xs font-medium text-purple-600 bg-purple-50 w-fit px-3 py-1.5 rounded-lg border border-purple-100 cursor-pointer hover:bg-purple-100 transition-colors">
                    <FiPaperclip />
                    <span>Archivo adjunto</span>
                </div>
            )}
        </div>
    );
};
