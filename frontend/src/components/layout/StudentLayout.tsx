import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
    FiHome,
    FiCheckSquare,
    FiAward,
    FiCreditCard,
    FiGrid,
    FiLogOut,
    FiCalendar,
    FiBookOpen,
    FiShoppingBag,
    FiBarChart2,
    FiMaximize,
    FiX,
    FiCheck,
    FiUser,
    FiChevronDown,
} from 'react-icons/fi';
import { useAuthStore } from '../../store/auth.store';
import { useUiStore } from '../../store/ui.store';
import { notificationsService, type NotificationItem } from '../../services/notifications.service';
import { settingsService } from '../../services/settings.service';
import { studentPortalService } from '../../services/studentPortal.service';
import type { Student } from '../../types/students.types';
import { StudentQRCodeModal } from '../alumnos/StudentQRCodeModal';
import { Loader } from '../ui/Loader/Loader';
import {
    NavIconGradients,
    KoryoCrestLogo,
    HudNavChassis,
    DashboardIcon,
    AttendanceIcon,
    TaekwondoBeltIcon,
    FinanceIcon,
    EventsIcon,
    AcademyIcon,
    StoreIcon,
    ReportsIcon,
    BellIcon,
} from './TopNavLayout';

export const StudentShellContext = createContext(false);

class StudentErrorBoundary extends React.Component<
    { children: React.ReactNode; resetKey: string },
    { hasError: boolean; errorMessage?: string }
> {
    constructor(props: { children: React.ReactNode; resetKey: string }) {
        super(props);
        this.state = { hasError: false, errorMessage: undefined };
    }
    static getDerivedStateFromError(error: Error) {
        return { hasError: true, errorMessage: error?.message || String(error) };
    }
    componentDidCatch(error: Error) {
        console.error('StudentErrorBoundary caught:', error);
    }
    componentDidUpdate(prevProps: { resetKey: string }) {
        if (prevProps.resetKey !== this.props.resetKey && this.state.hasError) {
            this.setState({ hasError: false, errorMessage: undefined });
        }
    }
    render() {
        if (this.state.hasError) {
            return (
                <div className="bg-white rounded-2xl p-6 border border-red-100 text-center space-y-3 shadow-sm">
                    <p className="text-base font-bold text-gray-900">Ocurrió un problema al cargar esta sección</p>
                    {this.state.errorMessage && (
                        <p className="text-xs font-mono text-red-600 bg-red-50 rounded-lg p-2 break-all">
                            {this.state.errorMessage}
                        </p>
                    )}
                    <button
                        type="button"
                        onClick={() => this.setState({ hasError: false, errorMessage: undefined })}
                        className="px-4 py-2 rounded-xl bg-red-600 text-white text-xs font-bold"
                    >
                        Reintentar
                    </button>
                </div>
            );
        }
        return this.props.children;
    }
}

interface StudentPortalContextValue {
    student: Student | null;
    club: any | null;
    openQrModal: () => void;
    refreshStudent: () => Promise<void>;
}

const StudentPortalContext = createContext<StudentPortalContextValue>({
    student: null,
    club: null,
    openQrModal: () => {},
    refreshStudent: async () => {},
});

export const useStudentPortal = () => useContext(StudentPortalContext);

const API_BASE = (import.meta.env.VITE_API_URL || (import.meta.env.DEV ? 'http://localhost:4000/api' : '/api')).replace(/\/api\/?$/, '');

const resolveAssetUrl = (url?: string | null): string | null => {
    if (!url) return null;
    if (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('data:')) return url;
    return `${API_BASE}${url.startsWith('/') ? '' : '/'}${url}`;
};

const desktopNavItems = [
    { path: '/student/dashboard', label: 'Inicio', Icon: DashboardIcon },
    { path: '/student/attendance', label: 'Asistencia', Icon: AttendanceIcon },
    { path: '/student/progress', label: 'Progreso', Icon: TaekwondoBeltIcon },
    { path: '/student/payments', label: 'Pagos', Icon: FinanceIcon },
    { path: '/student/events', label: 'Eventos', Icon: EventsIcon },
    { path: '/student/courses', label: 'Cursos', Icon: AcademyIcon },
    { path: '/student/store', label: 'Tienda', Icon: StoreIcon },
    { path: '/student/ranking', label: 'Ranking', Icon: ReportsIcon },
];

