import { Router } from 'express';
import { EcommerceController } from './ecommerce.controller';
import { verifyToken, requireRole } from '../../middlewares/auth.middleware';
import { UserRole } from '../../entities/user.entity';
import { checkPlanFeature } from '../../middlewares/plan.middleware';
import { PlanType } from '../../entities/club.entity';

const router = Router();
const controller = new EcommerceController();

router.use(verifyToken);
router.use(checkPlanFeature([PlanType.PRO, PlanType.ELITE]));

router.get('/settings', controller.getSettings);
router.patch(
    '/settings',
    requireRole([UserRole.CLUB_OWNER]),
    controller.updateSettings
);
router.post('/payphone/prepare', controller.preparePayphone);
router.post('/payphone/confirm', controller.confirmPayphone);

export default router;
