import React from 'react';
import type { Exam } from '../../../../types/taekwondo.types';

interface ExamsPerformanceBarsProps {
    exams: Exam[];
}

// Since we don't have sub-area breakdown from backend, show performance per exam
export const ExamsPerformanceBars: React.FC<ExamsPerformanceBarsProps> = ({ exams }) => {
    const scoredExams = exams.filter(e => e.score != null && e.status === 'PASSED').slice(0, 5);

    const colors = [
        'bg-gradient-to-r from-[var(--theme-primary)] to-[var(--theme-gold)]',
        'bg-gradient-to-r from-[var(--theme-gold-dark)] to-[var(--theme-gold)]',
        'bg-gradient-to-r from-slate-800 to-slate-600',
        'bg-gradient-to-r from-[var(--theme-primary-dark)] to-[var(--theme-primary)]',
        'bg-gradient-to-r from-amber-600 to-amber-400',
    ];

    return (
        <div className="theme-card-luxury p-6">
            <span className="pointer-events-none absolute top-0 left-0 h-[2.5px] w-24 bg-gradient-to-r from-[var(--theme-gold)] via-[var(--theme-primary)] to-transparent" aria-hidden="true" />
            <h3 className="text-sm font-extrabold text-gray-900 mb-6 flex items-center gap-2">
                <span className="w-1 h-4 rounded-full bg-[var(--theme-gold)]" />
                <span>Rendimiento por Examen</span>
            </h3>

            {scoredExams.length === 0 ? (
                <div className="text-center text-gray-400 py-8">
                    <p className="text-sm">Sin calificaciones registradas</p>
                </div>
            ) : (
                <div className="space-y-5">
                    {scoredExams.map((exam, i) => (
                        <div key={exam.id}>
                            <div className="flex justify-between items-end mb-1.5">
                                <span className="text-xs font-semibold text-gray-700 truncate max-w-[70%]">
                                    {exam.targetBelt?.name ?? `Examen ${i + 1}`}
                                </span>
                                <span className="text-xs font-bold text-gray-800">{exam.score}%</span>
                            </div>
                            <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                                <div
                                    className={`h-full ${colors[i % colors.length]} rounded-full transition-all duration-500`}
                                    style={{ width: `${exam.score}%` }}
                                />
                            </div>
                        </div>
                    ))}
                </div>
            )}

            <div className="mt-6 pt-5 border-t border-gray-100">
                <p className="text-xs text-gray-500 leading-relaxed">
                    Mostrando los últimos {scoredExams.length} exámenes aprobados con calificación registrada.
                </p>
            </div>
        </div>
    );
};
