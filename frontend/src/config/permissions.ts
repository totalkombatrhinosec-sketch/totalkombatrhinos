import { UserRole } from '../types/auth.types';

export type ClubModule =
    | 'dashboard'
    | 'students'
    | 'classes'
    | 'attendance'
    | 'taekwondo'
    | 'payments'
    | 'events'
    | 'communication'
    | 'ecommerce'
    | 'academy'
    | 'settings';

export const CLUB_STAFF_ROLES: UserRole[] = [
    UserRole.CLUB_OWNER,
    UserRole.CLUB_ADMIN,
    UserRole.INSTRUCTOR,
    UserRole.RECEPTIONIST,
];

export interface RoleMeta {
    label: string;
    shortLabel: string;
    description: string;
    badgeClass: string;
    modules: ClubModule[];
    permissionsSummary: string[];
}

export const ROLE_META: Record<UserRole, RoleMeta> = {
    [UserRole.CLUB_OWNER]: {
        label: 'Dueño del Club',
        shortLabel: 'Dueño',
        description: 'Control total del club, finanzas, configuración crítica y gestión de staff.',
        badgeClass: 'bg-red-100 text-[#b91c1c] border border-red-200',
        modules: [
            'dashboard',
            'students',
            'classes',
            'attendance',
            'taekwondo',
            'payments',
            'events',
            'communication',
            'ecommerce',
            'academy',
            'settings',
        ],
        permissionsSummary: [
            'Acceso completo a todos los módulos',
            'Finanzas, gastos y analíticas del club',
            'Configuración del club, staff y suscripción',
        ],
    },
    [UserRole.CLUB_ADMIN]: {
        label: 'Administrador',
        shortLabel: 'Admin',
        description: 'Operación diaria completa del club, sin acceso a configuración ni suscripción.',
        badgeClass: 'bg-amber-100 text-amber-800 border border-amber-200',
        modules: [
            'dashboard',
            'students',
            'classes',
            'attendance',
            'taekwondo',
            'payments',
            'events',
            'communication',
            'ecommerce',
            'academy',
        ],
        permissionsSummary: [
            'Alumnos, clases, asistencia y eventos',
            'Finanzas, tienda y comunicación',
            'Sin acceso a Configuración ni Staff',
        ],
    },
    [UserRole.INSTRUCTOR]: {
        label: 'Instructor',
        shortLabel: 'Instructor',
        description: 'Enfocado en clases, asistencias, evaluaciones técnicas y progreso marcial.',
        badgeClass: 'bg-blue-100 text-blue-800 border border-blue-200',
        modules: [
            'dashboard',
            'students',
            'classes',
            'attendance',
            'taekwondo',
            'events',
            'academy',
        ],
        permissionsSummary: [
            'Clases, asistencia y pase de lista QR',
            'Taekwondo (exámenes, grados y puntos)',
            'Sin acceso a dinero, tienda ni configuración',
        ],
    },
    [UserRole.RECEPTIONIST]: {
        label: 'Recepción / Caja',
        shortLabel: 'Recepción',
        description: 'Atención en puerta, registro básico, cobros y entregas de tienda.',
        badgeClass: 'bg-emerald-100 text-emerald-800 border border-emerald-200',
        modules: [
            'dashboard',
            'students',
            'classes',
            'attendance',
            'payments',
            'events',
            'ecommerce',
        ],
        permissionsSummary: [
            'Check-in de asistencia y registro básico',
            'Cobros de mensualidades y pedidos de tienda',
            'Sin acceso a exámenes ni configuración',
        ],
    },
    [UserRole.STUDENT_PARENT]: {
        label: 'Alumno',
        shortLabel: 'Alumno',
        description: 'Acceso exclusivo al portal del alumno.',
        badgeClass: 'bg-gray-100 text-gray-700 border border-gray-200',
        modules: [],
        permissionsSummary: ['Portal del Alumno'],
    },
};

export function isClubStaffRole(role?: UserRole | string | null): boolean {
    if (!role) return false;
    return CLUB_STAFF_ROLES.includes(role as UserRole);
}

export function canAccessModule(role: UserRole | undefined | null, module: ClubModule): boolean {
    if (!role) return false;
    const meta = ROLE_META[role];
    return meta ? meta.modules.includes(module) : false;
}

export function getRoleLabel(role?: UserRole | string | null): string {
    if (!role) return 'Staff';
    return ROLE_META[role as UserRole]?.label || 'Staff';
}

export function getModuleForPath(pathname: string): ClubModule | null {
    if (pathname.startsWith('/club/dashboard')) return 'dashboard';
    if (pathname.startsWith('/club/students')) return 'students';
    if (pathname.startsWith('/club/courses') || pathname.startsWith('/club/classes') || pathname.startsWith('/club/groups')) return 'classes';
    if (pathname.startsWith('/club/attendance')) return 'attendance';
    if (pathname.startsWith('/club/taekwondo') || pathname.startsWith('/club/ranking')) return 'taekwondo';
    if (pathname.startsWith('/club/payments')) return 'payments';
    if (pathname.startsWith('/club/events')) return 'events';
    if (pathname.startsWith('/club/communication')) return 'communication';
    if (pathname.startsWith('/club/ecommerce')) return 'ecommerce';
    if (pathname.startsWith('/club/academy')) return 'academy';
    if (pathname.startsWith('/club/settings')) return 'settings';
    return null;
}
