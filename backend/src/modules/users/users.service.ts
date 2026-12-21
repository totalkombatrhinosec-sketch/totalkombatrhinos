import bcrypt from 'bcryptjs';
import { AppDataSource } from '../../config/database.config';
import { User, UserRole } from '../../entities/user.entity';
import { envConfig } from '../../config/env.config';
import { AppError } from '../../utils/app-error';
import { CreateStaffDto } from './users.dto';

export class UsersService {
    private userRepo = AppDataSource.getRepository(User);

    async getClubStaff(clubId: string) {
        return await this.userRepo.find({
            where: { clubId, role: UserRole.CLUB_OWNER },
            select: ['id', 'email', 'firstName', 'lastName', 'role', 'isVerified', 'createdAt'],
            order: { createdAt: 'ASC' },
        });
    }

    async createClubStaff(clubId: string, dto: CreateStaffDto) {
        const normalizedEmail = dto.email.toLowerCase().trim();
        const existing = await this.userRepo.findOne({ where: { email: normalizedEmail } });
        if (existing) throw new AppError('El correo ya está registrado', 409);

        const hashedPassword = await bcrypt.hash(dto.password, envConfig.bcryptSaltRounds);
        const user = this.userRepo.create({
            email: normalizedEmail,
            firstName: dto.firstName.trim(),
            lastName: dto.lastName.trim(),
            password: hashedPassword,
            role: UserRole.CLUB_OWNER,
            clubId,
            isVerified: true,
        });

        const saved = await this.userRepo.save(user);
        return {
            id: saved.id,
            email: saved.email,
            firstName: saved.firstName,
            lastName: saved.lastName,
            role: saved.role,
            isVerified: saved.isVerified,
        };
    }

    async removeClubStaff(clubId: string, id: string, currentUserId: string) {
        if (id === currentUserId) {
            throw new AppError('No puedes eliminar tu propia cuenta', 400);
        }
        const staff = await this.userRepo.findOne({ where: { id, clubId, role: UserRole.CLUB_OWNER } });
        if (!staff) throw new AppError('Usuario no encontrado', 404);
        await this.userRepo.softRemove(staff);
    }
}
