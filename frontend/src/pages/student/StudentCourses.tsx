import React, { useCallback, useEffect, useState } from 'react';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import Swal from 'sweetalert2';
import { FiX, FiCheckCircle, FiBookOpen, FiAward } from 'react-icons/fi';
import { StudentLayout } from '../../components/layout/StudentLayout';
import { Skeleton } from '../../components/ui';
import { useUrlTab } from '../../hooks/useUrlTab';
import { Course } from '../../types/courses.types';
import { coursesService } from '../../services/courses.service';
import { studentPortalService } from '../../services/studentPortal.service';
import { useAuthStore } from '../../store/auth.store';
import api from '../../services/api';
import { ProtectedVideoPlayer } from '../../components/courses/ProtectedVideoPlayer';
import { CourseCard } from '../../components/courses/CourseCard';
import '../../components/courses/CourseCard.css';

const StudentCourses: React.FC = () => {
    const { user } = useAuthStore();
    const [activeTab, setActiveTab] = useUrlTab<'cursos' | 'certificados'>('cursos', ['cursos', 'certificados']);
    const [courses, setCourses] = useState<Course[]>([]);
    const [enrollments, setEnrollments] = useState<any[]>([]);
    const [certificates, setCertificates] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [submittingId, setSubmittingId] = useState<string | null>(null);
    const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
    const [protectedVideoUrl, setProtectedVideoUrl] = useState<string | null>(null);
    const [isLoadingVideo, setIsLoadingVideo] = useState(false);

    const openCourseDetail = async (course: Course) => {
        setSelectedCourse(course);
        setProtectedVideoUrl(null);
        const enrolled = enrollments.some((e) => e.courseId === course.id);
        if (!enrolled) return;
        setIsLoadingVideo(true);
        try {
            const { data } = await api.get(`/courses/${course.id}`);
            setProtectedVideoUrl(data?.data?.videoUrl || null);
        } catch {
            setProtectedVideoUrl(null);
        } finally {
            setIsLoadingVideo(false);
        }
    };

    const fetchData = useCallback(async () => {
        setIsLoading(true);
        try {
            const [coursesData, enrollmentsRes, certs] = await Promise.all([
                coursesService.getAvailableCourses(),
                coursesService.getEnrollments({ page: 1, limit: 100 }).catch(() => ({ data: [] })),
                studentPortalService.getMyCertificates().catch(() => []),
            ]);
            setCourses(coursesData || []);
            setEnrollments(enrollmentsRes?.data || []);
            setCertificates(certs || []);
        } catch (error) {
            console.error('Error fetching courses:', error);
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    const getEnrollmentForCourse = (courseId: string) =>
        enrollments.find((e) => e.courseId === courseId);

    const handleEnrollOrBuy = async (course: Course) => {
        const existing = getEnrollmentForCourse(course.id);
        if (existing) {
            openCourseDetail(course);
            return;
        }

        if (!course.isFree) {
            const confirm = await Swal.fire({
                title: `Inscribirse a ${course.title}`,
                text: `Costo del curso: $${Number(course.price).toFixed(2)}. ¿Confirmas tu inscripción?`,
                icon: 'question',
                showCancelButton: true,
                confirmButtonText: 'Confirmar',
                cancelButtonText: 'Cancelar',
                confirmButtonColor: '#dc2626',
            });
            if (!confirm.isConfirmed) return;
        }

        setSubmittingId(course.id);
        try {
            await coursesService.createEnrollment({ courseId: course.id });
            await fetchData();
            setSelectedCourse(null);
            Swal.fire({
                icon: 'success',
                title: '¡Inscripción exitosa!',
                text: `Ya estás inscrito en "${course.title}".`,
                timer: 1800,
                showConfirmButton: false,
            });
        } catch (error: any) {
            Swal.fire(
                'No se pudo completar',
                error?.response?.data?.message || 'Error al inscribirse al curso.',
                'error'
            );
        } finally {
            setSubmittingId(null);
        }
    };

    const selectedEnrollment = selectedCourse ? getEnrollmentForCourse(selectedCourse.id) : undefined;

    return (
        <StudentLayout>
            <div className="space-y-5">
                <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
                    <h1 className="text-xl sm:text-2xl font-extrabold text-gray-900">Academia y Cursos</h1>
                    <p className="text-xs sm:text-sm text-gray-500 mt-0.5">
                        Cursos disponibles para tu cinturón y certificados obtenidos.
                    </p>
                </div>

                <div className="flex items-center gap-2">
                    <button
                        type="button"
                        onClick={() => setActiveTab('cursos')}
                        className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all ${
                            activeTab === 'cursos'
                                ? 'bg-red-600 text-white shadow-sm'
                                : 'bg-white text-gray-600 border border-gray-200'
                        }`}
                    >
                        Cursos Disponibles ({courses.length})
                    </button>
                    <button
                        type="button"
                        onClick={() => setActiveTab('certificados')}
                        className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all ${
                            activeTab === 'certificados'
                                ? 'bg-red-600 text-white shadow-sm'
                                : 'bg-white text-gray-600 border border-gray-200'
                        }`}
                    >
                        Mis Certificados ({certificates.length})
                    </button>
                </div>

                {isLoading ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                        {[1, 2, 3].map((i) => (
                            <Skeleton key={i} className="h-64 w-full rounded-2xl" />
                        ))}
                    </div>
                ) : activeTab === 'cursos' ? (
                    courses.length > 0 ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                            {courses.map((course) => {
                                const enrollment = getEnrollmentForCourse(course.id);
                                return (
                                    <CourseCard
                                        key={course.id}
                                        course={course}
                                        isEnrolled={Boolean(enrollment)}
                                        enrollmentStatus={enrollment?.status}
                                        isSubmitting={submittingId === course.id}
                                        onView={(c) => setSelectedCourse(c)}
                                        onBuy={(c) => handleEnrollOrBuy(c)}
                                    />
                                );
                            })}
                        </div>
                    ) : (
                        <div className="bg-white rounded-2xl p-8 text-center border border-gray-100">
                            <p className="text-gray-700 font-semibold">No tienes cursos disponibles por el momento.</p>
                            <p className="text-xs text-gray-500 mt-1">Consulta con tu instructor sobre los requisitos de cinta.</p>
                        </div>
                    )
                ) : certificates.length === 0 ? (
                    <div className="bg-white rounded-2xl p-8 text-center text-sm text-gray-500 border border-gray-100">
                        Aún no tienes certificados de cursos emitidos.
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {certificates.map((cert: any) => (
                            <div
                                key={cert.id}
                                className="bg-white rounded-2xl p-5 border border-amber-200/70 shadow-sm flex items-start gap-3.5"
                            >
                                <div className="w-11 h-11 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
                                    <FiAward className="text-xl" />
                                </div>
                                <div className="min-w-0">
                                    <h3 className="font-extrabold text-base text-gray-900 truncate">
                                        {cert.course?.title || 'Curso Completado'}
                                    </h3>
                                    <p className="text-xs text-gray-500 mt-0.5">
                                        Emitido el {cert.issuedAt ? format(new Date(cert.issuedAt), 'dd MMM yyyy', { locale: es }) : '—'}
                                    </p>
                                    <p className="text-xs font-mono text-gray-600 mt-1.5">
                                        Código: {cert.certificateCode}
                                    </p>
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {selectedCourse && (
                    <div
                        className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
                        onClick={() => setSelectedCourse(null)}
                    >
                        <div
                            className="bg-white text-gray-900 rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 shadow-2xl relative"
                            onClick={(e) => e.stopPropagation()}
                        >
                            <button
                                type="button"
                                onClick={() => setSelectedCourse(null)}
                                aria-label="Cerrar detalle del curso"
                                className="absolute top-4 right-4 text-gray-400 hover:text-gray-700"
                            >
                                <FiX size={20} />
                            </button>

                            <div className="flex items-center gap-3 mb-4 pr-6">
                                <div className="w-10 h-10 rounded-xl bg-red-50 text-red-600 flex items-center justify-center shrink-0">
                                    <FiBookOpen size={20} />
                                </div>
                                <div>
                                    <h2 className="text-lg sm:text-xl font-bold">{selectedCourse.title}</h2>
                                    <p className="text-xs text-gray-500">
                                        {selectedCourse.isFree ? 'Curso Gratuito' : `Precio: $${Number(selectedCourse.price).toFixed(2)}`}
                                        {selectedCourse.beltRequired ? ` • Cinta requerida: ${selectedCourse.beltRequired}` : ''}
                                    </p>
                                </div>
                            </div>

                            {selectedEnrollment && (
                                <div className="mb-4 rounded-xl overflow-hidden border border-gray-200 bg-black">
                                    {isLoadingVideo ? (
                                        <div className="aspect-video flex items-center justify-center text-xs text-gray-300">
                                            Cargando contenido protegido...
                                        </div>
                                    ) : protectedVideoUrl ? (
                                        <ProtectedVideoPlayer
                                            videoUrl={protectedVideoUrl}
                                            title={selectedCourse.title}
                                            watermarkText={`${user?.firstName || ''} ${user?.lastName || ''} • ${user?.email || ''}`.trim()}
                                            allowExternalFallback={false}
                                        />
                                    ) : null}
                                </div>
                            )}

                            <p className="text-sm text-gray-600 leading-relaxed mb-6">
                                {selectedCourse.description || 'Sin descripción adicional.'}
                            </p>

                            <div className="flex flex-wrap items-center justify-end gap-3">
                                <button
                                    type="button"
                                    onClick={() => setSelectedCourse(null)}
                                    className="px-4 py-2 rounded-xl border border-gray-200 text-sm font-semibold text-gray-600 hover:bg-gray-50"
                                >
                                    Cerrar
                                </button>

                                {selectedEnrollment ? (
                                    <span className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-50 text-emerald-700 text-sm font-bold">
                                        <FiCheckCircle />
                                        {selectedEnrollment.status === 'COMPLETED' ? 'Curso Completado' : 'Ya estás inscrito'}
                                    </span>
                                ) : (
                                    <button
                                        type="button"
                                        disabled={submittingId === selectedCourse.id}
                                        onClick={() => handleEnrollOrBuy(selectedCourse)}
                                        className="px-5 py-2 rounded-xl bg-red-600 text-white text-sm font-bold hover:bg-red-700 disabled:opacity-60"
                                    >
                                        {submittingId === selectedCourse.id
                                            ? 'Procesando...'
                                            : selectedCourse.isFree
                                                ? 'Inscribirme Gratis'
                                                : 'Comprar e Inscribirme'}
                                    </button>
                                )}
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </StudentLayout>
    );
};

export default StudentCourses;
