import React, { useState } from 'react';
import { FiEye, FiMoreVertical, FiUsers } from 'react-icons/fi';
import { useNavigate } from 'react-router-dom';
import { ClassGroup } from '../../../../services/classes.service';
import { SkeletonTableRows } from '../../../../components/ui';

interface ClassesTableProps {
    classes: ClassGroup[];
    isLoading: boolean;
}

export const ClassesTable: React.FC<ClassesTableProps> = ({ classes, isLoading }) => {
    const navigate = useNavigate();
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 5;

    const sortedClasses = [...classes].sort((a, b) => {
        const timeA = a.scheduleTemplate?.startTime || '23:59';
        const timeB = b.scheduleTemplate?.startTime || '23:59';
        return timeA.localeCompare(timeB);
    });

    const totalPages = Math.ceil(sortedClasses.length / itemsPerPage);
    const currentClasses = sortedClasses.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

    const formatDays = (template?: any) => {
        if (!template || !template.daysOfWeek) return 'Sin horario';
        const days = template.daysOfWeek.map((d: string) => d.substring(0, 3));
        return days.join(' - ');
    };

    const formatTime = (template?: any) => {
        if (!template) return 'Sin horario';
        return `${template.startTime.substring(0,5)} - ${template.endTime.substring(0,5)}`;
    };

    return (
        <div className="theme-card-luxury overflow-hidden relative">
            <span className="pointer-events-none absolute top-0 left-0 h-[2.5px] w-28 bg-gradient-to-r from-[var(--theme-primary)] via-[var(--theme-gold)] to-transparent z-10" aria-hidden="true" />
            <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-gray-50/40">
                <h3 className="text-base font-extrabold text-gray-900 flex items-center gap-2">
                    <span className="w-1 h-4 rounded-full bg-[var(--theme-primary)]" />
                    <span>Listado de Clases</span>
                </h3>
                <span className="text-xs font-bold text-gray-600 bg-white border border-gray-200/80 px-3 py-1 rounded-full shadow-sm">
                    {classes.length} clase{classes.length === 1 ? '' : 's'}
                </span>
            </div>
            <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse min-w-[1100px]">
                    <thead>
                        <tr className="border-b border-gray-100 text-[11px] uppercase tracking-wider text-gray-400 font-semibold bg-gray-50/50">
                            <th className="p-4 rounded-tl-2xl">Clase</th>
                            <th className="p-4">Nivel</th>
                            <th className="p-4">Cinturón</th>
                            <th className="p-4">Instructor</th>
                            <th className="p-4">Días</th>
                            <th className="p-4">Horario</th>
                            <th className="p-4">Alumnos</th>
                            <th className="p-4 text-center">Asistencia</th>
                            <th className="p-4 text-center rounded-tr-2xl">Estado</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50 text-sm">
                        {isLoading ? (
                            <SkeletonTableRows rows={5} columns={9} />
                        ) : classes.length === 0 ? (
                            <tr><td colSpan={9} className="p-8 text-center text-gray-400">No hay clases creadas. Haz clic en "Nueva clase" para comenzar.</td></tr>
                        ) : (
                            currentClasses.map((cls) => {
                                const enrolled = cls.enrolled || 0;
                                const capacity = cls.capacity || 1;
                                const occupancy = Math.min((enrolled / capacity) * 100, 100);
                                
                                return (
                                    <tr
                                        key={cls.id}
                                        onClick={() => navigate(`/club/courses/${cls.id}`)}
                                        className="hover:bg-gray-50/50 transition-colors group cursor-pointer"
                                    >
                                        <td className="p-4">
                                            <div className="flex items-center gap-3">
                                                <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 -rotate-3 ${
                                                    cls.level === 'Intermedios'
                                                        ? 'theme-squircle-gold text-gray-950'
                                                        : cls.level === 'Avanzados' || cls.level === 'Competición'
                                                            ? 'theme-squircle-red text-white'
                                                            : 'theme-squircle-dark text-white'
                                                }`}>
                                                    <FiUsers className="text-sm" />
                                                </div>
                                                <div>
                                                    <p className="font-bold text-gray-900 group-hover:text-[var(--theme-primary)] transition-colors">{cls.name}</p>
                                                    <p className="text-[10px] text-gray-500">{cls.subtitle || 'Sin subtítulo'}</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="p-4">
                                            <span className={`px-2.5 py-1 rounded-full border text-[10px] font-bold ${
                                                cls.level === 'Intermedios'
                                                    ? 'bg-amber-50 text-amber-800 border-amber-200'
                                                    : cls.level === 'Avanzados' || cls.level === 'Competición'
                                                        ? 'bg-red-50 text-[var(--theme-primary)] border-red-200'
                                                        : 'bg-gray-100 text-gray-800 border-gray-200'
                                            }`}>
                                                {cls.level || 'General'}
                                            </span>
                                        </td>
                                        <td className="p-4">
                                            <span className={`px-2 py-1 rounded text-[10px] font-bold border border-gray-200 bg-gray-50 text-gray-700`}>
                                                {cls.beltColor || 'Todos'}
                                            </span>
                                        </td>
                                        <td className="p-4">
                                            <div className="flex items-center gap-2">
                                                <img src={`https://ui-avatars.com/api/?name=${(cls.instructorName || 'Inst').replace(' ', '+')}&background=random&size=30`} className="w-7 h-7 rounded-full" alt="avatar" />
                                                <div>
                                                    <p className="font-semibold text-gray-800 text-xs">{cls.instructorName || 'No asignado'}</p>
                                                    <p className="text-[10px] text-gray-500">{cls.instructorDegree || ''}</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="p-4">
                                            <p className="text-gray-600 text-xs font-medium">{formatDays(cls.scheduleTemplate)}</p>
                                        </td>
                                        <td className="p-4">
                                            <p className="text-gray-800 font-semibold text-xs">{formatTime(cls.scheduleTemplate)}</p>
                                            <p className="text-[10px] text-gray-500">Plantilla</p>
                                        </td>
                                        <td className="p-4">
                                            <div className="w-24">
                                                <div className="flex justify-between text-[10px] text-gray-500 mb-1">
                                                    <span>{enrolled} / {capacity}</span>
                                                </div>
                                                <div className="w-full bg-gray-100 rounded-full h-1.5 overflow-hidden">
                                                    <div className={`h-1.5 rounded-full ${occupancy >= 100 ? 'bg-red-600' : 'bg-gradient-to-r from-[var(--theme-primary)] to-[var(--theme-gold)]'}`} style={{ width: `${occupancy}%` }}></div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="p-4 text-center">
                                            {cls.attendanceRate !== null && cls.attendanceRate !== undefined ? (
                                                <span className="px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 font-bold text-xs">
                                                    {cls.attendanceRate}%
                                                </span>
                                            ) : (
                                                <span className="text-gray-400 font-bold text-xs">-</span>
                                            )}
                                        </td>
                                        <td className="p-4 text-center">
                                            <span className="px-2.5 py-1 rounded-md bg-green-50 text-green-600 font-bold text-[10px]">
                                                {cls.status || 'Activa'}
                                            </span>
                                        </td>
                                    </tr>
                                );
                            })
                        )}
                    </tbody>
                </table>
            </div>
            
            <div className="p-4 border-t border-gray-100 flex justify-between items-center text-xs text-gray-500">
                <span>Mostrando {currentClasses.length} de {classes.length} clases</span>
                {totalPages > 1 && (
                    <div className="flex items-center gap-1">
                        <button 
                            onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                            disabled={currentPage === 1}
                            className="px-2 py-1 border border-gray-200 rounded text-gray-400 hover:bg-gray-50 disabled:opacity-50"
                        >&lt;</button>
                        
                        {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
                            <button 
                                key={page}
                                onClick={() => setCurrentPage(page)}
                                className={`px-2.5 py-1 rounded font-bold ${currentPage === page ? 'bg-[var(--theme-primary)] text-white' : 'border border-gray-200 hover:bg-gray-50'}`}
                            >
                                {page}
                            </button>
                        ))}

                        <button 
                            onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                            disabled={currentPage === totalPages}
                            className="px-2 py-1 border border-gray-200 rounded hover:bg-gray-50 disabled:opacity-50"
                        >&gt;</button>
                    </div>
                )}
            </div>
        </div>
    );
};
