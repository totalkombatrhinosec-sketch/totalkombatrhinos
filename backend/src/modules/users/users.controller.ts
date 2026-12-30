import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import { In } from 'typeorm';
import { AppDataSource } from '../../config/database.config';
import { User, UserRole } from '../../entities/user.entity';
import { RefreshToken } from '../../entities/refresh-token.entity';
import { AuditLog } from '../../entities/audit-log.entity';
import { envConfig } from '../../config/env.config';
import { CLUB_STAFF_ROLES } from '../../config/roles.config';
import { saveOptimizedAvatar } from '../../utils/avatar.util';

const STRONG_PASSWORD_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/;

async function verifyAdminStepUp(adminUserId: string, currentPassword?: string): Promise<void> {
    if (!currentPassword || !String(currentPassword).trim()) {
        const err: any = new Error('Por seguridad, debes ingresar tu contraseña actual para autorizar esta acción');
        err.statusCode = 400;
        throw err;
    }
    const admin = await AppDataSource.getRepository(User).findOne({ where: { id: adminUserId } });
    if (!admin) {
        const err: any = new Error('Usuario administrador no encontrado');
        err.statusCode = 404;
        throw err;
    }
    const valid = await bcrypt.compare(String(currentPassword), admin.password);
    if (!valid) {
        const err: any = new Error('La contraseña actual es incorrecta');
        err.statusCode = 403;
        throw err;
    }
}

async function logStaffAudit(actorId: string, action: string, targetId: string, details: Record<string, any>) {
    try {
        const auditRepo = AppDataSource.getRepository(AuditLog);
        await auditRepo.save(
            auditRepo.create({
                userId: actorId,
                action,
                entity: 'StaffUser',
                entityId: targetId,
                details,
            })
        );
    } catch {
        // Non-blocking audit log
    }
}

export class UsersController {
    uploadMyPhoto = async (req: Request, res: Response) => {
        try {
            if (!req.file) {
                return res.status(400).json({ success: false, message: 'No se proporcionó ninguna imagen' });
            }
            const userId = (req as any).user.userId;
            const userRepo = AppDataSource.getRepository(User);
            const user = await userRepo.findOne({ where: { id: userId } });
            if (!user) {
                return res.status(404).json({ success: false, message: 'Usuario no encontrado' });
            }

            const profileImage = await saveOptimizedAvatar(req.file.buffer, user.id, user.profileImage);
            user.profileImage = profileImage;
            await userRepo.save(user);

            return res.status(200).json({ success: true, data: { profileImage } });
        } catch (error: any) {
            console.error('Error uploading user photo:', error);
            return res.status(error?.statusCode || 500).json({
                success: false,
                message: error?.message || 'Error al subir la foto de perfil',
            });
        }
    };
    uploadStaffPhoto = async (req: Request, res: Response) => {
        try {
            if (!req.file) {
                return res.status(400).json({ success: false, message: 'No se proporcionó ninguna imagen' });
            }
            const clubId = (req as any).user.clubId;
            const currentUserId = (req as any).user.userId;
            const id = req.params.id as string;

            const userRepo = AppDataSource.getRepository(User);
            const user = await userRepo.findOne({ where: { id, clubId, role: In(CLUB_STAFF_ROLES) } });
            if (!user) {
                return res.status(404).json({ success: false, message: 'Miembro no encontrado' });
            }

            const profileImage = await saveOptimizedAvatar(req.file.buffer, user.id, user.profileImage);
            user.profileImage = profileImage;
            await userRepo.save(user);
            await logStaffAudit(currentUserId, 'UPDATE_PHOTO', user.id, { self: id === currentUserId });

            return res.status(200).json({ success: true, data: { profileImage } });
        } catch (error: any) {
            console.error('Error uploading staff photo:', error);
            return res.status(error?.statusCode || 500).json({
                success: false,
                message: error?.message || 'Error al subir la foto de perfil',
            });
        }
    };

    getStaff = async (req: Request, res: Response) => {
        try {
            const clubId = (req as any).user.clubId;
            const users = await AppDataSource.getRepository(User).find({
                where: { clubId, role: In(CLUB_STAFF_ROLES) },
                order: { createdAt: 'ASC' },
            });
            const safeUsers = users.map((u: any) => ({
                id: u.id,
                email: u.email,
                firstName: u.firstName,
                lastName: u.lastName,
                role: u.role,
                isVerified: u.isVerified,
                profileImage: u.profileImage || null,
                createdAt: u.createdAt
            }));
            res.json({ success: true, data: safeUsers });
        } catch (error) {
            console.error('Error fetching staff:', error);
            res.status(500).json({ success: false, message: 'Server error' });
        }
    };

