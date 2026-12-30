
import { AppDataSource } from '../../config/database.config';
import { Club } from '../../entities/club.entity';
import { CreateClubDto, UpdateClubDto } from './clubs.dto';
import { AppError } from '../../utils/app-error';

import { UserRole } from '../../entities/user.entity';
import { UploadService } from '../upload/upload.service';

export class ClubsService {
    private clubRepo = AppDataSource.getRepository(Club);
    private uploadService = new UploadService();

    async create(data: CreateClubDto): Promise<Club> {
        const existing = await this.clubRepo.findOne({ where: { name: data.name } });
        if (existing) throw new AppError('Club name already exists', 400);

        const club = this.clubRepo.create(data);
        return await this.clubRepo.save(club);
    }

    async update(id: string, data: UpdateClubDto): Promise<Club> {
        const club = await this.clubRepo.findOne({ where: { id } });
        if (!club) throw new AppError('Club not found', 404);

        const previousLogoUrl = club.logoUrl;
        this.clubRepo.merge(club, data);
        const saved = await this.clubRepo.save(club);

        if (data.logoUrl && previousLogoUrl && data.logoUrl !== previousLogoUrl) {
            await this.uploadService.deleteFile(previousLogoUrl);
        }

        return saved;
    }

    async findById(id: string): Promise<Club> {
        const club = await this.clubRepo.findOne({ where: { id } });
        if (!club) throw new AppError('Club not found', 404);
        return club;
    }

    async getPublicBranding(): Promise<{ name: string; logoUrl: string | null } | null> {
        const club = await this.clubRepo.findOne({
            where: {},
            select: ['id', 'name', 'logoUrl'],
            order: { createdAt: 'ASC' },
        });
        if (!club) return null;
        return {
            name: club.name,
            logoUrl: club.logoUrl || null,
        };
    }

    async findAll(): Promise<Club[]> {
        return await this.clubRepo.createQueryBuilder('club')
            .leftJoinAndSelect('club.users', 'user', 'user.role = :role', { role: UserRole.CLUB_OWNER })
            .orderBy('club.createdAt', 'DESC')
            .getMany();
    }
}
