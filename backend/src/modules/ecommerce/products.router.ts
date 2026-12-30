
import { Router } from 'express';
import { ProductsController } from './products.controller';
import { verifyToken, requireRole } from '../../middlewares/auth.middleware';
import { EXPENSES_ROLES } from '../../config/roles.config';
import { checkPlanFeature } from '../../middlewares/plan.middleware';
import { PlanType } from '../../entities/club.entity';

const router = Router();
const controller = new ProductsController();

router.use(verifyToken);
// Ecommerce restricted to PRO and ELITE
router.use(checkPlanFeature([PlanType.PRO, PlanType.ELITE]));

router.post(
    '/',
    requireRole(EXPENSES_ROLES),
    controller.create
);

router.patch(
    '/:id',
    requireRole(EXPENSES_ROLES),
    controller.update
);

router.delete(
    '/:id',
    requireRole(EXPENSES_ROLES),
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
