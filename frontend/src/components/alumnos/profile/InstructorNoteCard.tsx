import React, { useEffect, useState } from 'react';
import { studentsService } from '../../../services/students.service';
import { format } from 'date-fns';

interface InstructorNoteCardProps {
    studentId?: string;
    onViewAll?: () => void;
}

export const InstructorNoteCard: React.FC<InstructorNoteCardProps> = ({ studentId, onViewAll }) => {
    const [latestNote, setLatestNote] = useState<any | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        if (!studentId) return;
        setIsLoading(true);
        studentsService.getNotes(studentId)
            .then(notes => {
                if (Array.isArray(notes) && notes.length > 0) {
                    setLatestNote(notes[0]);
                }
            })
            .catch(() => {})
            .finally(() => setIsLoading(false));
    }, [studentId]);

    return (
        <div className="theme-card-luxury p-6 h-full flex flex-col justify-between">
            <span
                className="pointer-events-none absolute top-0 left-0 h-[2.5px] w-24 bg-gradient-to-r from-[var(--theme-primary)] via-[var(--theme-gold)] to-transparent"
                aria-hidden="true"
            />
            <div className="flex justify-between items-center mb-4">
                <h3 className="text-base font-extrabold text-gray-900 flex items-center gap-2.5">
                    <span className="w-1 h-5 rounded-full bg-[var(--theme-primary)]" />
                    <span>Notas del instructor</span>
                </h3>
                {onViewAll && (
                    <button onClick={onViewAll} className="text-xs text-[var(--theme-primary)] font-semibold hover:underline">
                        Ver todas
                    </button>
                )}
            </div>

            {isLoading ? (
                <div className="animate-pulse space-y-4">
                    <div className="h-20 rounded-xl bg-gray-100" />
                    <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-gray-200/80" />
                        <div className="space-y-1.5">
                            <div className="h-3 w-24 rounded bg-gray-200" />
                            <div className="h-2.5 w-16 rounded bg-gray-100" />
                        </div>
                    </div>
                </div>
            ) : latestNote ? (
                <>
                    <div className="bg-red-50/40 border border-red-100/70 rounded-xl p-4 relative">
                        <p className="text-sm text-gray-700 leading-relaxed relative z-10">{latestNote.content}</p>
                        <div className="absolute top-2 left-2 text-red-200 text-4xl font-serif opacity-60 z-0">"</div>
                    </div>

                    <div className="flex items-center gap-3 mt-4">
                        <img
                            src={`https://ui-avatars.com/api/?name=${encodeURIComponent(latestNote.authorName || 'Instructor')}&size=32`}
                            alt="Instructor"
                            className="w-8 h-8 rounded-full"
                        />
                        <div>
                            <p className="text-xs font-semibold text-gray-800">{latestNote.authorName || 'Instructor'}</p>
                            <p className="text-[10px] text-gray-500">
                                {latestNote.createdAt ? format(new Date(latestNote.createdAt), 'dd/MM/yyyy') : ''}
                            </p>
                        </div>
                    </div>
                </>
            ) : (
                <p className="text-xs text-gray-400 py-4 text-center">No hay notas registradas aún.</p>
            )}
        </div>
    );
};
