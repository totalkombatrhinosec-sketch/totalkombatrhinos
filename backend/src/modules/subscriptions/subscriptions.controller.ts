import { Request, Response } from 'express';
import { AppDataSource } from '../../config/database.config';
import { Club, PlanType } from '../../entities/club.entity';
import { Student, StudentStatus } from '../../entities/student.entity';
import { User, UserRole } from '../../entities/user.entity';

const PLAN_LIMITS: Record<string, { students: number; staff: number; price: number }> = {
    BASIC: { students: 50, staff: 2, price: 29 },
    PRO: { students: 200, staff: 5, price: 49 },
    ELITE: { students: 1000, staff: 20, price: 99 },
};

export class SubscriptionsController {
    getCurrent = async (req: Request, res: Response) => {
        try {
            const clubId = (req as any).user.clubId;
            const club = await AppDataSource.getRepository(Club).findOne({ where: { id: clubId } });
            if (!club) return res.status(404).json({ success: false, message: 'Club not found' });

            const activeStudents = await AppDataSource.getRepository(Student).count({
                where: { clubId, status: StudentStatus.ACTIVE }
            });
            const staffCount = await AppDataSource.getRepository(User).count({
                where: { clubId, role: UserRole.CLUB_OWNER }
            });

            const limits = PLAN_LIMITS[club.planType] || PLAN_LIMITS.BASIC;

            res.json({
                success: true,
                data: {
                    clubName: club.name,
                    planType: club.planType,
                    isActive: club.isActive,
                    activeStudents,
                    staffCount,
                    limits
                }
            });
        } catch (error) {
            res.status(500).json({ success: false, message: 'Server error' });
        }
    };

    updatePlan = async (req: Request, res: Response) => {
        try {
            const clubId = (req as any).user.clubId;
            const { planType } = req.body;
            if (!Object.values(PlanType).includes(planType)) {
                return res.status(400).json({ success: false, message: 'Plan inválido' });
            }
            const repo = AppDataSource.getRepository(Club);
            const club = await repo.findOne({ where: { id: clubId } });
            if (!club) return res.status(404).json({ success: false, message: 'Club not found' });

            club.planType = planType;
            await repo.save(club);
            res.json({ success: true, data: { planType: club.planType } });
        } catch (error) {
            res.status(500).json({ success: false, message: 'Server error' });
        }
    };
}
