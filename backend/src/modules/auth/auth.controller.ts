import { Request, Response, NextFunction } from 'express';
import { validate } from 'class-validator';
import { plainToInstance } from 'class-transformer';
import { envConfig } from '../../config/env.config';
import { sendSuccess } from '../../utils/response';
import { AppError } from '../../utils/app-error';
import * as authService from './auth.service';
import {
    RegisterDto,
    LoginDto,
    ForgotPasswordDto,
    ResetPasswordDto,
} from './auth.dto';

// ─── HELPERS ──────────────────────────────────────────────────

async function validateDto<T extends object>(
    DtoClass: new () => T,
    body: Record<string, unknown>
): Promise<T> {
    const dto = plainToInstance(DtoClass, body);
    const errors = await validate(dto, {
        whitelist: true,
        forbidNonWhitelisted: true,
    });

    if (errors.length > 0) {
        const messages = errors
            .map((err) => {
                const constraints = err.constraints
                    ? Object.values(err.constraints)
                    : ['Campo inválido'];
                return constraints.join(', ');
            })
            .join('; ');

        throw new AppError(messages, 400);
    }

    return dto;
}

type PortalScope = 'club' | 'student';

function getCookieNameForRole(role?: string): string {
    return role === 'STUDENT_PARENT' ? 'refreshToken_student' : 'refreshToken_club';
}

function getCookieNameForPortal(portal: PortalScope): string {
    return portal === 'student' ? 'refreshToken_student' : 'refreshToken_club';
}

function resolvePortalFromRequest(req: Request): PortalScope | undefined {
    const raw = (req.query?.portal || req.body?.portal || req.headers['x-auth-portal']) as string | undefined;
    if (raw === 'student' || raw === 'club') return raw;
    return undefined;
}

function setRefreshTokenCookie(res: Response, refreshToken: string, role?: string): void {
    const maxAge = 7 * 24 * 60 * 60 * 1000; // 7 days
    const cookieName = getCookieNameForRole(role);
    res.cookie(cookieName, refreshToken, {
        httpOnly: true,
        secure: envConfig.nodeEnv === 'production',
        sameSite: 'strict',
        maxAge,
        path: '/',
    });
}

function clearRefreshTokenCookie(res: Response, portal?: PortalScope): void {
    const opts = {
        httpOnly: true,
        secure: envConfig.nodeEnv === 'production',
        sameSite: 'strict' as const,
        path: '/',
    };
    if (portal) {
        res.clearCookie(getCookieNameForPortal(portal), opts);
    } else {
        res.clearCookie('refreshToken', opts);
        res.clearCookie('refreshToken_club', opts);
        res.clearCookie('refreshToken_student', opts);
    }
}

// ─── REGISTER ─────────────────────────────────────────────────

export async function register(
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> {
    try {
        const dto = await validateDto(RegisterDto, req.body);
        const result = await authService.register(dto);

        setRefreshTokenCookie(res, result.refreshToken, result.user.role);

        sendSuccess(res, 201, 'Usuario registrado exitosamente', {
            user: result.user,
            accessToken: result.accessToken,
        });
    } catch (error) {
        next(error);
    }
}

// ─── LOGIN ────────────────────────────────────────────────────

export async function login(
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> {
    try {
        const dto = await validateDto(LoginDto, req.body);
        const result = await authService.login(dto);

        setRefreshTokenCookie(res, result.refreshToken, result.user.role);

        sendSuccess(res, 200, 'Inicio de sesión exitoso', {
            user: result.user,
            accessToken: result.accessToken,
        });
    } catch (error) {
        next(error);
    }
}

// ─── REFRESH TOKEN ────────────────────────────────────────────

export async function refreshToken(
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> {
    try {
        const portal = resolvePortalFromRequest(req);
        const token = portal
            ? req.cookies?.[getCookieNameForPortal(portal)] ||
              req.cookies?.refreshToken ||
              req.body?.refreshToken
            : req.cookies?.refreshToken ||
              req.cookies?.refreshToken_club ||
              req.cookies?.refreshToken_student ||
              req.body?.refreshToken;

        if (!token) {
            throw new AppError('Refresh token no proporcionado', 401);
        }

        const result = await authService.refreshAccessToken(token);

        if (portal === 'student' && result.user.role !== 'STUDENT_PARENT') {
            throw new AppError('Sesión no válida para el portal de alumnos', 401);
        }
        if (portal === 'club' && result.user.role !== 'CLUB_OWNER') {
            throw new AppError('Sesión no válida para el panel de administrador', 401);
        }

        setRefreshTokenCookie(res, result.refreshToken, result.user.role);

        sendSuccess(res, 200, 'Token renovado exitosamente', {
            user: result.user,
            accessToken: result.accessToken,
        });
    } catch (error) {
        next(error);
    }
}

// ─── LOGOUT ───────────────────────────────────────────────────

export async function logout(
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> {
    try {
        const portal = resolvePortalFromRequest(req);
        const token = portal
            ? req.cookies?.[getCookieNameForPortal(portal)] ||
              req.cookies?.refreshToken ||
              req.body?.refreshToken
            : req.cookies?.refreshToken ||
              req.cookies?.refreshToken_club ||
              req.cookies?.refreshToken_student ||
              req.body?.refreshToken;

        if (token) {
            await authService.logout(token);
        }

        clearRefreshTokenCookie(res, portal);

        sendSuccess(res, 200, 'Sesión cerrada exitosamente', null);
    } catch (error) {
        next(error);
    }
}

// ─── LOGOUT ALL ───────────────────────────────────────────────

export async function logoutAll(
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> {
    try {
        if (!req.user) {
            throw new AppError('No autenticado', 401);
        }

        await authService.logoutAll(req.user.userId);

        clearRefreshTokenCookie(res);

        sendSuccess(res, 200, 'Todas las sesiones han sido cerradas', null);
    } catch (error) {
        next(error);
    }
}

// ─── FORGOT PASSWORD ─────────────────────────────────────────

export async function forgotPassword(
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> {
    try {
        const dto = await validateDto(ForgotPasswordDto, req.body);
        const result = await authService.forgotPassword(dto);

        sendSuccess(res, 200, result.message, null);
    } catch (error) {
        next(error);
    }
}

// ─── RESET PASSWORD ──────────────────────────────────────────

export async function resetPassword(
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> {
    try {
        const dto = await validateDto(ResetPasswordDto, req.body);
        const result = await authService.resetPassword(dto);

        sendSuccess(res, 200, result.message, null);
    } catch (error) {
        next(error);
    }
}

// ─── GET PROFILE ──────────────────────────────────────────────

export async function getProfile(
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> {
    try {
        if (!req.user) {
            throw new AppError('No autenticado', 401);
        }

        const user = await authService.getProfile(req.user.userId);

        sendSuccess(res, 200, 'Perfil obtenido exitosamente', user);
    } catch (error) {
        next(error);
    }
}
