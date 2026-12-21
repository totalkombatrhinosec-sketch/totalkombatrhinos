
import { AppDataSource } from '../../config/database.config';
import { Student } from '../../entities/student.entity';
import { PointTransaction } from '../../entities/point-transaction.entity';
import { Club } from '../../entities/club.entity';

export class RankingService {
    private studentRepo = AppDataSource.getRepository(Student);
    private pointRepo = AppDataSource.getRepository(PointTransaction);

    // 🥇 RANKING INTERNO (Por Club)
    async getClubRanking(clubId: string, page: number = 1, limit: number = 10, beltLevel?: string) {
        const query = this.studentRepo.createQueryBuilder('student')
            .leftJoinAndSelect('student.user', 'user') // Join to get names if needed
            .where('student.clubId = :clubId', { clubId })
            .select([
                'student.id',
                'student.points',
                'student.beltLevel',
                'user.firstName',
                'user.lastName',
                'user.profileImage'
            ])
            .orderBy('student.points', 'DESC');

        if (beltLevel) {
            query.andWhere('student.beltLevel = :beltLevel', { beltLevel });
        }

        const [data, total] = await query
            .skip((page - 1) * limit)
            .take(limit)
            .getManyAndCount();

        return {
            data: data.map(s => ({
                id: s.id,
                name: `${s.user.firstName} ${s.user.lastName}`,
                points: s.points,
                beltLevel: s.beltLevel,
                profileImage: s.user.profileImage
            })),
            pagination: {
                currentPage: page,
                totalPages: Math.ceil(total / limit),
                totalItems: total,
            },
        };
    }

    // 🌍 RANKING GLOBAL
    async getGlobalRanking(page: number = 1, limit: number = 10) {
        const query = this.studentRepo.createQueryBuilder('student')
            .leftJoinAndSelect('student.user', 'user')
            .leftJoinAndSelect('student.club', 'club')
            .select([
                'student.id',
                'student.points',
                'student.beltLevel',
                'user.firstName',
                'user.lastName',
                'club.name'
            ])
            .orderBy('student.points', 'DESC');

        const [data, total] = await query
            .skip((page - 1) * limit)
            .take(limit)
            .getManyAndCount();

        return {
            data: data.map(s => ({
                studentId: s.id,
                nombre: `${s.user.firstName} ${s.user.lastName}`,
                clubName: s.club.name,
                beltLevel: s.beltLevel,
                totalPoints: s.points
            })),
            pagination: {
                currentPage: page,
                totalPages: Math.ceil(total / limit),
                totalItems: total,
            },
        };
    }

    // 🏢 RANKING DE CLUBES
    async getClubsRanking(page: number = 1, limit: number = 10) {
        const offset = (page - 1) * limit;

        const query = this.pointRepo.createQueryBuilder('pt')
            .leftJoin('pt.club', 'club')
            .select('club.name', 'clubName')
            .addSelect('pt.clubId', 'clubId')
            .addSelect('SUM(pt.points)', 'totalPoints')
            .addSelect('COUNT(DISTINCT pt.studentId)', 'studentCount') // Approximate active students generating points
            .groupBy('pt.clubId')
            .addGroupBy('club.name') // Postgres requires this
            .orderBy('"totalPoints"', 'DESC')
            .limit(limit)
            .offset(offset);

        const result = await query.getRawMany();
        const countQuery = await this.pointRepo.createQueryBuilder('pt')
            .select('COUNT(DISTINCT pt.clubId)', 'total')
            .getRawOne();

        const totalItems = parseInt(countQuery.total, 10);

        return {
            data: result.map(r => ({
                clubName: r.clubName,
                totalPoints: parseInt(r.totalPoints, 10),
                cantidadAlumnos: parseInt(r.studentCount, 10) // Or we could join Student table for total enrolled count
            })),
            pagination: {
                currentPage: page,
                totalPages: Math.ceil(totalItems / limit),
                totalItems: totalItems
            }
        };
    }
}
