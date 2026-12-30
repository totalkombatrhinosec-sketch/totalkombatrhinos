import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';

// Route Guards
import { ProtectedClub } from './ProtectedClub';
import { ProtectedStudent } from './ProtectedStudent';
import { PublicRoute } from './PublicRoute';
import { UserRole } from '../../types/auth.types';
import { CLUB_STAFF_ROLES, canAccessModule, type ClubModule } from '../../config/permissions';
import { useAuthStore } from '../../store/auth.store';
import { TopNavLayout } from '../../components/layout/TopNavLayout';
import { StudentLayout } from '../../components/layout/StudentLayout';
import { Loader } from '../../components/ui';

// Auth Pages (Lazy)
const ClubLoginPage = lazy(() => import('../../pages/auth/ClubLoginPage').then(m => ({ default: m.ClubLoginPage })));
const StudentLoginPage = lazy(() => import('../../pages/auth/StudentLoginPage').then(m => ({ default: m.StudentLoginPage })));
const ForgotPasswordPage = lazy(() => import('../../pages/auth/ForgotPasswordPage').then(m => ({ default: m.ForgotPasswordPage })));
const ResetPasswordPage = lazy(() => import('../../pages/auth/ResetPasswordPage').then(m => ({ default: m.ResetPasswordPage })));

// Club Admin Pages (Lazy)
const ClubDashboard = lazy(() => import('../../pages/club/ClubDashboard'));
const ClubStudents = lazy(() => import('../../pages/club/ClubStudents'));
const StudentProfile = lazy(() => import('../../pages/club/StudentProfile'));
const PaymentsDashboard = lazy(() => import('../../pages/club/payments/PaymentsDashboard'));
const EventsDashboard = lazy(() => import('../../pages/club/events/EventsDashboard'));
const CommunicationDashboard = lazy(() => import('../../pages/club/communication/CommunicationDashboard'));
const ClubRanking = lazy(() => import('../../pages/club/ClubRanking'));
const EcommerceDashboard = lazy(() => import('../../pages/club/ecommerce/EcommerceDashboard'));
const AcademyDashboard = lazy(() => import('../../pages/club/academy/AcademyDashboard'));
const SettingsDashboard = lazy(() => import('../../pages/club/settings/SettingsDashboard'));
const ClassesDashboard = lazy(() => import('../../pages/club/classes/ClassesDashboard'));
const ClassDetailDashboard = lazy(() => import('../../pages/club/classes/ClassDetailDashboard'));
const GroupDetailDashboard = lazy(() => import('../../pages/club/groups/GroupDetailDashboard'));
const AttendanceDashboard = lazy(() => import('../../pages/club/attendance/AttendanceDashboard'));
const TaekwondoDashboard = lazy(() => import('../../pages/club/taekwondo/TaekwondoDashboard'));
const ExamDetailDashboard = lazy(() => import('../../pages/club/taekwondo/ExamDetailDashboard'));

// Student Pages (Lazy)
const StudentDashboard = lazy(() => import('../../pages/student/StudentDashboard'));
const StudentAttendance = lazy(() => import('../../pages/student/StudentAttendance'));
const StudentProgress = lazy(() => import('../../pages/student/StudentProgress'));
const StudentPayments = lazy(() => import('../../pages/student/StudentPayments'));
const StudentEvents = lazy(() => import('../../pages/student/StudentEvents'));
const StudentStore = lazy(() => import('../../pages/student/StudentStore'));
const StudentCourses = lazy(() => import('../../pages/student/StudentCourses'));
const StudentRanking = lazy(() => import('../../pages/student/StudentRanking'));
const StudentProfilePage = lazy(() => import('../../pages/student/StudentProfilePage'));

// Public Pages (Lazy)
const RankingPage = lazy(() => import('../../pages/public/RankingPage'));
const VerifyPromotionPage = lazy(() => import('../../pages/public/VerifyPromotionPage'));

// Unauthorized
const UnauthorizedPage = () => (
    <div style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '100vh',
        textAlign: 'center',
        padding: '2rem',
        background: 'var(--color-bg-primary)',
        color: 'var(--color-text-primary)',
    }}>
        <span style={{ fontSize: '4rem', marginBottom: '1rem' }}>🚫</span>
        <h1 style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>Acceso No Autorizado</h1>
        <p style={{ color: 'var(--color-text-secondary)', marginBottom: '2rem' }}>
            No tienes permisos para acceder a esta sección.
        </p>
        <a href="/club/login" style={{
            color: 'var(--color-accent-primary)',
            textDecoration: 'underline',
        }}>
            Volver al inicio
        </a>
    </div>
);

