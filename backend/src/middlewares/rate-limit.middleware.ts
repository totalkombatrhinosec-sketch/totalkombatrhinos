import rateLimit from 'express-rate-limit';
import { envConfig } from '../config/env.config';

const isDev = envConfig.nodeEnv === 'development';

export const loginRateLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutos
    max: isDev ? 200 : 25,
    message: {
        success: false,
        message: 'Demasiados intentos de inicio de sesión. Intenta de nuevo más tarde.',
    },
    standardHeaders: true,
    legacyHeaders: false,
});

export const generalRateLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutos
    max: isDev ? 2000 : 300,
    message: {
        success: false,
        message: 'Demasiadas solicitudes. Intenta de nuevo más tarde.',
    },
    standardHeaders: true,
    legacyHeaders: false,
});
