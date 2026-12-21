import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import {
    FiAward,
    FiBookOpen,
    FiCalendar,
    FiCheckSquare,
    FiClock,
    FiCreditCard,
    FiMapPin,
    FiMaximize,
    FiMessageSquare,
    FiShoppingBag,
    FiStar,
} from 'react-icons/fi';
import { StudentLayout, useStudentPortal } from '../../components/layout/StudentLayout';
import { BeltIcon } from '../../components/ui/BeltIcon';
import { Skeleton } from '../../components/ui';
import { useAuthStore } from '../../store/auth.store';
import { analyticsService, type StudentDashboardMetrics } from '../../services/analytics.service';
import { studentPortalService } from '../../services/studentPortal.service';

const StudentDashboard: React.FC = () => {
    const { user } = useAuthStore();
    const { student, openQrModal } = useStudentPortal();
    const [metrics, setMetrics] = useState<StudentDashboardMetrics | null>(null);
    const [classes, setClasses] = useState<any[]>([]);
    const [notes, setNotes] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        Promise.allSettled([
            analyticsService.getStudentMetrics().then(setMetrics),
            studentPortalService.getMyClasses().then(setClasses),
            studentPortalService.getMyNotes().then(setNotes),
        ]).finally(() => setIsLoading(false));
    }, []);

    const nextPaymentText = metrics?.nextPaymentDate
        ? format(new Date(metrics.nextPaymentDate), 'dd MMM', { locale: es })
        : 'Al día';

    const beltName = student?.beltLevel || metrics?.beltLevel || 'Blanco';
    const firstName = user?.firstName || 'Atleta';
    const todayLabel = format(new Date(), "EEEE, d 'de' MMMM", { locale: es });

    const quickLinks = [
        { to: '/student/attendance', label: 'Asistencias', sub: 'Historial y porcentaje', icon: FiCheckSquare, color: 'bg-emerald-50 text-emerald-600' },
        { to: '/student/progress', label: 'Progreso TKD', sub: 'Cinturones y certificados', icon: FiAward, color: 'bg-amber-50 text-amber-600' },
        { to: '/student/payments', label: 'Mis Pagos', sub: 'Cuotas y membresía', icon: FiCreditCard, color: 'bg-blue-50 text-blue-600' },
        { to: '/student/events', label: 'Eventos', sub: 'Torneos y seminarios', icon: FiCalendar, color: 'bg-purple-50 text-purple-600' },
        { to: '/student/courses', label: 'Academia', sub: 'Cursos disponibles', icon: FiBookOpen, color: 'bg-indigo-50 text-indigo-600' },
        { to: '/student/store', label: 'Tienda', sub: 'Uniformes y equipo', icon: FiShoppingBag, color: 'bg-rose-50 text-rose-600' },
    ];

    return (
        <StudentLayout>
            <div className="space-y-5">
                {/* Clean Welcome Header */}
                <section className="bg-white rounded-3xl p-5 sm:p-6 border border-gray-100 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="space-y-1.5">
                        <p className="text-xs font-semibold text-gray-400 capitalize">{todayLabel}</p>
                        <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight">
                            ¡Bienvenido, <span className="text-red-600">{firstName}</span>!
                        </h1>
                        <div className="flex flex-wrap items-center gap-2 pt-1">
                            {student?.customId && (
                                <span className="px-2.5 py-1 rounded-lg bg-gray-100 text-gray-700 text-xs font-bold">
                                    {student.customId}
                                </span>
                            )}
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-50 border border-amber-200/70 text-amber-900 text-xs font-bold">
                                <BeltIcon name={beltName} size="sm" />
                                {beltName}
                            </span>
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-red-50 text-red-700 text-xs font-bold">
                                <FiStar className="text-[11px]" />
                                {metrics?.points ?? student?.points ?? 0} pts
                            </span>
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={openQrModal}
                        disabled={!student}
                        className="w-full sm:w-auto flex items-center justify-center gap-2.5 px-5 py-3 rounded-2xl bg-gradient-to-r from-red-600 to-red-700 hover:brightness-110 text-white font-bold text-sm shadow-md shadow-red-600/20 transition-all disabled:opacity-50 shrink-0"
                    >
                        <FiMaximize className="text-base" />
                        <span>Ver Mi Carnet QR</span>
                    </button>
                </section>

                {/* 4 KPI Cards: 2x2 on Mobile/Tablet, 4-col on Desktop */}
                <section className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
                    <div className="bg-white rounded-2xl p-4 sm:p-5 border border-gray-100 shadow-sm">
                        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Puntos</p>
                        <div className="text-2xl sm:text-3xl font-extrabold text-red-600 mt-1.5">
                            {isLoading ? <Skeleton className="h-8 w-16" /> : (metrics?.points ?? 0)}
                        </div>
                        <p className="text-[11px] text-gray-400 mt-1">Ranking del club</p>
                    </div>

                    <div className="bg-white rounded-2xl p-4 sm:p-5 border border-gray-100 shadow-sm">
                        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Cinturón</p>
                        <div className="text-lg sm:text-xl font-extrabold text-gray-900 mt-1.5 truncate">
                            {isLoading ? <Skeleton className="h-7 w-24" /> : beltName}
                        </div>
                        <p className="text-[11px] text-gray-400 mt-1">Grado actual</p>
                    </div>

                    <div className="bg-white rounded-2xl p-4 sm:p-5 border border-gray-100 shadow-sm">
                        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Asistencias</p>
                        <div className="text-2xl sm:text-3xl font-extrabold text-emerald-600 mt-1.5">
                            {isLoading ? <Skeleton className="h-8 w-14" /> : (metrics?.attendanceCount ?? 0)}
                        </div>
                        <p className="text-[11px] text-gray-400 mt-1">Clases asistidas</p>
                    </div>

                    <div className="bg-white rounded-2xl p-4 sm:p-5 border border-gray-100 shadow-sm">
                        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Próximo Pago</p>
                        <div className="text-xl sm:text-2xl font-extrabold text-amber-600 mt-1.5 capitalize">
                            {isLoading ? <Skeleton className="h-7 w-20" /> : nextPaymentText}
                        </div>
                        <p className="text-[11px] text-gray-400 mt-1">
                            {metrics?.nextPaymentAmount ? `$${Number(metrics.nextPaymentAmount).toFixed(2)}` : 'Sin saldo pendiente'}
                        </p>
                    </div>
                </section>

                {/* Main Responsive Grid: Classes + Quick Links */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                    {/* My Classes / Schedules */}
                    <section className="lg:col-span-7 bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
                        <div className="flex items-center justify-between mb-4">
                            <h2 className="text-base font-extrabold text-gray-900 flex items-center gap-2">
                                <FiClock className="text-red-600" />
                                <span>Mis Clases y Horarios</span>
                            </h2>
                            <span className="text-xs font-semibold text-gray-400">{classes.length} asignadas</span>
                        </div>

                        {isLoading ? (
                            <div className="space-y-3">
                                <Skeleton className="h-16 w-full rounded-xl" />
                                <Skeleton className="h-16 w-full rounded-xl" />
                            </div>
                        ) : classes.length === 0 ? (
                            <div className="p-5 rounded-xl bg-gray-50 text-center text-sm text-gray-500">
                                Aún no tienes clases asignadas. Consulta con tu instructor.
                            </div>
                        ) : (
                            <div className="space-y-3">
                                {classes.map((sc: any) => {
                                    const cg = sc.classGroup || {};
                                    const tpl = cg.scheduleTemplate || {};
                                    const days = Array.isArray(tpl.days) ? tpl.days.join(', ') : '';
                                    return (
                                        <div
                                            key={sc.id || cg.id}
                                            className="p-3.5 rounded-xl bg-gray-50/80 border border-gray-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                                        >
                                            <div>
                                                <p className="font-bold text-sm text-gray-900">{cg.name || 'Clase'}</p>
                                                <p className="text-xs text-gray-500 mt-0.5">
                                                    {cg.instructorName || 'Instructor'} • {cg.level || 'General'}
                                                </p>
                                            </div>
                                            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
                                                {(tpl.startTime || tpl.endTime) && (
                                                    <span className="px-2.5 py-1 rounded-lg bg-red-50 text-red-700">
                                                        {days ? `${days} • ` : ''}
                                                        {tpl.startTime || '17:00'} - {tpl.endTime || '18:00'}
                                                    </span>
                                                )}
                                                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-gray-200 text-gray-600">
                                                    <FiMapPin className="text-[11px]" />
                                                    {cg.location || 'Dojo Central'}
                                                </span>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </section>

                    {/* Quick Access Grid */}
                    <section className="lg:col-span-5 bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
                        <h2 className="text-base font-extrabold text-gray-900 mb-4">Accesos Rápidos</h2>
                        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-2 gap-3">
                            {quickLinks.map(({ to, label, sub, icon: Icon, color }) => (
                                <Link
                                    key={to}
                                    to={to}
                                    className="p-3.5 rounded-2xl bg-gray-50/70 hover:bg-gray-100/80 border border-gray-100 transition-all flex flex-col gap-2"
                                >
                                    <div className={`w-9 h-9 rounded-xl ${color} flex items-center justify-center`}>
                                        <Icon className="text-base" />
                                    </div>
                                    <div>
                                        <p className="font-bold text-sm text-gray-900">{label}</p>
                                        <p className="text-[11px] text-gray-500 line-clamp-1">{sub}</p>
                                    </div>
                                </Link>
                            ))}
                        </div>
                    </section>
                </div>

                {/* Instructor Notes (if any) */}
                {notes.length > 0 && (
                    <section className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
                        <h2 className="text-base font-extrabold text-gray-900 flex items-center gap-2 mb-3">
                            <FiMessageSquare className="text-amber-600" />
                            <span>Observaciones del Instructor</span>
                        </h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                            {notes.slice(0, 4).map((note: any) => (
                                <div key={note.id} className="p-3.5 rounded-xl bg-amber-50/60 border border-amber-100">
                                    <div className="flex items-center justify-between text-[11px] font-semibold text-amber-800 mb-1">
                                        <span>{note.category || 'General'}</span>
                                        <span>{note.createdAt ? format(new Date(note.createdAt), 'dd MMM yyyy', { locale: es }) : ''}</span>
                                    </div>
                                    <p className="text-sm text-gray-800">{note.content}</p>
                                </div>
                            ))}
                        </div>
                    </section>
                )}
            </div>
        </StudentLayout>
    );
};

export default StudentDashboard;
