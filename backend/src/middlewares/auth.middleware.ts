import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { envConfig } from '../config/env.config';
import { AppError } from '../utils/app-error';
import { UserRole } from '../entities/user.entity';

export interface TokenPayload {
    userId: string;
    email: string;
    role: UserRole;
    clubId: string | null;
}

declare global {
    namespace Express {
        interface Request {
            user?: TokenPayload;
        }
    }
}

export function verifyToken(
    req: Request,
    _res: Response,
    next: NextFunction
): void {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            throw new AppError('Token de acceso no proporcionado', 401);
        }

        const token = authHeader.split(' ')[1];

        const decoded = jwt.verify(token, envConfig.jwt.secret) as TokenPayload;

        req.user = decoded;
        next();
    } catch (error) {
        if (error instanceof AppError) {
            next(error);
            return;
        }
        if (error instanceof jwt.TokenExpiredError) {
            next(new AppError('Token expirado', 401));
            return;
        }
        if (error instanceof jwt.JsonWebTokenError) {
            next(new AppError('Token inválido', 401));
            return;
        }
        next(new AppError('Error de autenticación', 401));
    }
}

export function requireRole(allowedRoles: UserRole[]) {
    return (req: Request, _res: Response, next: NextFunction): void => {
        if (!req.user) {
            next(new AppError('No autenticado', 401));
            return;
        }

        if (!allowedRoles.includes(req.user.role)) {
            next(new AppError('No tienes permisos para realizar esta acción', 403));
            return;
        }

        next();
    };
}
