import { UserRole } from '../entities/user.entity';

/**
 * All internal club staff roles (excludes STUDENT_PARENT).
 */
export const CLUB_STAFF_ROLES: UserRole[] = [
    UserRole.CLUB_OWNER,
    UserRole.CLUB_ADMIN,
    UserRole.INSTRUCTOR,
    UserRole.RECEPTIONIST,
];

/**
 * Roles allowed to view/manage the main dashboard metrics.
 */
export const DASHBOARD_ROLES: UserRole[] = CLUB_STAFF_ROLES;

/**
 * Roles allowed to view/register students.
 */
export const STUDENTS_READ_ROLES: UserRole[] = CLUB_STAFF_ROLES;
export const STUDENTS_WRITE_ROLES: UserRole[] = [
    UserRole.CLUB_OWNER,
    UserRole.CLUB_ADMIN,
    UserRole.RECEPTIONIST,
];

/**
 * Roles allowed to view/manage classes and schedules.
 */
export const CLASSES_READ_ROLES: UserRole[] = CLUB_STAFF_ROLES;
export const CLASSES_WRITE_ROLES: UserRole[] = [
    UserRole.CLUB_OWNER,
    UserRole.CLUB_ADMIN,
    UserRole.INSTRUCTOR,
];

/**
 * Roles allowed to take and view attendance.
 */
export const ATTENDANCE_ROLES: UserRole[] = CLUB_STAFF_ROLES;

/**
 * Roles allowed to access Taekwondo module (exams, belts, promotions, certificates).
 */
export const TAEKWONDO_READ_ROLES: UserRole[] = [
    UserRole.CLUB_OWNER,
    UserRole.CLUB_ADMIN,
    UserRole.INSTRUCTOR,
];
export const TAEKWONDO_WRITE_ROLES: UserRole[] = [
    UserRole.CLUB_OWNER,
    UserRole.INSTRUCTOR,
];

/**
 * Roles allowed to access payments/memberships.
 */
export const PAYMENTS_ROLES: UserRole[] = [
    UserRole.CLUB_OWNER,
    UserRole.CLUB_ADMIN,
    UserRole.RECEPTIONIST,
];

/**
 * Roles allowed to manage expenses (sensitive cash outflow).
 */
export const EXPENSES_ROLES: UserRole[] = [
    UserRole.CLUB_OWNER,
    UserRole.CLUB_ADMIN,
];

/**
 * Roles allowed to view/manage events.
 */
export const EVENTS_ROLES: UserRole[] = CLUB_STAFF_ROLES;

/**
 * Roles allowed to send mass communications.
 */
export const COMMUNICATION_ROLES: UserRole[] = [
    UserRole.CLUB_OWNER,
    UserRole.CLUB_ADMIN,
];

/**
 * Roles allowed to manage store products/orders/equipment.
 */
export const ECOMMERCE_ROLES: UserRole[] = [
    UserRole.CLUB_OWNER,
    UserRole.CLUB_ADMIN,
    UserRole.RECEPTIONIST,
];

/**
 * Roles allowed to access academy courses.
 */
export const ACADEMY_ROLES: UserRole[] = [
    UserRole.CLUB_OWNER,
    UserRole.CLUB_ADMIN,
    UserRole.INSTRUCTOR,
];

/**
 * Roles allowed to manage club settings, staff accounts, and subscriptions.
 */
export const SETTINGS_ROLES: UserRole[] = [UserRole.CLUB_OWNER];
