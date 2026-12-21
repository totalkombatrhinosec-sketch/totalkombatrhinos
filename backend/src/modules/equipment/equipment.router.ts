
import { Router } from 'express';
import { EquipmentController } from './equipment.controller';
import { verifyToken, requireRole } from '../../middlewares/auth.middleware';
import { UserRole } from '../../entities/user.entity';
import { checkPlanFeature } from '../../middlewares/plan.middleware';
import { PlanType } from '../../entities/club.entity';

const router = Router();
const controller = new EquipmentController();

router.use(verifyToken);
router.use(checkPlanFeature([PlanType.PRO, PlanType.ELITE]));

router.get(
    '/renewals',
    requireRole([UserRole.CLUB_OWNER]),
    controller.checkRenewals
);

router.get(
    '/student/:id',
    requireRole([UserRole.CLUB_OWNER, UserRole.STUDENT_PARENT]),
    controller.getStudentEquipment
);

export default router;
