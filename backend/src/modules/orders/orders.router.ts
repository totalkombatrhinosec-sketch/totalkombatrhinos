
import { Router } from 'express';
import { OrdersController } from './orders.controller';
import { verifyToken, requireRole } from '../../middlewares/auth.middleware';
import { UserRole } from '../../entities/user.entity';
import { checkPlanFeature } from '../../middlewares/plan.middleware';
import { PlanType } from '../../entities/club.entity';

const router = Router();
const controller = new OrdersController();

router.use(verifyToken);
// Orders restricted to PRO and ELITE
router.use(checkPlanFeature([PlanType.PRO, PlanType.ELITE]));

router.post(
    '/',
    requireRole([UserRole.CLUB_OWNER, UserRole.STUDENT_PARENT]),
    controller.create
);

router.patch(
    '/:id/pay',
    requireRole([UserRole.CLUB_OWNER]),
    controller.confirmPayment
);

router.patch(
    '/:id/deliver',
    requireRole([UserRole.CLUB_OWNER]),
    controller.deliverOrder
);

router.get(
    '/',
    requireRole([UserRole.CLUB_OWNER, UserRole.STUDENT_PARENT]),
    controller.getAll
);

export default router;
