import React from 'react';
import { NoteCard, NoteInfo } from './NoteCard';

interface NotesTimelineProps {
    notes: NoteInfo[];
    onEdit?: (note: NoteInfo) => void;
    onDelete?: (id: string) => void;
}

export const NotesTimeline: React.FC<NotesTimelineProps> = ({ notes, onEdit, onDelete }) => {
    if (notes.length === 0) {
        return (
            <div className="text-center py-10 text-sm text-gray-400">
                No hay notas registradas para este alumno.
            </div>
        );
    }

    return (
        <div className="relative pl-4 sm:pl-8 py-4">
            {/* Línea vertical principal */}
            <div className="absolute top-0 bottom-0 left-[15px] sm:left-[31px] w-[2px] bg-gray-100"></div>

            <div className="space-y-8 relative">
                {notes.map((note) => (
                    <div key={note.id} className="relative">
                        {/* Timeline dot */}
                        <div className="absolute top-5 -left-4 sm:-left-8 w-3 h-3 rounded-full border-2 border-white shadow-sm z-10 bg-[var(--theme-primary)]"></div>

                        {/* Note Content */}
                        <div className="pl-4 sm:pl-6">
                            <NoteCard note={note} onEdit={onEdit} onDelete={onDelete} />
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};
