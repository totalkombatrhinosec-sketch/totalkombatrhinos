import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { FiSearch, FiEdit2, FiTrash2, FiPlayCircle, FiPlus, FiX, FiChevronLeft, FiChevronRight, FiRotateCcw, FiAward } from 'react-icons/fi';
import { coursesService } from '../../../../services/courses.service';
import { beltsService, type Belt } from '../../../../services/belts.service';
import type { Course } from '../../../../types/courses.types';
import Swal from 'sweetalert2';
import { SkeletonCardGrid } from '../../../../components/ui';
import { PremiumSelect } from '../../../../components/ui/PremiumSelect';
import { ProtectedVideoPlayer } from '../../../../components/courses/ProtectedVideoPlayer';

interface CoursesTabProps {
    onEdit?: (course: Course) => void;
    onCreateNew?: () => void;
}

const COURSES_PER_PAGE = 4;

export const CoursesTab: React.FC<CoursesTabProps> = ({ onEdit, onCreateNew }) => {
    const [courses, setCourses] = useState<Course[]>([]);
    const [belts, setBelts] = useState<Belt[]>([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [beltFilter, setBeltFilter] = useState('ALL');
    const [priceFilter, setPriceFilter] = useState<'ALL' | 'FREE' | 'PAID'>('ALL');
    const [sortBy, setSortBy] = useState<'RECENT' | 'TITLE_ASC' | 'PRICE_ASC' | 'PRICE_DESC'>('RECENT');
    const [currentPage, setCurrentPage] = useState(1);
    const [isLoading, setIsLoading] = useState(true);
    const [previewCourse, setPreviewCourse] = useState<Course | null>(null);

    const fetchCourses = useCallback(async () => {
        setIsLoading(true);
        try {
            const res = await coursesService.getAll(1, 100);
            setCourses(res.data || []);
        } catch (error) {
            console.error('Error loading courses:', error);
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchCourses();
        beltsService
            .getAll()
            .then((res) => {
                const sorted = [...(res.data || [])].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
                setBelts(sorted);
            })
            .catch(() => setBelts([]));
    }, [fetchCourses]);

    useEffect(() => {
        setCurrentPage(1);
    }, [searchTerm, beltFilter, priceFilter, sortBy]);

    useEffect(() => {
        if (!previewCourse) return;
        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') setPreviewCourse(null);
        };
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, [previewCourse]);

    const handleDelete = async (id: string) => {
        const confirm = await Swal.fire({
            title: '¿Eliminar curso?',
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#b91c1c',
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

    const hasActiveFilters = searchTerm.trim() !== '' || beltFilter !== 'ALL' || priceFilter !== 'ALL' || sortBy !== 'RECENT';

    const clearFilters = () => {
        setSearchTerm('');
        setBeltFilter('ALL');
        setPriceFilter('ALL');
        setSortBy('RECENT');
    };

    const filteredAndSorted = useMemo(() => {
        const q = searchTerm.trim().toLowerCase();
        const result = courses.filter((c) => {
            const matchesSearch =
                !q ||
                c.title.toLowerCase().includes(q) ||
                (c.description || '').toLowerCase().includes(q) ||
                (c.beltRequired || '').toLowerCase().includes(q);
            const matchesBelt = beltFilter === 'ALL' || (c.beltRequired || '').toLowerCase() === beltFilter.toLowerCase();
            const isCourseFree = c.isFree || Number(c.price) === 0;
            const matchesPrice =
                priceFilter === 'ALL' ||
                (priceFilter === 'FREE' && isCourseFree) ||
                (priceFilter === 'PAID' && !isCourseFree);
            return matchesSearch && matchesBelt && matchesPrice;
        });

        return [...result].sort((a, b) => {
            if (sortBy === 'TITLE_ASC') return a.title.localeCompare(b.title);
            if (sortBy === 'PRICE_ASC') return Number(a.price || 0) - Number(b.price || 0);
            if (sortBy === 'PRICE_DESC') return Number(b.price || 0) - Number(a.price || 0);
            return 0;
        });
    }, [courses, searchTerm, beltFilter, priceFilter, sortBy]);

    const totalItems = filteredAndSorted.length;
    const totalPages = Math.max(1, Math.ceil(totalItems / COURSES_PER_PAGE));
    const safePage = Math.min(currentPage, totalPages);
    const startIndex = (safePage - 1) * COURSES_PER_PAGE;
    const paginatedCourses = filteredAndSorted.slice(startIndex, startIndex + COURSES_PER_PAGE);

    const apiBase = (
        import.meta.env.VITE_API_URL || (import.meta.env.DEV ? 'http://localhost:4000/api' : '/api')
    ).replace(/\/api\/?$/, '');

    return (
        <div className="space-y-6">
            {/* Professional Search, Filters & Action Toolbar */}
            <div className="theme-card-luxury relative overflow-visible bg-white p-4 flex flex-col xl:flex-row xl:items-center gap-3">
                {/* Search Input */}
                <div className="relative flex-1 min-w-[220px]">
                    <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                    <input
                        type="text"
                        placeholder="Buscar por título, descripción o cinturón..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full h-10 pl-10 pr-9 bg-slate-50/70 border border-gray-200 rounded-xl text-sm text-gray-800 placeholder:text-gray-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[var(--theme-primary)]/15 focus:border-[var(--theme-primary)] transition-all"
                    />
                    {searchTerm && (
                        <button
                            type="button"
                            onClick={() => setSearchTerm('')}
                            className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-full text-gray-400 hover:text-gray-700 hover:bg-gray-100"
                            aria-label="Limpiar búsqueda"
                        >
                            <FiX className="text-sm" />
                        </button>
                    )}
                </div>

                {/* Filters + Sort + Action */}
                <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                    <div className="w-[155px]">
                        <PremiumSelect
                            value={beltFilter}
                            onChange={(e) => setBeltFilter(e.target.value)}
                            className="w-full h-10 bg-slate-50/70 border border-gray-200 rounded-xl px-3 text-xs font-semibold text-gray-700"
                        >
                            <option value="ALL">Todos los cinturones</option>
                            {belts.map((b) => (
                                <option key={b.id} value={b.name}>{b.name}</option>
                            ))}
                        </PremiumSelect>
                    </div>

                    <div className="w-[138px]">
                        <PremiumSelect
                            value={priceFilter}
                            onChange={(e) => setPriceFilter(e.target.value as 'ALL' | 'FREE' | 'PAID')}
                            className="w-full h-10 bg-slate-50/70 border border-gray-200 rounded-xl px-3 text-xs font-semibold text-gray-700"
                        >
                            <option value="ALL">Todos los precios</option>
                            <option value="FREE">Gratuitos</option>
                            <option value="PAID">De pago</option>
                        </PremiumSelect>
                    </div>

                    <div className="w-[148px]">
                        <PremiumSelect
                            value={sortBy}
                            onChange={(e) => setSortBy(e.target.value as any)}
                            className="w-full h-10 bg-slate-50/70 border border-gray-200 rounded-xl px-3 text-xs font-semibold text-gray-700"
                        >
                            <option value="RECENT">Más recientes</option>
                            <option value="TITLE_ASC">Título (A–Z)</option>
                            <option value="PRICE_ASC">Menor precio</option>
                            <option value="PRICE_DESC">Mayor precio</option>
                        </PremiumSelect>
                    </div>

                    {hasActiveFilters && (
                        <button
                            type="button"
                            onClick={clearFilters}
                            className="h-10 px-3 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 text-xs font-bold text-gray-600 flex items-center gap-1.5 transition-colors"
                            title="Limpiar filtros"
                        >
                            <FiRotateCcw className="text-xs" />
                            <span>Limpiar</span>
                        </button>
                    )}

                    {onCreateNew && (
                        <button
                            type="button"
                            onClick={onCreateNew}
                            className="h-10 px-4 rounded-xl bg-gradient-to-r from-[var(--theme-primary)] to-[var(--theme-primary-dark)] hover:brightness-110 text-white text-xs sm:text-sm font-bold flex items-center gap-2 shadow-md shadow-red-600/20 whitespace-nowrap transition-all"
                        >
                            <FiPlus className="text-base" />
                            <span>Crear Nuevo Curso</span>
                        </button>
                    )}
                </div>
            </div>

            {/* Content */}
            {isLoading ? (
                <SkeletonCardGrid count={4} columnsClass="grid-cols-1 md:grid-cols-2 lg:grid-cols-4" cardHeightClass="h-64" />
            ) : paginatedCourses.length === 0 ? (
                <div className="theme-card-luxury relative overflow-hidden p-12 flex flex-col items-center text-center">
                    <span className="pointer-events-none absolute top-0 left-0 h-[2.5px] w-28 bg-gradient-to-r from-[var(--theme-primary)] via-[var(--theme-gold)] to-transparent" aria-hidden="true" />
                    <div className="theme-squircle-gold w-14 h-14 mb-4">
                        <FiPlayCircle className="text-2xl" />
                    </div>
                    {hasActiveFilters && courses.length > 0 ? (
                        <>
                            <p className="font-bold text-gray-800">No se encontraron cursos con esos filtros</p>
                            <p className="text-xs text-gray-400 mt-1 mb-4">Prueba cambiando la búsqueda o limpiando los filtros.</p>
                            <button
                                type="button"
                                onClick={clearFilters}
                                className="px-4 py-2 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 text-xs font-bold text-gray-700"
                            >
                                Limpiar filtros
                            </button>
                        </>
                    ) : (
                        <>
                            <p className="font-bold text-gray-800">No hay cursos creados aún</p>
                            <p className="text-xs text-gray-400 mt-1 mb-4">Crea tu primer curso para comenzar tu academia online.</p>
                            {onCreateNew && (
                                <button
                                    type="button"
                                    onClick={onCreateNew}
                                    className="px-4 py-2 rounded-xl bg-gradient-to-r from-[var(--theme-primary)] to-[var(--theme-primary-dark)] text-white text-xs font-bold flex items-center gap-1.5"
                                >
                                    <FiPlus /> Crear Nuevo Curso
                                </button>
                            )}
                        </>
                    )}
                </div>
            ) : (
                <>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                        {paginatedCourses.map((course) => {
                            const rawThumb = course.thumbnailUrl?.trim();
                            const ytMatch = course.videoUrl?.match(
                                /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/
                            );
                            const resolvedThumb = rawThumb
                                ? rawThumb.startsWith('http') || rawThumb.startsWith('data:')
                                    ? rawThumb
                                    : `${apiBase}${rawThumb.startsWith('/') ? '' : '/'}${rawThumb}`
                                : ytMatch
                                  ? `https://img.youtube.com/vi/${ytMatch[1]}/hqdefault.jpg`
                                  : null;

                            return (
                                <div key={course.id} className="theme-card-luxury relative overflow-hidden group flex flex-col hover:border-[var(--theme-primary)]/30 transition-all hover:-translate-y-1 hover:shadow-md">
                                    <div
                                        onClick={() => course.videoUrl && setPreviewCourse(course)}
                                        className={`relative aspect-video bg-gradient-to-br from-red-50/45 via-white to-amber-50/35 overflow-hidden flex items-center justify-center ${
                                            course.videoUrl ? 'cursor-pointer' : ''
                                        }`}
                                        title={course.videoUrl ? 'Ver video del curso' : undefined}
                                    >
                                        {resolvedThumb ? (
                                            <>
                                                <img
                                                    src={resolvedThumb}
                                                    alt={course.title}
                                                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                                                />
                                                {course.videoUrl && (
                                                    <div className="absolute inset-0 bg-black/25 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                                        <span className="w-12 h-12 rounded-full bg-white/95 text-[var(--theme-primary)] flex items-center justify-center shadow-xl scale-95 group-hover:scale-100 transition-transform">
                                                            <FiPlayCircle className="text-3xl" />
                                                        </span>
                                                    </div>
                                                )}
                                            </>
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
                                        <h4 className="font-extrabold text-gray-900 text-base mb-1 line-clamp-1">{course.title}</h4>
                                        <p className="text-xs text-gray-500 mb-4 line-clamp-2">{course.description}</p>
                                        <div className="mt-auto flex items-center justify-between pt-3 border-t border-gray-100">
                                            <span className="text-lg font-black text-[var(--theme-primary)]">
                                                {course.isFree || Number(course.price) === 0 ? 'Gratis' : `$${Number(course.price).toFixed(2)}`}
                                            </span>
                                            <div className="flex gap-1.5">
                                                {onEdit && (
                                                    <button
                                                        onClick={() => onEdit(course)}
                                                        className="p-2 text-gray-500 hover:text-gray-900 bg-gray-50 hover:bg-gray-100 border border-gray-200/70 rounded-xl transition-colors"
                                                        title="Editar"
                                                    >
                                                        <FiEdit2 size={14} />
                                                    </button>
                                                )}
                                                <button
                                                    onClick={() => handleDelete(course.id)}
                                                    className="p-2 text-gray-500 hover:text-gray-900 bg-gray-50 hover:bg-gray-100 border border-gray-200/70 rounded-xl transition-colors"
                                                    title="Eliminar"
                                                >
                                                    <FiTrash2 size={14} />
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>

                    {/* Pagination Bar (4 per page) */}
                    <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
                        <p className="text-xs font-medium text-gray-500">
                            Mostrando <span className="font-bold text-gray-900">{startIndex + 1}–{Math.min(startIndex + COURSES_PER_PAGE, totalItems)}</span> de{' '}
                            <span className="font-bold text-gray-900">{totalItems}</span> {totalItems === 1 ? 'curso' : 'cursos'}
                        </p>

                        <div className="flex items-center gap-1.5">
                            <button
                                type="button"
                                disabled={safePage <= 1}
                                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                                className="h-9 px-3 rounded-xl border border-gray-200 bg-white text-xs font-bold text-gray-700 hover:bg-gray-50 disabled:opacity-45 disabled:cursor-not-allowed flex items-center gap-1 transition-colors"
                            >
                                <FiChevronLeft /> Anterior
                            </button>

                            {Array.from({ length: totalPages }, (_, idx) => idx + 1).map((page) => (
                                <button
                                    key={page}
                                    type="button"
                                    onClick={() => setCurrentPage(page)}
                                    className={`h-9 w-9 rounded-xl text-xs font-extrabold border transition-all ${
                                        page === safePage
                                            ? 'bg-[var(--theme-primary)] border-[var(--theme-primary)] text-white shadow-sm'
                                            : 'bg-white border-gray-200 text-gray-700 hover:bg-gray-50'
                                    }`}
                                >
                                    {page}
                                </button>
                            ))}

                            <button
                                type="button"
                                disabled={safePage >= totalPages}
                                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                                className="h-9 px-3 rounded-xl border border-gray-200 bg-white text-xs font-bold text-gray-700 hover:bg-gray-50 disabled:opacity-45 disabled:cursor-not-allowed flex items-center gap-1 transition-colors"
                            >
                                Siguiente <FiChevronRight />
                            </button>
                        </div>
                    </div>
                </>
            )}

            {/* Premium Video Preview Modal */}
            {previewCourse && (
                    <div
                        className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/80 backdrop-blur-md"
                        onClick={() => setPreviewCourse(null)}
                    >
                        <div
                            className="relative w-full max-w-4xl rounded-[24px] overflow-hidden bg-[#0f0b0e] border border-[#fbd36a]/50 shadow-[0_24px_80px_rgba(0,0,0,0.85),0_0_32px_rgba(251,211,106,0.14)] flex flex-col"
                            onClick={(e) => e.stopPropagation()}
                        >
                            {/* Gold top hairline */}
                            <span
                                className="pointer-events-none absolute top-0 left-0 right-0 h-[2.5px] bg-gradient-to-r from-[#b91c1c] via-[#fbd36a] to-[#b91c1c] z-10"
                                aria-hidden="true"
                            />

                            {/* Modal Header */}
                            <div className="px-5 sm:px-6 py-4 flex items-center justify-between gap-4 border-b border-white/10 bg-gradient-to-r from-[#1a0d11] via-[#120d11] to-[#1a130b]">
                                <div className="min-w-0 flex items-center gap-3">
                                    <span className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#dc2626] to-[#7f1d1d] border border-[#fbd36a]/50 text-white flex items-center justify-center shrink-0 shadow-md">
                                        <FiPlayCircle className="text-xl" />
                                    </span>
                                    <div className="min-w-0">
                                        <div className="flex items-center gap-2 flex-wrap">
                                            <h3 className="text-base sm:text-lg font-extrabold text-white truncate">
                                                {previewCourse.title}
                                            </h3>
                                            <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#fbd36a]/15 text-[#fbd36a] border border-[#fbd36a]/30 shrink-0">
                                                <FiAward className="text-[11px]" />
                                                {previewCourse.beltRequired || 'Todos'}
                                            </span>
                                        </div>
                                        <p className="text-xs text-gray-400 truncate mt-0.5">
                                            Vista previa del curso
                                        </p>
                                    </div>
                                </div>

                                <button
                                    type="button"
                                    onClick={() => setPreviewCourse(null)}
                                    className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center shrink-0 transition-colors"
                                    aria-label="Cerrar video"
                                >
                                    <FiX className="text-lg" />
                                </button>
                            </div>

                            {/* 16:9 Protected Player Area */}
                            <ProtectedVideoPlayer
                                videoUrl={previewCourse.videoUrl}
                                title={previewCourse.title}
                                allowExternalFallback
                            />

                            {/* Modal Footer */}
                            <div className="px-5 sm:px-6 py-4 bg-[#120e12] border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                                <p className="text-xs sm:text-sm text-gray-300 line-clamp-2 flex-1">
                                    {previewCourse.description}
                                </p>
                                <div className="flex items-center gap-2 shrink-0">
                                    {onEdit && (
                                        <button
                                            type="button"
                                            onClick={() => {
                                                const toEdit = previewCourse;
                                                setPreviewCourse(null);
                                                onEdit(toEdit);
                                            }}
                                            className="h-9 px-4 rounded-xl bg-gradient-to-b from-[#dc2626] to-[#881318] border border-[#fbd36a]/70 text-white text-xs font-extrabold flex items-center gap-1.5 hover:brightness-110 transition-all"
                                        >
                                            <FiEdit2 />
                                            <span>Editar curso</span>
                                        </button>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
            )}
        </div>
    );
};
