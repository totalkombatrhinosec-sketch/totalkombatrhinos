
import { Router } from 'express';
import { EquipmentController } from './equipment.controller';
import { verifyToken, requireRole } from '../../middlewares/auth.middleware';
import { UserRole } from '../../entities/user.entity';
import { ECOMMERCE_ROLES, CLUB_STAFF_ROLES } from '../../config/roles.config';
import { checkPlanFeature } from '../../middlewares/plan.middleware';
import { PlanType } from '../../entities/club.entity';

const router = Router();
const controller = new EquipmentController();

router.use(verifyToken);
router.use(checkPlanFeature([PlanType.PRO, PlanType.ELITE]));

router.get(
    '/renewals',
    requireRole(ECOMMERCE_ROLES),
    controller.checkRenewals
);

router.get(
    '/student/:id',
    requireRole([...CLUB_STAFF_ROLES, UserRole.STUDENT_PARENT]),
    controller.getStudentEquipment
);

export default router;
