import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { TopNavLayout } from '../../components/layout/TopNavLayout';
import { MetricCard } from '../../components/dashboard/MetricCard';
import { ActivitySummary } from '../../components/dashboard/ActivitySummary';
import { NextClassesList } from '../../components/dashboard/NextClassesList';
import { BeltDistributionChart } from '../../components/dashboard/BeltDistributionChart';
import { RemindersWidget } from '../../components/dashboard/RemindersWidget';
import { RecentActivityBar } from '../../components/dashboard/RecentActivityBar';
import { SkeletonMetricCard } from '../../components/ui';
import { FiUsers, FiUserCheck, FiCalendar, FiDollarSign, FiAward } from 'react-icons/fi';
import { useAuthStore } from '../../store/auth.store';
import { analyticsService, type ClubDashboardMetrics } from '../../services/analytics.service';

const ClubDashboard: React.FC = () => {
    const { user } = useAuthStore();
    const navigate = useNavigate();
    const [metrics, setMetrics] = useState<ClubDashboardMetrics | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [periodDays, setPeriodDays] = useState<7 | 30 | 90>(30);
    const [isPeriodOpen, setIsPeriodOpen] = useState(false);
    const [isQuickOpen, setIsQuickOpen] = useState(false);

    useEffect(() => {
        setIsLoading(true);
        analyticsService.getClubMetrics(periodDays)
            .then(setMetrics)
            .catch(err => console.error('Error loading club metrics:', err))
            .finally(() => setIsLoading(false));
    }, [periodDays]);

    const todayFormatted = format(new Date(), "EEEE, d 'de' MMMM 'de' yyyy", { locale: es });
    const displayDate = todayFormatted.charAt(0).toUpperCase() + todayFormatted.slice(1);
    const periodLabel = periodDays === 7 ? 'Últimos 7 días' : periodDays === 90 ? 'Últimos 90 días' : displayDate;
    const firstName = user?.firstName || 'Master';

    const dailySeries = metrics?.activitySummary?.dailySeries || [];
    const studentsSparkline = dailySeries.map((d) => d.students ?? 0);
    const attendanceSparkline = dailySeries.map((d) => d.attendances);
    const paymentsSparkline = dailySeries.map((d) => d.payments);

    return (
        <TopNavLayout>
            {/* Header Section with Subtle Martial Arts Luxury Banner */}
            <div className="relative flex flex-col md:flex-row justify-between items-start md:items-center mb-7 pb-3">
                {/* Subtle Diagonal Gold & Crimson Ribbon Accents */}
                <div className="pointer-events-none hidden lg:block absolute right-[24%] -top-6 h-28 w-72 overflow-hidden opacity-75" aria-hidden="true">
                    <div className="absolute right-20 -top-4 w-6 h-36 bg-gradient-to-b from-[#f5c451]/45 via-[#d49a2a]/20 to-transparent rotate-[34deg] rounded-full" />
                    <div className="absolute right-10 -top-4 w-7 h-36 bg-gradient-to-b from-[#dc2626]/40 via-[#b91c1c]/15 to-transparent rotate-[34deg] rounded-full" />
                </div>

                <div className="relative z-10">
                    <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight flex items-center gap-2">
                        <span>¡Bienvenido,</span>
                        <span className="text-[var(--theme-primary)]">{firstName}!</span>
                        <span className="text-2xl" role="img" aria-label="wave">👋</span>
                    </h1>
                    <p className="text-sm text-gray-500 mt-1">Aquí tienes un resumen completo de la actividad de tu club.</p>
                    <div className="mt-2 h-[3px] w-10 rounded-full bg-gradient-to-r from-[var(--theme-primary)] to-[var(--theme-gold)]" />
                </div>

                <div className="relative z-20 flex flex-wrap items-center gap-3 mt-4 md:mt-0">
                    <div className="relative">
                        <button
                            type="button"
                            onClick={() => setIsPeriodOpen(!isPeriodOpen)}
                            className="bg-white border border-gray-200/90 rounded-xl px-4 py-2.5 flex items-center space-x-2.5 text-gray-700 shadow-sm cursor-pointer hover:border-[var(--theme-gold)]/60 transition-colors"
                        >
                            <FiCalendar className="text-[var(--theme-primary)]" />
                            <span className="text-xs sm:text-sm font-semibold">{periodLabel}</span>
                            <span className="text-[10px] text-gray-400">▼</span>
                        </button>
                        {isPeriodOpen && (
                            <div className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-lg border border-gray-100 py-1.5 z-40">
                                {[
                                    { days: 7 as const, label: 'Últimos 7 días' },
                                    { days: 30 as const, label: 'Este mes (30 días)' },
                                    { days: 90 as const, label: 'Últimos 90 días' },
                                ].map((opt) => (
                                    <button
                                        key={opt.days}
                                        type="button"
                                        onClick={() => {
                                            setPeriodDays(opt.days);
                                            setIsPeriodOpen(false);
                                        }}
                                        className={`w-full text-left px-4 py-2 text-sm hover:bg-red-50/60 ${
                                            periodDays === opt.days ? 'font-bold text-[var(--theme-primary)]' : 'text-gray-700'
                                        }`}
                                    >
                                        {opt.label}
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>

                    <div className="relative">
                        <button
                            onClick={() => setIsQuickOpen(!isQuickOpen)}
                            className="theme-btn-primary hover:brightness-110 text-white px-5 py-2.5 rounded-xl flex items-center space-x-2 transition-all font-bold text-sm"
                        >
                            <span>+</span>
                            <span>Acceso rápido</span>
                            <span className="text-[10px] opacity-80">▼</span>
                        </button>
                        {isQuickOpen && (
                            <div className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-lg border border-gray-100 py-1.5 z-40">
                                <button onClick={() => navigate('/club/students')} className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-red-50/60">Nuevo Alumno</button>
                                <button onClick={() => navigate('/club/attendance')} className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-red-50/60">Tomar Asistencia</button>
                                <button onClick={() => navigate('/club/payments')} className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-red-50/60">Registrar Pago</button>
                                <button onClick={() => navigate('/club/events')} className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-red-50/60">Crear Evento</button>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Metrics Grid */}
            {isLoading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 mb-6">
                    {[1, 2, 3, 4].map((i) => (
                        <SkeletonMetricCard key={i} />
                    ))}
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 mb-6">
                    <MetricCard
                        title="Total Alumnos"
                        value={String(metrics?.totalStudents ?? 0)}
                        trend={{ value: String(metrics?.growthHeader?.newStudents ?? 0), isPositive: true, text: 'este mes' }}
                        icon={<FiUsers className="text-xl" />}
                        variant="red"
                        sparklineData={studentsSparkline}
                    />
                    <MetricCard
                        title="Clases Activas"
                        value={String(metrics?.classesCount ?? 0)}
                        trend={{ value: String(metrics?.activeStudents ?? 0), isPositive: true, text: 'alumnos activos' }}
                        icon={<FiUserCheck className="text-xl" />}
                        variant="gold"
                        sparklineData={attendanceSparkline}
                    />
                    <MetricCard
                        title="Asistencia Promedio"
                        value={`${metrics?.attendancePercentage ?? 0}%`}
                        trend={{ value: String(metrics?.attendanceRate ?? 0), isPositive: true, text: 'asist. / alumno' }}
                        icon={<FiCalendar className="text-xl" />}
                        variant="dark"
                        sparklineData={attendanceSparkline}
                    />
                    <MetricCard
                        title="Ingresos del Mes"
                        value={`$${Number(metrics?.financials?.collected ?? 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
                        trend={{ value: `$${Number(metrics?.financials?.projected ?? 0).toFixed(0)}`, isPositive: true, text: 'proyectado' }}
                        icon={<FiDollarSign className="text-xl" />}
                        variant="gold"
                        sparklineData={paymentsSparkline}
                    />
                </div>
            )}

            {/* Dashboard Content Grid */}
            <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 items-start">
                {/* Left Column (Charts and Lists) */}
                <div className="xl:col-span-2 space-y-6 flex flex-col">
                    <ActivitySummary summary={metrics?.activitySummary} isLoading={isLoading} />
                    <NextClassesList classes={metrics?.upcomingClasses} isLoading={isLoading} />
                </div>

                {/* Right Column (Widgets) */}
                <div className="space-y-6 flex flex-col">
                    {/* Exámenes Próximos Card */}
                    {isLoading ? (
                        <SkeletonMetricCard />
                    ) : (
                        <MetricCard
                            title="Exámenes Próximos"
                            value={String(metrics?.upcomingExamsCount ?? 0)}
                            trend={{ value: String(metrics?.reminders?.pendingExamsCount ?? 0), isPositive: true, text: 'pendientes' }}
                            icon={<FiAward className="text-xl" />}
                            variant="red"
                        />
                    )}

                    <BeltDistributionChart distribution={metrics?.beltDistribution} total={metrics?.totalStudents} isLoading={isLoading} />
                    <RemindersWidget remindersData={metrics?.reminders} isLoading={isLoading} />
                </div>
            </div>

            <RecentActivityBar activities={metrics?.recentActivities} isLoading={isLoading} />
        </TopNavLayout>
    );
};

export default ClubDashboard;
