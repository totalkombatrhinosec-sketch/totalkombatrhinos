import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import { MoreThan } from 'typeorm';
import { AppDataSource } from '../../config/database.config';
import { envConfig } from '../../config/env.config';
import { User, UserRole } from '../../entities/user.entity';
import { RefreshToken } from '../../entities/refresh-token.entity';
import { AppError } from '../../utils/app-error';
import { sendEmail } from '../../utils/mailer';
import { TokenPayload } from '../../middlewares/auth.middleware';
import {
    RegisterDto,
    LoginDto,
    ForgotPasswordDto,
    ResetPasswordDto,
} from './auth.dto';

const userRepository = () => AppDataSource.getRepository(User);
const refreshTokenRepository = () => AppDataSource.getRepository(RefreshToken);

// ─── HELPERS ──────────────────────────────────────────────────

function generateAccessToken(user: User): string {
    const payload: TokenPayload = {
        userId: user.id,
        email: user.email,
        role: user.role,
        clubId: user.clubId,
    };

    return jwt.sign(payload, envConfig.jwt.secret, {
        expiresIn: envConfig.jwt.expiresIn,
    } as jwt.SignOptions);
}

function generateRefreshToken(): string {
    return crypto.randomBytes(40).toString('hex');
}

function parseExpiresIn(expiresIn: string): number {
    const match = expiresIn.match(/^(\d+)([smhd])$/);
    if (!match) return 7 * 24 * 60 * 60 * 1000; // default 7 days
    const value = parseInt(match[1], 10);
    const unit = match[2];
    switch (unit) {
        case 's': return value * 1000;
        case 'm': return value * 60 * 1000;
        case 'h': return value * 60 * 60 * 1000;
        case 'd': return value * 24 * 60 * 60 * 1000;
        default: return 7 * 24 * 60 * 60 * 1000;
    }
}

// ─── REGISTER ─────────────────────────────────────────────────

export async function register(dto: RegisterDto) {
    const existingUser = await userRepository().findOne({
        where: { email: dto.email.toLowerCase().trim() },
    });

    if (existingUser) {
        throw new AppError('El email ya está registrado', 409);
    }

    const hashedPassword = await bcrypt.hash(
        dto.password,
        envConfig.bcryptSaltRounds
    );

    const user = userRepository().create({
        email: dto.email.toLowerCase().trim(),
        password: hashedPassword,
        firstName: dto.firstName.trim(),
        lastName: dto.lastName.trim(),
        role: UserRole.STUDENT_PARENT,
        clubId: null,
        isVerified: false,
    });

    await userRepository().save(user);

    const accessToken = generateAccessToken(user);
    const refreshToken = generateRefreshToken();

    const refreshTokenEntity = refreshTokenRepository().create({
        userId: user.id,
        token: refreshToken,
        expiresAt: new Date(
            Date.now() + parseExpiresIn(envConfig.jwt.refreshExpiresIn)
        ),
    });

    await refreshTokenRepository().save(refreshTokenEntity);

    return {
        user: sanitizeUser(user),
        accessToken,
        refreshToken,
    };
}

// ─── LOGIN ────────────────────────────────────────────────────

export async function login(dto: LoginDto) {
    const user = await userRepository().findOne({
        where: { email: dto.email.toLowerCase().trim() },
        relations: ['club'],
    });

    if (!user) {
        throw new AppError('Credenciales inválidas', 401);
    }

    // Check account lockout
    if (user.lockUntil && user.lockUntil > new Date()) {
        const remainingMs = user.lockUntil.getTime() - Date.now();
        const remainingMin = Math.ceil(remainingMs / 60000);
        throw new AppError(
            `Cuenta bloqueada. Intenta de nuevo en ${remainingMin} minuto(s)`,
            423
        );
    }

    // If lock has expired, reset
    if (user.lockUntil && user.lockUntil <= new Date()) {
        user.failedAttempts = 0;
        user.lockUntil = null;
        await userRepository().save(user);
    }

    const isPasswordValid = await bcrypt.compare(dto.password, user.password);

    if (!isPasswordValid) {
        user.failedAttempts += 1;

        // Lock after 5 failed attempts for 15 minutes
        if (user.failedAttempts >= 5) {
            user.lockUntil = new Date(Date.now() + 15 * 60 * 1000);
            await userRepository().save(user);
            throw new AppError(
                'Cuenta bloqueada por 15 minutos debido a múltiples intentos fallidos',
                423
            );
        }

        await userRepository().save(user);
        throw new AppError(
            `Credenciales inválidas. Intentos restantes: ${5 - user.failedAttempts}`,
            401
        );
    }

    // Reset failed attempts on successful login
    if (user.failedAttempts > 0) {
        user.failedAttempts = 0;
        user.lockUntil = null;
        await userRepository().save(user);
    }

    const accessToken = generateAccessToken(user);
    const refreshToken = generateRefreshToken();

    const refreshTokenEntity = refreshTokenRepository().create({
        userId: user.id,
        token: refreshToken,
        expiresAt: new Date(
            Date.now() + parseExpiresIn(envConfig.jwt.refreshExpiresIn)
        ),
    });

    await refreshTokenRepository().save(refreshTokenEntity);

    return {
        user: sanitizeUser(user),
        accessToken,
        refreshToken,
    };
}