    createStaff = async (req: Request, res: Response) => {
        try {
            const clubId = (req as any).user.clubId;
            const currentUserId = (req as any).user.userId;
            const { email, firstName, lastName, password, role, currentPassword } = req.body;
            if (!email || !firstName || !lastName || !password) {
                return res.status(400).json({ success: false, message: 'Todos los campos son obligatorios' });
            }
            const assignedRole: UserRole = role && CLUB_STAFF_ROLES.includes(role) ? role : UserRole.CLUB_ADMIN;
            if (role && !CLUB_STAFF_ROLES.includes(role)) {
                return res.status(400).json({ success: false, message: 'Rol de staff inválido' });
            }
            if (!STRONG_PASSWORD_REGEX.test(String(password))) {
                return res.status(400).json({
                    success: false,
                    message: 'La contraseña debe tener mínimo 8 caracteres, una mayúscula, una minúscula y un número',
                });
            }

            await verifyAdminStepUp(currentUserId, currentPassword);

            const repo = AppDataSource.getRepository(User);
            const existing = await repo.findOne({ where: { email: String(email).toLowerCase().trim() } });
            if (existing) {
                return res.status(409).json({ success: false, message: 'El email ya está registrado' });
            }

            const hashedPassword = await bcrypt.hash(password, envConfig.bcryptSaltRounds);
            const user = repo.create({
                email: String(email).toLowerCase().trim(),
                firstName: String(firstName).trim(),
                lastName: String(lastName).trim(),
                password: hashedPassword,
                role: assignedRole,
                clubId,
                isVerified: true
            });
            const saved = await repo.save(user);
            await logStaffAudit(currentUserId, 'CREATE', saved.id, { email: saved.email, role: saved.role });
            res.status(201).json({
                success: true,
                data: {
                    id: saved.id,
                    email: saved.email,
                    firstName: saved.firstName,
                    lastName: saved.lastName,
                    role: saved.role,
                    isVerified: saved.isVerified
                }
            });
        } catch (error: any) {
            console.error('Error creating staff:', error);
            res.status(error?.statusCode || 500).json({ success: false, message: error?.message || 'Server error' });
        }
    };

