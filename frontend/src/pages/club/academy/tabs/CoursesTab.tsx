import React, { useState, useEffect, useCallback } from 'react';
import { FiSearch, FiEdit2, FiTrash2, FiPlayCircle } from 'react-icons/fi';
import { coursesService } from '../../../../services/courses.service';
import type { Course } from '../../../../types/courses.types';
import Swal from 'sweetalert2';
import { SkeletonCardGrid } from '../../../../components/ui';

interface CoursesTabProps {
    onEdit?: (course: Course) => void;
}

export const CoursesTab: React.FC<CoursesTabProps> = ({ onEdit }) => {
    const [courses, setCourses] = useState<Course[]>([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [isLoading, setIsLoading] = useState(true);

    const fetchCourses = useCallback(async () => {
        setIsLoading(true);
        try {
            const res = await coursesService.getAll(1, 50);
            setCourses(res.data || []);
        } catch (error) {
            console.error('Error loading courses:', error);
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchCourses();
    }, [fetchCourses]);

    const handleDelete = async (id: string) => {
        const confirm = await Swal.fire({
            title: '¿Eliminar curso?',
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#ef4444',
            confirmButtonText: 'Eliminar',
            cancelButtonText: 'Cancelar',
        });
        if (!confirm.isConfirmed) return;
        try {
            await coursesService.delete(id);
            fetchCourses();
        } catch {
            Swal.fire('Error', 'No se pudo eliminar el curso', 'error');
        }
    };

    const filtered = courses.filter(c =>
        !searchTerm ||
        c.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (c.beltRequired || '').toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="space-y-6">
            {/* Toolbar */}
            <div className="flex flex-col md:flex-row justify-between gap-4">
                <div className="flex flex-1 gap-3 max-w-xl">
                    <div className="relative flex-1">
                        <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                        <input
                            type="text"
                            placeholder="Buscar cursos por título o cinturón..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-10 pr-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[var(--theme-primary)]/20 focus:border-[var(--theme-primary)] transition-all shadow-sm"
                        />
                    </div>
                </div>
            </div>

            {isLoading ? (
                <SkeletonCardGrid count={3} columnsClass="grid-cols-1 md:grid-cols-2 lg:grid-cols-3" cardHeightClass="h-64" />
            ) : filtered.length === 0 ? (
                <div className="theme-card-luxury relative overflow-hidden p-12 flex flex-col items-center text-center">
                    <span className="pointer-events-none absolute top-0 left-0 h-[2.5px] w-28 bg-gradient-to-r from-[var(--theme-primary)] via-[var(--theme-gold)] to-transparent" aria-hidden="true" />
                    <div className="theme-squircle-gold w-14 h-14 mb-4">
                        <FiPlayCircle className="text-2xl" />
                    </div>
                    <p className="font-bold text-gray-800">No hay cursos creados aún</p>
                    <p className="text-xs text-gray-400 mt-1">Crea tu primer curso en el Constructor de Cursos.</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                    {filtered.map((course) => (
                        <div key={course.id} className="theme-card-luxury relative overflow-hidden group flex flex-col hover:border-[var(--theme-primary)]/30 transition-all hover:-translate-y-1 hover:shadow-md">
                            <div className="relative aspect-video bg-gradient-to-br from-red-50/45 via-white to-amber-50/35 overflow-hidden flex items-center justify-center">
                                {course.thumbnailUrl ? (
                                    <img src={course.thumbnailUrl} alt={course.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                                ) : (
                                    <div className="theme-squircle-red w-12 h-12 shadow-sm">
                                        <FiPlayCircle className="text-2xl" />
                                    </div>
                                )}
                                <span className="pointer-events-none absolute bottom-0 left-0 right-0 h-[2.5px] bg-gradient-to-r from-[var(--theme-primary)] via-[var(--theme-gold)] to-transparent" aria-hidden="true" />
                                <span className="absolute top-3 left-3 px-2.5 py-1 bg-white/95 backdrop-blur-sm border border-gray-200/70 rounded-full text-[10px] font-bold text-gray-800 shadow-sm">
                                    {course.beltRequired || 'Todos'}
                                </span>
                            </div>
                            <div className="p-5 flex-1 flex flex-col">
                                <h4 className="font-extrabold text-gray-900 text-base mb-1">{course.title}</h4>
                                <p className="text-xs text-gray-500 mb-4 line-clamp-2">{course.description}</p>
                                <div className="mt-auto flex items-center justify-between pt-3 border-t border-gray-100">
                                    <span className="text-lg font-black text-[var(--theme-primary)]">
                                        {course.isFree || Number(course.price) === 0 ? 'Gratis' : `$${Number(course.price).toFixed(2)}`}
                                    </span>
                                    <div className="flex gap-1.5">
                                        {onEdit && (
                                            <button
                                                onClick={() => onEdit(course)}
                                                className="p-2 text-gray-500 hover:text-[var(--theme-primary)] bg-gray-50 hover:bg-red-50 border border-gray-200/70 rounded-xl transition-colors"
                                                title="Editar"
                                            >
                                                <FiEdit2 size={14} />
                                            </button>
                                        )}
                                        <button
                                            onClick={() => handleDelete(course.id)}
                                            className="p-2 text-gray-500 hover:text-red-600 bg-gray-50 hover:bg-red-50 border border-gray-200/70 rounded-xl transition-colors"
                                            title="Eliminar"
                                        >
                                            <FiTrash2 size={14} />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};
