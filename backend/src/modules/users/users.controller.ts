import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import { AppDataSource } from '../../config/database.config';
import { User, UserRole } from '../../entities/user.entity';
import { saveOptimizedAvatar } from '../../utils/avatar.util';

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
    getStaff = async (req: Request, res: Response) => {
        try {
            const clubId = (req as any).user.clubId;
            const users = await AppDataSource.getRepository(User).find({
                where: { clubId, role: UserRole.CLUB_OWNER }
            });
            const safeUsers = users.map((u: any) => ({
                id: u.id,
                email: u.email,
                firstName: u.firstName,
                lastName: u.lastName,
                role: u.role,
                isVerified: u.isVerified,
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
            const { email, firstName, lastName, password } = req.body;
            if (!email || !firstName || !lastName || !password) {
                return res.status(400).json({ success: false, message: 'Todos los campos son obligatorios' });
            }

            const repo = AppDataSource.getRepository(User);
            const existing = await repo.findOne({ where: { email: String(email).toLowerCase().trim() } });
            if (existing) {
                return res.status(400).json({ success: false, message: 'El email ya está registrado' });
            }

            const hashedPassword = await bcrypt.hash(password, 12);
            const user = repo.create({
                email: String(email).toLowerCase().trim(),
                firstName: String(firstName).trim(),
                lastName: String(lastName).trim(),
                password: hashedPassword,
                role: UserRole.CLUB_OWNER,
                clubId,
                isVerified: true
            });
            const saved = await repo.save(user);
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
        } catch (error) {
            console.error('Error creating staff:', error);
            res.status(500).json({ success: false, message: 'Server error' });
        }
    };

    removeStaff = async (req: Request, res: Response) => {
        try {
            const clubId = (req as any).user.clubId;
            const currentUserId = (req as any).user.userId;
            const id = req.params.id as string;

            if (id === currentUserId) {
                return res.status(400).json({ success: false, message: 'No puedes eliminar tu propio usuario' });
            }

            const repo = AppDataSource.getRepository(User);
            const user = await repo.findOne({ where: { id, clubId, role: UserRole.CLUB_OWNER } });
            if (!user) return res.status(404).json({ success: false, message: 'Miembro no encontrado' });

            await repo.softRemove(user);
            res.json({ success: true, message: 'Miembro eliminado' });
        } catch (error) {
            res.status(500).json({ success: false, message: 'Server error' });
        }
    };
}
