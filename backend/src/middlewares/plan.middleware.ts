
import { Request, Response, NextFunction } from 'express';
import { AppDataSource } from '../config/database.config';
import { Club, PlanType } from '../entities/club.entity';
import { AppError } from '../utils/app-error';

const PLAN_CACHE_TTL_MS = 60_000;
const clubPlanCache = new Map<string, { planType: PlanType; expiresAt: number }>();

export const invalidateClubPlanCache = (clubId: string) => {
    clubPlanCache.delete(clubId);
};

export const checkPlanFeature = (requiredPlan: PlanType[]) => {
    return async (req: Request, res: Response, next: NextFunction) => {
        try {
            const user = (req as any).user;
            if (!user || !user.clubId) {
                return next(new AppError('Authenticated user or club not found', 401));
            }

            let planType: PlanType | undefined;
            const cached = clubPlanCache.get(user.clubId);
            if (cached && cached.expiresAt > Date.now()) {
                planType = cached.planType;
            } else {
                const clubRepo = AppDataSource.getRepository(Club);
                const club = await clubRepo.findOne({
                    where: { id: user.clubId },
                    select: ['id', 'planType'],
                });

                if (!club) {
                    return next(new AppError('Club not found', 404));
                }

                planType = club.planType;
                clubPlanCache.set(user.clubId, {
                    planType,
                    expiresAt: Date.now() + PLAN_CACHE_TTL_MS,
                });
            }

            if (!requiredPlan.includes(planType)) {
                return next(new AppError('Your plan does not support this feature', 403));
            }

            next();
        } catch (error) {
            next(error);
        }
    };
};
