import React from 'react';
import { FiCheckCircle, FiCalendar, FiInfo } from 'react-icons/fi';
import type { Exam } from '../../../../types/taekwondo.types';
import { format, parseISO } from 'date-fns';
import { es } from 'date-fns/locale';

interface NextExamRequirementsProps {
    exams: Exam[];
}

export const NextExamRequirements: React.FC<NextExamRequirementsProps> = ({ exams }) => {
    const nextExam = exams
        .filter(e => e.status === 'PENDING' && e.date)
        .sort((a, b) => new Date(a.date!).getTime() - new Date(b.date!).getTime())[0];

    if (!nextExam) {
        return (
            <div className="theme-card-luxury p-6">
                <span className="pointer-events-none absolute top-0 left-0 h-[2.5px] w-24 bg-gradient-to-r from-[var(--theme-primary)] via-[var(--theme-gold)] to-transparent" aria-hidden="true" />
                <h3 className="text-sm font-extrabold text-gray-900 mb-2 flex items-center gap-2">
                    <span className="w-1 h-4 rounded-full bg-[var(--theme-primary)]" />
                    <span>Próximo Examen</span>
                </h3>
                <div className="flex flex-col items-center justify-center py-8 text-center text-gray-400">
                    <FiInfo className="text-3xl mb-2 opacity-40" />
                    <p className="text-sm font-semibold text-gray-600">Sin examen programado</p>
                    <p className="text-xs mt-1">Programa un nuevo examen para este alumno.</p>
                </div>
            </div>
        );
    }

    const dateStr = format(parseISO(nextExam.date!), "dd 'de' MMMM yyyy", { locale: es });

    return (
        <div className="theme-card-luxury p-6">
            <span className="pointer-events-none absolute top-0 left-0 h-[2.5px] w-24 bg-gradient-to-r from-[var(--theme-primary)] via-[var(--theme-gold)] to-transparent" aria-hidden="true" />
            <h3 className="text-sm font-extrabold text-gray-900 mb-1 flex items-center gap-2">
                <span className="w-1 h-4 rounded-full bg-[var(--theme-primary)]" />
                <span>Próximo Examen</span>
            </h3>
            <p className="text-xs text-gray-500 mb-5">
                Para {nextExam.targetBelt?.name ?? 'grado siguiente'}
            </p>

            <div className="flex items-center gap-3 p-4 bg-red-50/70 rounded-xl border border-red-100 mb-5">
                <FiCalendar className="text-[var(--theme-primary)] text-xl flex-shrink-0" />
                <div>
                    <p className="text-sm font-bold text-gray-900 capitalize">{dateStr}</p>
                    <p className="text-[10px] text-[var(--theme-primary)] font-semibold mt-0.5">Fecha programada</p>
                </div>
            </div>

            <div className="space-y-3">
                <div className="flex items-start gap-3">
                    <FiCheckCircle className="text-green-500 mt-0.5 flex-shrink-0" />
                    <div>
                        <p className="text-sm font-semibold text-gray-800">Examen agendado</p>
                        <p className="text-[10px] text-gray-500 mt-0.5">Grado: {nextExam.targetBelt?.name ?? '—'}</p>
                    </div>
                </div>
                {nextExam.evaluator && (
                    <div className="flex items-start gap-3">
                        <FiCheckCircle className="text-green-500 mt-0.5 flex-shrink-0" />
                        <div>
                            <p className="text-sm font-semibold text-gray-800">Evaluador asignado</p>
                            <p className="text-[10px] text-gray-500 mt-0.5">{nextExam.evaluator}</p>
                        </div>
                    </div>
                )}
                {nextExam.notes && (
                    <div className="p-3 bg-gray-50 rounded-xl border border-gray-100 text-xs text-gray-600">
                        <span className="font-semibold">Notas: </span>{nextExam.notes}
                    </div>
                )}
            </div>
        </div>
    );
};
