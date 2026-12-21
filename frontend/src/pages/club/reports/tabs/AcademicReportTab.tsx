import React from 'react';
import { FiAward, FiStar } from 'react-icons/fi';
import { useNavigate } from 'react-router-dom';

interface Props {
    data?: any;
}

export const AcademicReportTab: React.FC<Props> = ({ data }) => {
    const navigate = useNavigate();
    const beltDist = data?.beltDistribution || [];
    const passRate = data?.passRate ?? 0;
    const totalExams = data?.totalExams ?? 0;
    const readyForExam = data?.readyForExam ?? 0;

    return (
        <div className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Distribución de Grados */}
                <div className="theme-card-luxury relative overflow-hidden p-6 lg:col-span-2">
                    <span className="pointer-events-none absolute top-0 left-0 h-[2.5px] w-28 bg-gradient-to-r from-[var(--theme-primary)] via-[var(--theme-gold)] to-transparent" aria-hidden="true" />
                    <div className="mb-6">
                        <h3 className="text-lg font-extrabold text-gray-900 flex items-center gap-2">
                            <span className="w-1 h-4 rounded-full bg-[var(--theme-primary)]" />
                            <span>Distribución de Grados (Pirámide)</span>
                        </h3>
                        <p className="text-sm text-gray-500 mt-1">Distribución actual de alumnos registrados por cinturón.</p>
                    </div>

                    {beltDist.length === 0 ? (
                        <p className="text-sm text-gray-400 py-8 text-center">Sin alumnos registrados.</p>
                    ) : (
                        <div className="space-y-4">
                            {beltDist.map((item: any, idx: number) => (
                                <div key={idx} className="flex items-center gap-4">
                                    <span className="w-24 text-sm font-bold text-gray-700 text-right">{item.label}</span>
                                    <div className="flex-1 bg-gray-100 h-6 rounded-r-lg overflow-hidden flex items-center">
                                        <div
                                            className="h-full"
                                            style={{ width: item.percentage, backgroundColor: item.color || '#e11d2a' }}
                                        ></div>
                                        <span className="ml-2 text-xs font-bold text-gray-600">
                                            {item.percentage} ({item.value} alumnos)
                                        </span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Tasas de Exámenes */}
                <div className="space-y-6">
                    <div className="theme-card-luxury relative overflow-hidden p-6 flex flex-col justify-center">
                        <span className="pointer-events-none absolute top-0 left-0 h-[2.5px] w-24 bg-gradient-to-r from-[var(--theme-gold)] via-[var(--theme-primary)] to-transparent" aria-hidden="true" />
                        <div className="flex items-center gap-2.5 mb-2">
                            <div className="theme-squircle-gold w-9 h-9 rounded-xl text-gray-950 flex items-center justify-center -rotate-3 shrink-0">
                                <FiStar />
                            </div>
                            <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">Tasa de Aprobación</p>
                        </div>
                        <p className="text-4xl font-black text-gray-900 mt-2">{passRate}%</p>
                        <p className="text-sm font-semibold text-gray-500 mt-1">De {totalExams} exámenes registrados</p>
                    </div>

                    <div className="theme-card-luxury relative overflow-hidden p-6">
                        <span className="pointer-events-none absolute top-0 left-0 h-[2.5px] w-28 bg-gradient-to-r from-[var(--theme-primary)] via-[var(--theme-gold)] to-transparent" aria-hidden="true" />
                        <div className="flex items-center gap-3 mb-4">
                            <div className="theme-squircle-red w-10 h-10 rounded-xl text-white flex items-center justify-center -rotate-3 shrink-0">
                                <FiAward className="text-lg" />
                            </div>
                            <h3 className="text-lg font-extrabold text-gray-900">Proyección de Exámenes</h3>
                        </div>
                        <p className="text-sm text-gray-600 mb-5">
                            Tienes <span className="font-bold text-[var(--theme-primary)]">{readyForExam} alumnos activos</span> habilitados para evaluación de grado.
                        </p>
                        <button
                            onClick={() => navigate('/club/taekwondo')}
                            className="w-full py-2.5 bg-gradient-to-r from-[var(--theme-primary)] to-[var(--theme-primary-dark)] hover:brightness-110 text-white rounded-xl font-bold text-sm transition-all shadow-sm"
                        >
                            Ir a Exámenes
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};
