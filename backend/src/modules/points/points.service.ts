
import { AppDataSource } from '../../config/database.config';
import { PointTransaction, PointTransactionType } from '../../entities/point-transaction.entity';
import { Student } from '../../entities/student.entity';

export class PointsService {
    private pointRepo = AppDataSource.getRepository(PointTransaction);
    private studentRepo = AppDataSource.getRepository(Student);

    async addPoints(studentId: string, clubId: string, type: PointTransactionType, amount: number, transactionContext?: any): Promise<PointTransaction> {
        return await AppDataSource.transaction(async (manager) => {
            // 1. Create Point Transaction using the transactional manager
            const transaction = manager.create(PointTransaction, {
                studentId,
                clubId,
                type,
                points: amount,
            });
            await manager.save(transaction);

            // 2. Recalculate total points for the student using the transactional manager
            // We use COALESCE to handle cases where there might be no transactions (though we just added one)
            // and ensure we sum correctly.
            const totalPointsResult = await manager
                .createQueryBuilder(PointTransaction, 'pt')
                .select('SUM(pt.points)', 'total')
                .where('pt.studentId = :studentId', { studentId })
                .getRawOne();

            const totalPoints = totalPointsResult && totalPointsResult.total ? parseInt(totalPointsResult.total, 10) : 0;

            // 3. Update Student entity with the recalculated total
            await manager.update(Student, { id: studentId }, { points: totalPoints });

            return transaction;
        });
    }

    // Helper method to get transaction history for a student
    async getStudentHistory(studentId: string, clubId: string, page: number = 1, limit: number = 10) {
        const [data, total] = await this.pointRepo.findAndCount({
            where: { studentId, clubId },
            order: { createdAt: 'DESC' },
            skip: (page - 1) * limit,
            take: limit,
        });

        return {
            data,
            pagination: {
                currentPage: page,
                totalPages: Math.ceil(total / limit),
                totalItems: total,
            },
        };
    }
}
