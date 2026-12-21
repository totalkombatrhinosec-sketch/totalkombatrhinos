import React from 'react';
import { FiFileText, FiCheckCircle, FiStar, FiCalendar, FiAward } from 'react-icons/fi';
import type { Exam } from '../../../../types/taekwondo.types';
import { format, parseISO } from 'date-fns';
import { es } from 'date-fns/locale';
import { SkeletonMetricCard } from '../../../ui';

interface ExamsMetricsRowProps {
    exams: Exam[];
    isLoading: boolean;
}

export const ExamsMetricsRow: React.FC<ExamsMetricsRowProps> = ({ exams, isLoading }) => {
    if (isLoading) {
        return (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-4 mb-6 mt-5">
                {[1, 2, 3, 4, 5].map(i => <SkeletonMetricCard key={i} />)}
            </div>
        );
    }

    const total = exams.length;
    const passed = exams.filter(e => e.status === 'PASSED').length;
    const approvalRate = total > 0 ? Math.round((passed / total) * 100) : 0;

    const scoredExams = exams.filter(e => e.score != null);
    const avgScore = scoredExams.length > 0
        ? Math.round(scoredExams.reduce((sum, e) => sum + (e.score ?? 0), 0) / scoredExams.length)
        : 0;

    const nextExam = exams
        .filter(e => e.status === 'PENDING' && e.date)
        .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())[0];

    const lastPassedExam = exams.find(e => e.status === 'PASSED');

    return (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-4 mb-6 mt-5">
            <div className="theme-card-luxury p-4 flex flex-col justify-between min-w-0">
                <span className="pointer-events-none absolute top-0 left-0 h-[2.5px] w-20 bg-gradient-to-r from-[var(--theme-primary)] via-[var(--theme-gold)] to-transparent" aria-hidden="true" />
                <div>
                    <div className="flex items-center gap-2.5 mb-2.5">
                        <div className="theme-squircle-red w-9 h-9 rounded-xl text-white flex items-center justify-center -rotate-3 shrink-0">
                            <FiFileText className="text-base" />
                        </div>
                        <h3 className="text-xs font-bold text-gray-500 leading-tight">Total exámenes</h3>
                    </div>
                    <p className="text-xl font-black text-gray-900 leading-snug">{total}</p>
                </div>
                <p className="text-[11px] text-gray-500 mt-2.5 pt-2 border-t border-gray-100 leading-snug">Presentados</p>
            </div>

            <div className="theme-card-luxury p-4 flex flex-col justify-between min-w-0">
                <span className="pointer-events-none absolute top-0 left-0 h-[2.5px] w-20 bg-gradient-to-r from-[var(--theme-gold)] via-[var(--theme-primary)] to-transparent" aria-hidden="true" />
                <div>
                    <div className="flex items-center gap-2.5 mb-2.5">
                        <div className="theme-squircle-gold w-9 h-9 rounded-xl text-gray-950 flex items-center justify-center -rotate-3 shrink-0">
                            <FiStar className="text-base" />
                        </div>
                        <h3 className="text-xs font-bold text-gray-500 leading-tight">Puntaje promedio</h3>
                    </div>
                    <p className="text-xl font-black text-gray-900 leading-snug">{avgScore > 0 ? `${avgScore}%` : '—'}</p>
                </div>
                <p className="text-[11px] text-gray-500 mt-2.5 pt-2 border-t border-gray-100 leading-snug">Histórico</p>
            </div>

            <div className="theme-card-luxury p-4 flex flex-col justify-between min-w-0">
                <span className="pointer-events-none absolute top-0 left-0 h-[2.5px] w-20 bg-gradient-to-r from-[var(--theme-obsidian)] via-[var(--theme-gold)] to-transparent" aria-hidden="true" />
                <div>
                    <div className="flex items-center gap-2.5 mb-2.5">
                        <div className="theme-squircle-dark w-9 h-9 rounded-xl text-white flex items-center justify-center -rotate-3 shrink-0">
                            <FiCheckCircle className="text-base" />
                        </div>
                        <h3 className="text-xs font-bold text-gray-500 leading-tight">Tasa aprobación</h3>
                    </div>
                    <p className="text-xl font-black text-gray-900 leading-snug">{total > 0 ? `${approvalRate}%` : '—'}</p>
                </div>
                <p className="text-[11px] text-gray-500 mt-2.5 pt-2 border-t border-gray-100 leading-snug">{passed} de {total} aprobados</p>
            </div>

            <div className="theme-card-luxury p-4 flex flex-col justify-between min-w-0">
                <span className="pointer-events-none absolute top-0 left-0 h-[2.5px] w-20 bg-gradient-to-r from-[var(--theme-primary)] via-[var(--theme-gold)] to-transparent" aria-hidden="true" />
                <div>
                    <div className="flex items-center gap-2.5 mb-2.5">
                        <div className="theme-squircle-red w-9 h-9 rounded-xl text-white flex items-center justify-center -rotate-3 shrink-0">
                            <FiCalendar className="text-base" />
                        </div>
                        <h3 className="text-xs font-bold text-gray-500 leading-tight">Próximo examen</h3>
                    </div>
                    <p className="text-xl font-black text-gray-900 leading-snug capitalize">
                        {nextExam?.date ? format(parseISO(nextExam.date), 'dd MMM', { locale: es }) : '—'}
                    </p>
                </div>
                <p className="text-[11px] text-gray-500 mt-2.5 pt-2 border-t border-gray-100 leading-snug">{nextExam ? 'Programado' : 'Sin examen'}</p>
            </div>

            <div className="theme-card-luxury p-4 flex flex-col justify-between min-w-0">
                <span className="pointer-events-none absolute top-0 left-0 h-[2.5px] w-20 bg-gradient-to-r from-[var(--theme-gold)] via-[var(--theme-obsidian)] to-transparent" aria-hidden="true" />
                <div>
                    <div className="flex items-center gap-2.5 mb-2.5">
                        <div className="theme-squircle-gold w-9 h-9 rounded-xl text-gray-950 flex items-center justify-center -rotate-3 shrink-0">
                            <FiAward className="text-base" />
                        </div>
                        <h3 className="text-xs font-bold text-gray-500 leading-tight">Último cinturón</h3>
                    </div>
                    <p className="text-lg font-black text-gray-900 leading-snug truncate">
                        {lastPassedExam?.targetBelt?.name ?? '—'}
                    </p>
                </div>
                <p className="text-[11px] text-gray-500 mt-2.5 pt-2 border-t border-gray-100 leading-snug truncate">
                    {lastPassedExam?.score ? `Evaluado (${lastPassedExam.score}%)` : 'Sin examen previo'}
                </p>
            </div>
        </div>
    );
};