const mobilePrimaryTabs = [
    { path: '/student/dashboard', label: 'Inicio', icon: FiHome },
    { path: '/student/attendance', label: 'Asistencia', icon: FiCheckSquare },
    { path: '/student/progress', label: 'Progreso', icon: FiAward },
    { path: '/student/payments', label: 'Pagos', icon: FiCreditCard },
];

const mobileMoreItems = [
    { path: '/student/events', label: 'Eventos y Torneos', icon: FiCalendar, desc: 'Inscríbete y mira resultados' },
    { path: '/student/courses', label: 'Academia y Cursos', icon: FiBookOpen, desc: 'Clases online y certificados' },
    { path: '/student/store', label: 'Tienda del Club', icon: FiShoppingBag, desc: 'Uniformes y protecciones' },
    { path: '/student/ranking', label: 'Ranking del Dojo', icon: FiBarChart2, desc: 'Tabla de posiciones' },
];

interface StudentLayoutProps {
    children?: React.ReactNode;
}

export const StudentLayout: React.FC<StudentLayoutProps> = ({ children }) => {
    const isInsideShell = useContext(StudentShellContext);
    if (isInsideShell) {
        return <>{children}</>;
    }
    return <StudentShell>{children}</StudentShell>;
};

const StudentShell: React.FC<StudentLayoutProps> = ({ children }) => {
    const location = useLocation();
    const navigate = useNavigate();
    const { user, logout } = useAuthStore();
    const { isGlobalLoading } = useUiStore();

    const [student, setStudent] = useState<Student | null>(null);
    const [club, setClub] = useState<any | null>(null);
    const [notifications, setNotifications] = useState<NotificationItem[]>([]);
    const [isNotifOpen, setIsNotifOpen] = useState(false);
    const [isProfileOpen, setIsProfileOpen] = useState(false);
    const [isMoreOpen, setIsMoreOpen] = useState(false);
    const [isQrOpen, setIsQrOpen] = useState(false);
    const [avatarError, setAvatarError] = useState(false);

    const notifRef = useRef<HTMLDivElement>(null);
    const profileRef = useRef<HTMLDivElement>(null);

    const refreshStudent = async () => {
        try {
            const me = await studentPortalService.getMe(true);
            setStudent(me);
            setAvatarError(false);
        } catch {
            // ignore
        }
    };

    useEffect(() => {
        Promise.allSettled([
            studentPortalService.getMe().then(setStudent),
            settingsService.getMyClub().then(setClub),
            notificationsService.getAll(1, 10).then((res) => setNotifications(res.notifications || [])),
        ]);
    }, []);

    useEffect(() => {
        setIsMoreOpen(false);
        setIsNotifOpen(false);
        setIsProfileOpen(false);
    }, [location.pathname]);

    useEffect(() => {
        const handleClickOutside = (e: MouseEvent) => {
            if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
                setIsNotifOpen(false);
            }
            if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
                setIsProfileOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const unreadCount = notifications.filter((n) => !n.isRead).length;
    const studentAvatar = resolveAssetUrl(student?.profileImage || student?.user?.profileImage);
    const fullName = `${user?.firstName || ''} ${user?.lastName || ''}`.trim() || 'Alumno';
    const initials = `${user?.firstName?.[0] || 'A'}${user?.lastName?.[0] || ''}`.toUpperCase();
    const clubLabel = (club?.name || user?.clubName || 'TAEKWONDO CLUB').toUpperCase();
    const clubLogoUrl = resolveAssetUrl(club?.logoUrl);

    const handleMarkAsRead = async (id: string) => {
        try {
            await notificationsService.markAsRead(id);
            setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, isRead: true } : n)));
        } catch {
            // silent
        }
    };

    const handleLogout = async () => {
        await logout();
        navigate('/student/login', { replace: true });
    };

    const isMoreActive = mobileMoreItems.some((item) => location.pathname.startsWith(item.path));

    return (
        <StudentPortalContext.Provider value={{ student, club, openQrModal: () => setIsQrOpen(true), refreshStudent }}>
            <div className="min-h-screen bg-[#f4f7fb] font-sans text-gray-800 overflow-x-clip flex flex-col">
                <NavIconGradients />

                {/* Outer Dark Obsidian HUD Shell (Matches Admin Design) */}
                <header className="theme-nav-shell sticky top-0 z-40 w-full px-2 sm:px-4 py-2 select-none">
                    <nav className="relative w-full max-w-[1800px] mx-auto min-h-[72px] lg:min-h-[88px] px-3 sm:px-5 xl:px-7 py-3 flex items-center justify-between gap-2 text-white">
                        <HudNavChassis />

                        {/* Left Brand Crest & Typography */}
                        <Link to="/student/dashboard" className="relative z-10 flex items-center gap-2.5 pr-2 shrink-0 group">
                            {clubLogoUrl ? (
                                <img
                                    src={clubLogoUrl}
                                    alt={clubLabel}
                                    className="w-11 h-11 rounded-xl object-cover shrink-0 border border-[#fbd36a]/50 bg-black/40 shadow-[0_0_12px_rgba(245,196,81,0.35)]"
                                />
                            ) : (
                                <KoryoCrestLogo />
                            )}
                            <div className="flex flex-col min-w-0">
                                <h1
                                    title={clubLabel}
                                    className="text-[16px] xl:text-[18px] font-black italic tracking-[0.05em] leading-none bg-gradient-to-b from-white via-gray-100 to-gray-300 bg-clip-text text-transparent drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)] max-w-[165px] xl:max-w-[210px] truncate"
                                >
                                    {clubLabel}
                                </h1>
                                <p className="text-[8.5px] font-bold tracking-[0.22em] text-gray-200 uppercase mt-1 leading-none">
                                    PORTAL DEL ALUMNO
                                </p>
                                <div className="flex items-center gap-1 mt-1.5">
                                    <span className="h-[3px] w-20 bg-gradient-to-r from-[#b91c1c] to-[var(--theme-primary-bright)] rounded-sm shadow-[0_0_8px_var(--theme-primary-glow)]" />
                                    <span className="text-[8px] font-black italic tracking-tighter text-[var(--theme-primary-bright)] leading-none">
                                        ////
                                    </span>
                                </div>
                            </div>

                            {/* Glowing Red Chevron Divider */}
                            <svg
                                viewBox="0 0 20 50"
                                className="hidden sm:block w-4 h-10 ml-1.5 shrink-0 drop-shadow-[0_0_10px_rgba(255,42,42,1)]"
                                aria-hidden="true"
                            >
                                <path
                                    d="M3 4L15 25L3 46"
                                    fill="none"
                                    stroke="#ff4141"
                                    strokeWidth="2.8"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                />
                            </svg>
                        </Link>

                        {/* Center Navigation Links (Desktop >= lg) */}
                        <div className="relative z-10 hidden lg:flex flex-1 min-w-0 items-center justify-evenly gap-1 px-2">
                            {desktopNavItems.map(({ path, label, Icon }) => {
                                const isActive = location.pathname === path;
                                return (
                                    <Link
                                        key={path}
                                        to={path}
                                        className={`group relative flex flex-col items-center justify-center px-3 py-1.5 min-w-[74px] rounded-lg transition-all duration-200 ${
                                            isActive
                                                ? 'theme-nav-active text-white'
                                                : 'text-gray-200 hover:text-white hover:bg-white/[0.05]'
                                        }`}
                                    >
                                        <span className="mb-1 transition-transform duration-200 group-hover:scale-110">
                                            <Icon active={isActive} />
                                        </span>
                                        <span
                                            className={`text-[11px] leading-none whitespace-nowrap tracking-wide ${
                                                isActive
                                                    ? 'font-bold text-white drop-shadow-[0_1px_3px_rgba(0,0,0,0.9)]'
                                                    : 'font-medium text-gray-200'
                                            }`}
                                        >
                                            {label}
                                        </span>
                                        {isActive && (
                                            <span className="absolute -bottom-[1px] left-1/2 -translate-x-1/2 w-4/5 h-[2.5px] bg-gradient-to-r from-[#ff2e2e] via-[#ffb4b4] to-[#ff2e2e] rounded-full shadow-[0_0_10px_#ff2e2e]" />
                                        )}
                                    </Link>
                                );
                            })}
                        </div>

                        {/* Right Controls: Bell + Profile Capsule (Visible on Mobile, Tablet & Desktop) */}
                        <div className="relative z-10 flex items-center gap-2 sm:gap-3 shrink-0">
                            {/* Notification Bell */}
                            <div className="relative" ref={notifRef}>
                                <button
                                    type="button"
                                    onClick={() => {
                                        setIsNotifOpen((o) => !o);
                                        setIsProfileOpen(false);
                                    }}
                                    className="relative p-1.5 hover:scale-105 transition-transform"
                                    aria-label="Notificaciones"
                                >
                                    <BellIcon />
                                    {unreadCount > 0 && (
                                        <span className="absolute -top-0.5 -right-0.5 min-w-[16px] h-[16px] px-1 rounded-full bg-[var(--theme-primary)] text-white text-[9px] font-extrabold flex items-center justify-center shadow-[0_0_8px_rgba(220,38,38,0.9)]">
                                            {unreadCount}
                                        </span>
                                    )}
                                </button>

                                {isNotifOpen && (
                                    <div className="absolute right-0 mt-3 w-80 max-w-[calc(100vw-2rem)] bg-white text-gray-800 rounded-xl shadow-2xl border border-gray-100 z-50 overflow-hidden">
                                        <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between">
                                            <span className="font-bold text-sm">Notificaciones</span>
                                            <span className="text-xs text-gray-400">{unreadCount} sin leer</span>
                                        </div>
                                        <div className="max-h-72 overflow-y-auto divide-y divide-gray-100">
                                            {notifications.length === 0 ? (
                                                <p className="p-4 text-xs text-gray-500 text-center">No tienes notificaciones nuevas.</p>
                                            ) : (
                                                notifications.map((n) => (
                                                    <div
                                                        key={n.id}
                                                        className={`p-3 flex items-start justify-between gap-2 ${
                                                            n.isRead ? 'bg-white' : 'bg-red-50/40'
                                                        }`}
                                                    >
                                                        <div className="min-w-0">
                                                            <p className="text-xs font-bold text-gray-900 truncate">{n.title}</p>
                                                            <p className="text-xs text-gray-600 mt-0.5 line-clamp-2">{n.message}</p>
                                                        </div>
                                                        {!n.isRead && (
                                                            <button
                                                                type="button"
                                                                onClick={() => handleMarkAsRead(n.id)}
                                                                className="p-1 text-red-600 hover:bg-red-100 rounded-lg shrink-0"
                                                                title="Marcar como leída"
                                                            >
                                                                <FiCheck className="text-xs" />
                                                            </button>
                                                        )}
                                                    </div>
                                                ))
                                            )}
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* User Profile Capsule (Matches Admin Capsule on all screen sizes) */}
                            <div className="relative" ref={profileRef}>
                                <button
                                    type="button"
                                    onClick={() => {
                                        setIsProfileOpen((o) => !o);
                                        setIsNotifOpen(false);
                                    }}
                                    className="theme-profile-capsule flex items-center gap-2 cursor-pointer hover:brightness-110 pl-1 pr-2 sm:pl-1.5 sm:pr-3 py-1 rounded-full transition-all"
                                >
                                    <div className="theme-avatar-ring w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-[#090608] overflow-hidden flex items-center justify-center text-white font-extrabold text-xs shrink-0">
                                        {studentAvatar && !avatarError ? (
                                            <img
                                                src={studentAvatar}
                                                alt={fullName}
                                                onError={() => setAvatarError(true)}
                                                className="w-full h-full object-cover"
                                            />
                                        ) : (
                                            <span>{initials}</span>
                                        )}
                                    </div>
                                    <FiChevronDown className="w-3.5 h-3.5 text-gray-300 md:hidden" />
                                    <div className="hidden md:block text-left">
                                        <p className="text-xs font-bold text-white leading-tight flex items-center gap-1 whitespace-nowrap">
                                            <span className="max-w-[120px] truncate">{fullName}</span>
                                            <FiChevronDown className="w-3.5 h-3.5 text-gray-300" />
                                        </p>
                                        <p className="text-[10px] font-medium text-[var(--theme-gold-muted)] leading-tight mt-0.5 whitespace-nowrap">
                                            {student?.beltLevel || 'Alumno'}
                                        </p>
                                    </div>
                                </button>

                                {isProfileOpen && (
                                    <div className="absolute right-0 mt-3 w-52 bg-white text-gray-800 rounded-xl shadow-xl border border-gray-100 z-50 py-1.5 overflow-hidden">
                                        <div className="px-4 py-2 border-b border-gray-100">
                                            <p className="text-xs font-bold text-gray-900 truncate">{fullName}</p>
                                            <p className="text-[11px] text-gray-500 truncate">{student?.customId || user?.email || ''}</p>
                                        </div>
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setIsProfileOpen(false);
                                                navigate('/student/profile');
                                            }}
                                            className="w-full text-left px-4 py-2.5 text-xs font-medium text-gray-700 hover:bg-gray-50 flex items-center gap-2"
                                        >
                                            <FiUser className="text-gray-400" /> Mi Perfil
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setIsProfileOpen(false);
                                                setIsQrOpen(true);
                                            }}
                                            className="w-full text-left px-4 py-2.5 text-xs font-medium text-gray-700 hover:bg-gray-50 flex items-center gap-2"
                                        >
                                            <FiMaximize className="text-gray-400" /> Mi Carnet QR
                                        </button>
                                        <button
                                            type="button"
                                            onClick={handleLogout}
                                            className="w-full text-left px-4 py-2.5 text-xs font-semibold text-red-600 hover:bg-red-50 flex items-center gap-2"
                                        >
                                            <FiLogOut /> Cerrar sesión
                                        </button>
                                    </div>
                                )}
                            </div>
                        </div>
                    </nav>
                </header>

                {/* Main Content Area (with bottom padding on mobile/tablet for tab bar) */}
                <main className="flex-1 w-full max-w-[1600px] mx-auto px-4 sm:px-6 py-6 pb-24 lg:pb-8 relative">
                    {isGlobalLoading && <Loader fullScreen text="Procesando..." />}
                    <StudentShellContext.Provider value={true}>
                        <StudentErrorBoundary resetKey={location.pathname}>
                            {children ?? <Outlet />}
                        </StudentErrorBoundary>
                    </StudentShellContext.Provider>
                </main>

                {/* Mobile & Tablet Fixed Bottom Tab Bar */}
                <nav className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-[#140d10]/95 backdrop-blur-md border-t border-amber-500/25 shadow-[0_-4px_20px_rgba(0,0,0,0.3)]">
                    <div className="grid grid-cols-5 h-16 max-w-2xl mx-auto">
                        {mobilePrimaryTabs.map(({ path, label, icon: Icon }) => {
                            const active = location.pathname === path;
                            return (
                                <Link
                                    key={path}
                                    to={path}
                                    className={`flex flex-col items-center justify-center gap-1 text-[11px] font-semibold transition-colors ${
                                        active ? 'text-[#fbd36a]' : 'text-gray-400 hover:text-white'
                                    }`}
                                >
                                    <Icon className={`text-lg ${active ? 'scale-110 text-[#ff4141]' : ''} transition-transform`} />
                                    <span className="truncate max-w-[68px]">{label}</span>
                                </Link>
                            );
                        })}
                        <button
                            type="button"
                            onClick={() => setIsMoreOpen(true)}
                            className={`flex flex-col items-center justify-center gap-1 text-[11px] font-semibold transition-colors ${
                                isMoreOpen || isMoreActive ? 'text-[#fbd36a]' : 'text-gray-400 hover:text-white'
                            }`}
                        >
                            <FiGrid className="text-lg" />
                            <span>Más</span>
                        </button>
                    </div>
                </nav>

                {/* Mobile & Tablet "More" Bottom Sheet */}
                {isMoreOpen && (
                    <div className="lg:hidden fixed inset-0 z-50 flex flex-col justify-end bg-black/50 backdrop-blur-xs">
                        <div className="fixed inset-0" onClick={() => setIsMoreOpen(false)} />
                        <div className="relative bg-white rounded-t-3xl p-5 pb-8 shadow-2xl max-w-2xl w-full mx-auto animate-slideUp">
                            <div className="flex items-center justify-between mb-4">
                                <div className="flex items-center gap-3">
                                    {studentAvatar && !avatarError ? (
                                        <img
                                            src={studentAvatar}
                                            alt={fullName}
                                            onError={() => setAvatarError(true)}
                                            className="w-10 h-10 rounded-full object-cover border border-gray-200"
                                        />
                                    ) : (
                                        <div className="w-10 h-10 rounded-full bg-red-600 text-white flex items-center justify-center font-bold text-sm">
                                            {initials}
                                        </div>
                                    )}
                                    <div>
                                        <p className="font-bold text-gray-900 text-sm">{fullName}</p>
                                        <p className="text-xs text-gray-500">{student?.customId || 'Alumno del Club'}</p>
                                    </div>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => setIsMoreOpen(false)}
                                    className="p-2 rounded-full bg-gray-100 text-gray-600"
                                >
                                    <FiX />
                                </button>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 mb-4">
                                <button
                                    type="button"
                                    onClick={() => {
                                        setIsMoreOpen(false);
                                        setIsQrOpen(true);
                                    }}
                                    disabled={!student}
                                    className="flex items-center gap-3 p-3.5 rounded-2xl bg-amber-50 border border-amber-200 text-left"
                                >
                                    <div className="w-10 h-10 rounded-xl bg-amber-500 text-white flex items-center justify-center shrink-0">
                                        <FiMaximize />
                                    </div>
                                    <div>
                                        <p className="text-sm font-bold text-gray-900">Mi Carnet QR</p>
                                        <p className="text-xs text-gray-600">Código para asistencia</p>
                                    </div>
                                </button>

                                {mobileMoreItems.map(({ path, label, icon: Icon, desc }) => (
                                    <Link
                                        key={path}
                                        to={path}
                                        className="flex items-center gap-3 p-3.5 rounded-2xl bg-gray-50 hover:bg-gray-100 border border-gray-200/70"
                                    >
                                        <div className="w-10 h-10 rounded-xl bg-red-100 text-red-600 flex items-center justify-center shrink-0">
                                            <Icon />
                                        </div>
                                        <div className="min-w-0">
                                            <p className="text-sm font-bold text-gray-900 truncate">{label}</p>
                                            <p className="text-xs text-gray-500 truncate">{desc}</p>
                                        </div>
                                    </Link>
                                ))}
                            </div>

                            <button
                                type="button"
                                onClick={handleLogout}
                                className="w-full py-3 rounded-2xl bg-red-50 text-red-600 font-bold text-sm flex items-center justify-center gap-2 border border-red-100"
                            >
                                <FiLogOut />
                                <span>Cerrar Sesión</span>
                            </button>
                        </div>
                    </div>
                )}

                {/* QR Pass Modal */}
                <StudentQRCodeModal
                    isOpen={isQrOpen}
                    onClose={() => setIsQrOpen(false)}
                    student={student}
                />
            </div>
        </StudentPortalContext.Provider>
    );
};
