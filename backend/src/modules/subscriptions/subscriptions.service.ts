import { AppDataSource } from '../../config/database.config';
import { Club, PlanType } from '../../entities/club.entity';
import { Student } from '../../entities/student.entity';
import { AppError } from '../../utils/app-error';

export const PLAN_LIMITS_CONFIG: Record<PlanType, { maxStudents: number; price: number; label: string }> = {
    [PlanType.BASIC]: { maxStudents: 50, price: 29, label: 'Plan Básico' },
    [PlanType.PRO]: { maxStudents: 150, price: 59, label: 'Plan Pro' },
    [PlanType.ELITE]: { maxStudents: 9999, price: 99, label: 'Plan Elite' },
};

export class SubscriptionsService {
    private clubRepo = AppDataSource.getRepository(Club);
    private studentRepo = AppDataSource.getRepository(Student);

    async getCurrentSubscription(clubId: string) {
        const club = await this.clubRepo.findOne({ where: { id: clubId } });
        if (!club) throw new AppError('Club no encontrado', 404);

        const studentsCount = await this.studentRepo.count({ where: { clubId } });
        const planInfo = PLAN_LIMITS_CONFIG[club.planType] || PLAN_LIMITS_CONFIG[PlanType.BASIC];

        return {
            planType: club.planType,
            planLabel: planInfo.label,
            price: planInfo.price,
            maxStudents: planInfo.maxStudents,
            studentsCount,
            isActive: club.isActive,
        };
    }

    async updatePlan(clubId: string, planType: PlanType) {
        const club = await this.clubRepo.findOne({ where: { id: clubId } });
        if (!club) throw new AppError('Club no encontrado', 404);

        club.planType = planType;
        await this.clubRepo.save(club);

        return await this.getCurrentSubscription(clubId);
    }
}
