import React, { useState } from 'react';
import { FiEye, FiDownload, FiAward, FiChevronLeft, FiChevronRight } from 'react-icons/fi';
import type { Exam } from '../../../../types/taekwondo.types';
import { format, parseISO } from 'date-fns';
import { es } from 'date-fns/locale';

interface ExamsHistoryTableProps {
    exams: Exam[];
    isLoading: boolean;
}

const STATUS_STYLE: Record<string, { label: string; classes: string }> = {
    PASSED: { label: 'Aprobado', classes: 'bg-green-50 text-green-600 border-green-200' },
    FAILED: { label: 'Reprobado', classes: 'bg-red-50 text-red-600 border-red-200' },
    PENDING: { label: 'Pendiente', classes: 'bg-amber-50 text-amber-600 border-amber-200' },
};

export const ExamsHistoryTable: React.FC<ExamsHistoryTableProps> = ({ exams, isLoading }) => {
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 5;

    const totalPages = Math.ceil(exams.length / itemsPerPage);
    const startIndex = (currentPage - 1) * itemsPerPage;
    const paginatedExams = exams.slice(startIndex, startIndex + itemsPerPage);

    return (
        <div className="theme-card-luxury overflow-hidden flex flex-col min-w-0">
            <span className="pointer-events-none absolute top-0 left-0 h-[2.5px] w-28 bg-gradient-to-r from-[var(--theme-primary)] via-[var(--theme-gold)] to-transparent" aria-hidden="true" />
            <div className="p-5 border-b border-gray-100 flex justify-between items-center">
                <h3 className="font-extrabold text-gray-900 flex items-center gap-2">
                    <span className="w-1 h-4 rounded-full bg-[var(--theme-primary)]" />
                    <span>Historial de Evaluaciones</span>
                </h3>
                <span className="text-xs font-semibold text-gray-500 bg-gray-50 border border-gray-200/80 px-2.5 py-1 rounded-full">{exams.length} exámenes</span>
            </div>

            <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse min-w-[700px]">
                    <thead>
                        <tr className="border-b border-gray-100 text-[10px] uppercase tracking-wider text-gray-400 font-semibold bg-gray-50/50">
                            <th className="p-4">Fecha</th>
                            <th className="p-4">Grado Evaluado</th>
                            <th className="p-4">Puntaje</th>
                            <th className="p-4">Estado</th>
                            <th className="p-4">Evaluador</th>
                            <th className="p-4 text-center">Acciones</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50 text-sm">
                        {isLoading ? (
                            Array.from({ length: 4 }).map((_, i) => (
                                <tr key={i} className="animate-pulse">
                                    <td className="p-4"><div className="w-20 h-3 bg-gray-100 rounded" /></td>
                                    <td className="p-4"><div className="w-24 h-3 bg-gray-100 rounded" /></td>
                                    <td className="p-4"><div className="w-16 h-3 bg-gray-100 rounded" /></td>
                                    <td className="p-4"><div className="w-16 h-5 bg-gray-100 rounded-full" /></td>
                                    <td className="p-4"><div className="w-20 h-3 bg-gray-100 rounded" /></td>
                                    <td className="p-4 text-center"><div className="w-10 h-6 bg-gray-100 rounded mx-auto" /></td>
                                </tr>
                            ))
                        ) : exams.length === 0 ? (
                            <tr>
                                <td colSpan={6} className="py-16 text-center text-gray-400">
                                    <FiAward className="text-3xl mx-auto mb-2 opacity-40" />
                                    <p className="font-semibold text-sm">Sin historial de exámenes</p>
                                    <p className="text-xs mt-1">Aún no se han registrado exámenes para este alumno.</p>
                                </td>
                            </tr>
                        ) : (
                            paginatedExams.map((exam) => {
                                const style = STATUS_STYLE[exam.status] ?? STATUS_STYLE['PENDING'];
                                const dateStr = exam.date
                                    ? format(parseISO(exam.date), 'dd MMM yyyy', { locale: es })
                                    : '—';
                                const scoreVal = exam.score ?? null;

                                return (
                                    <tr key={exam.id} className="hover:bg-gray-50/50 transition-colors group">
                                        <td className="p-4 font-semibold text-gray-800">{dateStr}</td>
                                        <td className="p-4">
                                            <span className="font-medium text-gray-800">
                                                {exam.targetBelt?.name ?? 'Grado desconocido'}
                                            </span>
                                        </td>
                                        <td className="p-4">
                                            {scoreVal != null ? (
                                                <div className="flex items-center gap-2">
                                                    <div className="w-16 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                                                        <div className="h-full bg-gradient-to-r from-[var(--theme-primary)] to-[var(--theme-gold)] rounded-full" style={{ width: `${scoreVal}%` }} />
                                                    </div>
                                                    <span className="font-bold text-gray-700 text-xs">{scoreVal}%</span>
                                                </div>
                                            ) : (
                                                <span className="text-gray-400 text-xs">—</span>
                                            )}
                                        </td>
                                        <td className="p-4">
                                            <span className={`px-2 py-1 rounded-md border font-semibold text-[11px] ${style.classes}`}>
                                                {style.label}
                                            </span>
                                        </td>
                                        <td className="p-4 text-gray-700 text-xs">{exam.evaluator ?? '—'}</td>
                                        <td className="p-4">
                                            <div className="flex justify-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                                <button className="text-gray-400 hover:text-[var(--theme-primary)] p-1.5 rounded-lg hover:bg-red-50 transition-colors" title="Ver detalles">
                                                    <FiEye />
                                                </button>
                                                <button className="text-gray-400 hover:text-[var(--theme-gold-dark)] p-1.5 rounded-lg hover:bg-amber-50 transition-colors" title="Descargar certificado">
                                                    <FiDownload />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })
                        )}
                    </tbody>
                </table>
            </div>

            {/* Paginación */}
            {!isLoading && exams.length > itemsPerPage && (
                <div className="p-4 border-t border-gray-100 flex items-center justify-between bg-gray-50/50">
                    <span className="text-xs text-gray-500">
                        Mostrando {startIndex + 1} a {Math.min(startIndex + itemsPerPage, exams.length)} de {exams.length} exámenes
                    </span>
                    <div className="flex items-center gap-1">
                        <button
                            onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                            disabled={currentPage === 1}
                            className="p-1.5 rounded-lg border border-gray-200 text-gray-500 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                        >
                            <FiChevronLeft />
                        </button>
                        <span className="text-xs font-medium text-gray-700 px-3">
                            Página {currentPage} de {totalPages}
                        </span>
                        <button
                            onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                            disabled={currentPage === totalPages}
                            className="p-1.5 rounded-lg border border-gray-200 text-gray-500 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                        >
                            <FiChevronRight />
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};
