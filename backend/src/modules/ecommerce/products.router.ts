
import { Router } from 'express';
import { ProductsController } from './products.controller';
import { verifyToken, requireRole } from '../../middlewares/auth.middleware';
import { UserRole } from '../../entities/user.entity';
import { checkPlanFeature } from '../../middlewares/plan.middleware';
import { PlanType } from '../../entities/club.entity';

const router = Router();
const controller = new ProductsController();

router.use(verifyToken);
// Ecommerce restricted to PRO and ELITE
router.use(checkPlanFeature([PlanType.PRO, PlanType.ELITE]));

router.post(
    '/',
    requireRole([UserRole.CLUB_OWNER]),
    controller.create
);

router.patch(
    '/:id',
    requireRole([UserRole.CLUB_OWNER]),
    controller.update
);

router.delete(
    '/:id',
    requireRole([UserRole.CLUB_OWNER]),
    controller.delete
);

router.get(
    '/',
    controller.getAll
);

router.get(
    '/:id',
    controller.getById
);

export default router;