const RequireModule: React.FC<{ module: ClubModule; children: React.ReactNode }> = ({ module, children }) => {
    const user = useAuthStore((s) => s.user);
    if (!canAccessModule(user?.role, module)) {
        return <Navigate to="/unauthorized" replace />;
    }
    return <>{children}</>;
};

export const AppRouter: React.FC = () => {
    return (
        <BrowserRouter>
            <Suspense fallback={<Loader fullScreen size="lg" text="Cargando módulo..." />}>
                <Routes>
                {/* Public Routes (redirect if authenticated in matching role) */}
                <Route element={<PublicRoute redirectIfRoles={CLUB_STAFF_ROLES} portal="club" />}>
                    <Route path="/club/login" element={<ClubLoginPage />} />
                </Route>
                <Route element={<PublicRoute redirectIfRole={UserRole.STUDENT_PARENT} portal="student" />}>
                    <Route path="/student/login" element={<StudentLoginPage />} />
                </Route>
                <Route element={<PublicRoute />}>
                    <Route path="/forgot-password" element={<ForgotPasswordPage />} />
                    <Route path="/reset-password" element={<ResetPasswordPage />} />
                </Route>

                {/* Public Accessible Routes */}
                <Route path="/ranking" element={<RankingPage />} />
                <Route path="/verify-promotion/:id" element={<VerifyPromotionPage />} />

                {/* Protected Routes - Student/Parent */}
                <Route element={<ProtectedStudent />}>
                    <Route element={<StudentLayout />}>
                        <Route path="/student/dashboard" element={<StudentDashboard />} />
                        <Route path="/student/attendance" element={<StudentAttendance />} />
                        <Route path="/student/progress" element={<StudentProgress />} />
                        <Route path="/student/payments" element={<StudentPayments />} />
                        <Route path="/student/events" element={<StudentEvents />} />
                        <Route path="/student/store" element={<StudentStore />} />
                        <Route path="/student/courses" element={<StudentCourses />} />
                        <Route path="/student/ranking" element={<StudentRanking />} />
                        <Route path="/student/profile" element={<StudentProfilePage />} />
                    </Route>
                </Route>

                {/* Protected Routes - Club Staff */}
                <Route element={<ProtectedClub />}>
                    <Route element={<TopNavLayout />}>
                        <Route path="/club/dashboard" element={<RequireModule module="dashboard"><ClubDashboard /></RequireModule>} />
                        <Route path="/club/students" element={<RequireModule module="students"><ClubStudents /></RequireModule>} />
                        <Route path="/club/students/:id" element={<RequireModule module="students"><StudentProfile /></RequireModule>} />
                        <Route path="/club/payments" element={<RequireModule module="payments"><PaymentsDashboard /></RequireModule>} />
                        <Route path="/club/events" element={<RequireModule module="events"><EventsDashboard /></RequireModule>} />
                        <Route path="/club/communication" element={<RequireModule module="communication"><CommunicationDashboard /></RequireModule>} />
                        <Route path="/club/ranking" element={<RequireModule module="taekwondo"><ClubRanking /></RequireModule>} />
                        <Route path="/club/ecommerce" element={<RequireModule module="ecommerce"><EcommerceDashboard /></RequireModule>} />
                        <Route path="/club/academy" element={<RequireModule module="academy"><AcademyDashboard /></RequireModule>} />
                        <Route path="/club/settings" element={<RequireModule module="settings"><SettingsDashboard /></RequireModule>} />
                        <Route path="/club/courses" element={<RequireModule module="classes"><ClassesDashboard /></RequireModule>} />
                        <Route path="/club/courses/:id" element={<RequireModule module="classes"><ClassDetailDashboard /></RequireModule>} />
                        <Route path="/club/groups/:id" element={<RequireModule module="classes"><GroupDetailDashboard /></RequireModule>} />
                        <Route path="/club/attendance" element={<RequireModule module="attendance"><AttendanceDashboard /></RequireModule>} />
                        <Route path="/club/taekwondo" element={<RequireModule module="taekwondo"><TaekwondoDashboard /></RequireModule>} />
                        <Route path="/club/taekwondo/exams/:id" element={<RequireModule module="taekwondo"><ExamDetailDashboard /></RequireModule>} />
                    </Route>
                </Route>


                {/* Utility Routes */}
                <Route path="/unauthorized" element={<UnauthorizedPage />} />
                <Route path="/" element={<Navigate to="/club/login" replace />} />
                <Route path="*" element={<Navigate to="/club/login" replace />} />
                </Routes>
            </Suspense>
        </BrowserRouter>
    );
};
