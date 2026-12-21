
import { Router } from 'express';
import { PaymentsController } from './payments.controller';
import { verifyToken, requireRole } from '../../middlewares/auth.middleware';
import { UserRole } from '../../entities/user.entity';

const router = Router();
const controller = new PaymentsController();

router.use(verifyToken);

router.post(
    '/',
    requireRole([UserRole.CLUB_OWNER]),
    controller.create
);

router.patch(
    '/:id/pay',
    requireRole([UserRole.CLUB_OWNER]),
    controller.markAsPaid
);

router.get(
    '/',
    requireRole([UserRole.CLUB_OWNER, UserRole.STUDENT_PARENT]),
    controller.getAll
);

router.get(
    '/overdue',
    requireRole([UserRole.CLUB_OWNER]),
    controller.getOverdue
);

export default router;
