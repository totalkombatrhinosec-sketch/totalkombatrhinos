
import { Router } from 'express';
import { PaymentsController } from './payments.controller';
import { verifyToken, requireRole } from '../../middlewares/auth.middleware';
import { UserRole } from '../../entities/user.entity';
import { PAYMENTS_ROLES } from '../../config/roles.config';

const router = Router();
const controller = new PaymentsController();

router.use(verifyToken);

router.post(
    '/',
    requireRole(PAYMENTS_ROLES),
    controller.create
);

router.patch(
    '/:id/pay',
    requireRole(PAYMENTS_ROLES),
    controller.markAsPaid
);

router.get(
    '/',
    requireRole([...PAYMENTS_ROLES, UserRole.STUDENT_PARENT]),
    controller.getAll
);

router.get(
    '/overdue',
    requireRole(PAYMENTS_ROLES),
    controller.getOverdue
);

export default router;