    updateStaff = async (req: Request, res: Response) => {
        try {
            const clubId = (req as any).user.clubId;
            const currentUserId = (req as any).user.userId;
            const id = req.params.id as string;
            const { email, firstName, lastName, password, role, isVerified, currentPassword } = req.body;

            const repo = AppDataSource.getRepository(User);
            const user = await repo.findOne({ where: { id, clubId, role: In(CLUB_STAFF_ROLES) } });
            if (!user) {
                return res.status(404).json({ success: false, message: 'Miembro no encontrado' });
            }

            const normalizedEmail = email !== undefined ? String(email).toLowerCase().trim() : undefined;
            const isEmailChanging = normalizedEmail !== undefined && normalizedEmail !== user.email;
            const isPasswordChanging = password !== undefined && String(password).length > 0;
            const isRoleChanging = role !== undefined && role !== user.role;
            const isStatusChanging = typeof isVerified === 'boolean' && isVerified !== user.isVerified;

            if (isRoleChanging && !CLUB_STAFF_ROLES.includes(role)) {
                return res.status(400).json({ success: false, message: 'Rol de staff inválido' });
            }

            if (isEmailChanging || isPasswordChanging || isStatusChanging || isRoleChanging) {
                await verifyAdminStepUp(currentUserId, currentPassword);
            }

            if (isRoleChanging && user.role === UserRole.CLUB_OWNER && role !== UserRole.CLUB_OWNER) {
                const ownerCount = await repo.count({ where: { clubId, role: UserRole.CLUB_OWNER, isVerified: true } });
                if (ownerCount <= 1) {
                    return res.status(400).json({ success: false, message: 'Debe existir al menos un Dueño del Club activo' });
                }
            }

            if (isStatusChanging && !isVerified && user.role === UserRole.CLUB_OWNER) {
                const ownerCount = await repo.count({ where: { clubId, role: UserRole.CLUB_OWNER, isVerified: true } });
                if (ownerCount <= 1) {
                    return res.status(400).json({ success: false, message: 'No puedes desactivar al único Dueño del Club activo' });
                }
            }

            if (isRoleChanging) {
                user.role = role;
            }

            if (normalizedEmail !== undefined) {
                if (!normalizedEmail) {
                    return res.status(400).json({ success: false, message: 'El email no puede estar vacío' });
                }
                if (isEmailChanging) {
                    const existing = await repo.findOne({ where: { email: normalizedEmail } });
                    if (existing && existing.id !== user.id) {
                        return res.status(409).json({ success: false, message: 'El email ya está registrado por otra cuenta' });
                    }
                    user.email = normalizedEmail;
                }
            }

            if (firstName !== undefined) {
                const cleanFirst = String(firstName).trim();
                if (!cleanFirst) {
                    return res.status(400).json({ success: false, message: 'El nombre no puede estar vacío' });
                }
                user.firstName = cleanFirst;
            }

            if (lastName !== undefined) {
                const cleanLast = String(lastName).trim();
                if (!cleanLast) {
                    return res.status(400).json({ success: false, message: 'El apellido no puede estar vacío' });
                }
                user.lastName = cleanLast;
            }

            if (typeof isVerified === 'boolean') {
                if (id === currentUserId && !isVerified) {
                    return res.status(400).json({ success: false, message: 'No puedes desactivar tu propia cuenta' });
                }
                user.isVerified = isVerified;
                if (isVerified) {
                    user.failedAttempts = 0;
                    user.lockUntil = null;
                }
            }

            if (isPasswordChanging) {
                if (!STRONG_PASSWORD_REGEX.test(String(password))) {
                    return res.status(400).json({
                        success: false,
                        message: 'La nueva contraseña debe tener mínimo 8 caracteres, una mayúscula, una minúscula y un número',
                    });
                }
                if (id === currentUserId && String(password) === String(currentPassword)) {
                    return res.status(400).json({
                        success: false,
                        message: 'La nueva contraseña debe ser diferente a la actual',
                    });
                }
                user.password = await bcrypt.hash(String(password), envConfig.bcryptSaltRounds);
                user.failedAttempts = 0;
                user.lockUntil = null;
            }

            const saved = await repo.save(user);

            if (isPasswordChanging || isEmailChanging || isRoleChanging || saved.isVerified === false) {
                await AppDataSource.getRepository(RefreshToken).delete({ userId: saved.id });
            }

            await logStaffAudit(currentUserId, 'UPDATE', saved.id, {
                emailChanged: isEmailChanging,
                passwordChanged: isPasswordChanging,
                roleChanged: isRoleChanging ? saved.role : undefined,
                statusChanged: isStatusChanging,
            });

            res.json({
                success: true,
                data: {
                    id: saved.id,
                    email: saved.email,
                    firstName: saved.firstName,
                    lastName: saved.lastName,
                    role: saved.role,
                    isVerified: saved.isVerified,
                    profileImage: saved.profileImage || null,
                },
            });
        } catch (error: any) {
            console.error('Error updating staff:', error);
            res.status(error?.statusCode || 500).json({
                success: false,
                message: error?.message || 'Error al actualizar el miembro del staff',
            });
        }
    };

    removeStaff = async (req: Request, res: Response) => {
        try {
            const clubId = (req as any).user.clubId;
            const currentUserId = (req as any).user.userId;
            const id = req.params.id as string;
            const currentPassword = (req.body && req.body.currentPassword) || req.headers['x-current-password'];

            if (id === currentUserId) {
                return res.status(400).json({ success: false, message: 'No puedes eliminar tu propio usuario' });
            }

            await verifyAdminStepUp(currentUserId, currentPassword ? String(currentPassword) : undefined);

            const repo = AppDataSource.getRepository(User);
            const user = await repo.findOne({ where: { id, clubId, role: In(CLUB_STAFF_ROLES) } });
            if (!user) return res.status(404).json({ success: false, message: 'Miembro no encontrado' });

            if (user.role === UserRole.CLUB_OWNER) {
                const ownerCount = await repo.count({ where: { clubId, role: UserRole.CLUB_OWNER, isVerified: true } });
                if (ownerCount <= 1) {
                    return res.status(400).json({ success: false, message: 'No puedes eliminar al único Dueño del Club activo' });
                }
            }

            await AppDataSource.getRepository(RefreshToken).delete({ userId: user.id });
            await repo.softRemove(user);
            await logStaffAudit(currentUserId, 'DELETE', id, { email: user.email });
            res.json({ success: true, message: 'Miembro eliminado' });
        } catch (error: any) {
            res.status(error?.statusCode || 500).json({ success: false, message: error?.message || 'Server error' });
        }
    };
}
