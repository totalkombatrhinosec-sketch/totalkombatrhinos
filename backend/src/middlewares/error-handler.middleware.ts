import { Request, Response, NextFunction } from 'express';
import { AppError } from '../utils/app-error';
import { envConfig } from '../config/env.config';

export function errorHandler(
    err: Error,
    _req: Request,
    res: Response,
    _next: NextFunction
): void {
    if (err instanceof AppError) {
        res.status(err.statusCode).json({
            success: false,
            message: err.message,
        });
        return;
    }

    console.error('💥 Unexpected Error:', err);

    const statusCode = 500;
    const message =
        envConfig.nodeEnv === 'development'
            ? err.message
            : 'Error interno del servidor';

    res.status(statusCode).json({
        success: false,
        message,
    });
}