// ─── REFRESH TOKEN ────────────────────────────────────────────

export async function refreshAccessToken(token: string) {
    const storedToken = await refreshTokenRepository().findOne({
        where: { token },
        relations: ['user', 'user.club'],
    });

    if (!storedToken) {
        throw new AppError('Refresh token inválido', 401);
    }

    if (storedToken.expiresAt < new Date()) {
        await refreshTokenRepository().remove(storedToken);
        throw new AppError('Refresh token expirado', 401);
    }

    const user = storedToken.user;

    // Delete old refresh token (rotation)
    await refreshTokenRepository().remove(storedToken);

    // Generate new tokens
    const accessToken = generateAccessToken(user);
    const newRefreshToken = generateRefreshToken();

    const refreshTokenEntity = refreshTokenRepository().create({
        userId: user.id,
        token: newRefreshToken,
        expiresAt: new Date(
            Date.now() + parseExpiresIn(envConfig.jwt.refreshExpiresIn)
        ),
    });

    await refreshTokenRepository().save(refreshTokenEntity);

    return {
        user: sanitizeUser(user),
        accessToken,
        refreshToken: newRefreshToken,
    };
}

// ─── LOGOUT ───────────────────────────────────────────────────

export async function logout(refreshToken: string) {
    const storedToken = await refreshTokenRepository().findOne({
        where: { token: refreshToken },
    });

    if (storedToken) {
        await refreshTokenRepository().remove(storedToken);
    }

    return { message: 'Sesión cerrada exitosamente' };
}

// ─── LOGOUT ALL DEVICES ──────────────────────────────────────

export async function logoutAll(userId: string) {
    await refreshTokenRepository().delete({ userId });
    return { message: 'Todas las sesiones han sido cerradas' };
}

// ─── FORGOT PASSWORD ─────────────────────────────────────────

export async function forgotPassword(dto: ForgotPasswordDto) {
    const user = await userRepository().findOne({
        where: { email: dto.email.toLowerCase().trim() },
    });

    // Always return success to prevent email enumeration
    if (!user) {
        return {
            message:
                'Si el email existe en nuestro sistema, recibirás instrucciones para recuperar tu contraseña',
        };
    }

    const resetToken = crypto.randomBytes(32).toString('hex');
    const hashedToken = crypto
        .createHash('sha256')
        .update(resetToken)
        .digest('hex');

    user.resetPasswordToken = hashedToken;
    user.resetPasswordExpires = new Date(Date.now() + 60 * 60 * 1000); // 1 hour
    await userRepository().save(user);

    const resetLink = `${envConfig.frontendUrl}/reset-password?token=${resetToken}`;
    await sendEmail({
        to: user.email,
        subject: 'Recuperación de contraseña — TKD SaaS',
        html: `<p>Hola ${user.firstName || ''},</p><p>Haz clic en el siguiente enlace para restablecer tu contraseña:</p><p><a href="${resetLink}">${resetLink}</a></p>`,
        text: `Restablece tu contraseña aquí: ${resetLink}`,
    });

    if (envConfig.nodeEnv === 'development') {
        console.log(`🔑 Reset token for ${user.email}: ${resetToken}`);
    }

    return {
        message:
            'Si el email existe en nuestro sistema, recibirás instrucciones para recuperar tu contraseña',
        ...(envConfig.nodeEnv === 'development' ? { resetToken } : {}),
    };
}

// ─── RESET PASSWORD ──────────────────────────────────────────

export async function resetPassword(dto: ResetPasswordDto) {
    const hashedToken = crypto
        .createHash('sha256')
        .update(dto.token)
        .digest('hex');

    const user = await userRepository().findOne({
        where: {
            resetPasswordToken: hashedToken,
            resetPasswordExpires: MoreThan(new Date()),
        },
    });

    if (!user) {
        throw new AppError('Token inválido o expirado', 400);
    }

    const hashedPassword = await bcrypt.hash(
        dto.newPassword,
        envConfig.bcryptSaltRounds
    );

    user.password = hashedPassword;
    user.resetPasswordToken = null;
    user.resetPasswordExpires = null;
    user.failedAttempts = 0;
    user.lockUntil = null;

    await userRepository().save(user);

    // Invalidate all refresh tokens for security
    await refreshTokenRepository().delete({ userId: user.id });

    return { message: 'Contraseña actualizada exitosamente' };
}

// ─── GET PROFILE (ME) ────────────────────────────────────────

export async function getProfile(userId: string) {
    const user = await userRepository().findOne({
        where: { id: userId },
        relations: ['club'],
    });

    if (!user) {
        throw new AppError('Usuario no encontrado', 404);
    }

    return sanitizeUser(user);
}

// ─── HELPERS ──────────────────────────────────────────────────

function sanitizeUser(user: User) {
    return {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
        clubId: user.clubId,
        clubName: user.club?.name || null,
        profileImage: user.profileImage || null,
        isVerified: user.isVerified,
        createdAt: user.createdAt,
    };
}
