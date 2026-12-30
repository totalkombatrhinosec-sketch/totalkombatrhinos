
import { Router } from 'express';
import { OrdersController } from './orders.controller';
import { verifyToken, requireRole } from '../../middlewares/auth.middleware';
import { UserRole } from '../../entities/user.entity';
import { ECOMMERCE_ROLES } from '../../config/roles.config';
import { checkPlanFeature } from '../../middlewares/plan.middleware';
import { PlanType } from '../../entities/club.entity';

const router = Router();
const controller = new OrdersController();

router.use(verifyToken);
// Orders restricted to PRO and ELITE
router.use(checkPlanFeature([PlanType.PRO, PlanType.ELITE]));

router.post(
    '/',
    requireRole([...ECOMMERCE_ROLES, UserRole.STUDENT_PARENT]),
    controller.create
);

router.patch(
    '/:id/pay',
    requireRole(ECOMMERCE_ROLES),
    controller.confirmPayment
);

router.patch(
    '/:id/deliver',
    requireRole(ECOMMERCE_ROLES),
    controller.deliverOrder
);

router.get(
    '/',
    requireRole([...ECOMMERCE_ROLES, UserRole.STUDENT_PARENT]),
    controller.getAll
);

export default router;
