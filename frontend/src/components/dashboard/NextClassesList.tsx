import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiMoreVertical } from 'react-icons/fi';
import type { ClubDashboardMetrics } from '../../services/analytics.service';
import { SkeletonList } from '../ui';

interface NextClassesListProps {
    classes?: ClubDashboardMetrics['upcomingClasses'];
    isLoading?: boolean;
}

export const NextClassesList: React.FC<NextClassesListProps> = ({ classes = [], isLoading = false }) => {
    const navigate = useNavigate();
    const [openMenuId, setOpenMenuId] = useState<string | null>(null);

    return (
        <div className="theme-card-luxury p-6 h-full flex flex-col">
            <span
                className="pointer-events-none absolute top-0 left-0 h-[2.5px] w-24 bg-gradient-to-r from-[var(--theme-gold)] via-[var(--theme-primary)] to-transparent"
                aria-hidden="true"
            />
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-lg font-extrabold text-gray-900 flex items-center gap-2.5">
                    <span className="w-1 h-5 rounded-full bg-[var(--theme-primary)]" />
                    <span>Próximas Clases</span>
                </h2>
                <button
                    onClick={() => navigate('/club/courses')}
                    className="text-sm text-[var(--theme-primary)] font-semibold hover:underline transition-colors"
                >
                    Ver todas
                </button>
            </div>

            {isLoading ? (
                <SkeletonList rows={3} className="space-y-4" />
            ) : classes.length === 0 ? (
                <p className="text-sm text-gray-400 text-center py-8">No hay clases registradas aún.</p>
            ) : (
                <div className="space-y-6">
                    {classes.map((cls) => (
                        <div
                            key={cls.id}
                            onClick={() => navigate(`/club/courses/${cls.id}`)}
                            className="flex items-center justify-between group cursor-pointer hover:bg-gray-50/60 p-2 rounded-xl transition-colors relative"
                        >
                            <div className="flex items-center space-x-4">
                                <div className="text-right w-12">
                                    <p className="text-sm font-semibold text-gray-800">{cls.timeStart}</p>
                                    <p className="text-xs text-gray-400">{cls.timeEnd}</p>
                                </div>
                                <div className="relative w-8 h-8 flex items-center justify-center">
                                    <div className={`w-8 h-2 ${cls.beltColor || 'bg-purple-500'} transform -rotate-12 rounded-sm shadow-sm`}></div>
                                </div>
                                <div>
                                    <p className="text-sm font-bold text-gray-800">{cls.name}</p>
                                    <p className="text-xs text-gray-500">{cls.belt}</p>
                                </div>
                            </div>

                            <div className="flex items-center space-x-3 w-1/3 justify-end relative">
                                <div className="text-right">
                                    <p className="text-xs font-semibold text-gray-800">{cls.instructor}</p>
                                    <p className="text-[10px] text-gray-400 flex items-center justify-end">
                                        <span className="mr-1">📍</span> {cls.location}
                                    </p>
                                </div>
                                <button
                                    type="button"
                                    aria-label={`Opciones de ${cls.name}`}
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        setOpenMenuId((prev) => (prev === cls.id ? null : cls.id));
                                    }}
                                    className="p-1.5 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors"
                                >
                                    <FiMoreVertical />
                                </button>

                                {openMenuId === cls.id && (
                                    <div
                                        onClick={(e) => e.stopPropagation()}
                                        className="absolute right-0 top-9 w-44 bg-white rounded-xl shadow-lg border border-gray-100 py-1.5 z-30"
                                    >
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setOpenMenuId(null);
                                                navigate(`/club/courses/${cls.id}`);
                                            }}
                                            className="w-full text-left px-3.5 py-2 text-xs font-medium text-gray-700 hover:bg-gray-50"
                                        >
                                            Ver detalle de clase
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setOpenMenuId(null);
                                                navigate('/club/attendance');
                                            }}
                                            className="w-full text-left px-3.5 py-2 text-xs font-medium text-gray-700 hover:bg-gray-50"
                                        >
                                            Tomar asistencia
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setOpenMenuId(null);
                                                navigate('/club/courses');
                                            }}
                                            className="w-full text-left px-3.5 py-2 text-xs font-medium text-gray-700 hover:bg-gray-50"
                                        >
                                            Ver todas las clases
                                        </button>
                                    </div>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};
