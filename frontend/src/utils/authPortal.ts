export type AuthPortal = 'club' | 'student';

export function getAuthPortal(pathname: string = typeof window !== 'undefined' ? window.location.pathname : '/'): AuthPortal {
    return pathname.startsWith('/student') ? 'student' : 'club';
}

export function getPortalTokenKey(portal: AuthPortal): string {
    return `token_${portal}`;
}
