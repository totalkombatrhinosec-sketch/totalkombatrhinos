
import { Router } from 'express';
import { AttendanceController } from './attendance.controller';
import { verifyToken, requireRole } from '../../middlewares/auth.middleware';
import { UserRole } from '../../entities/user.entity';

const router = Router();
const controller = new AttendanceController();

router.use(verifyToken);

router.post(
    '/',
    requireRole([UserRole.CLUB_OWNER]),
    controller.register
);

router.post(
    '/batch',
    requireRole([UserRole.CLUB_OWNER]),
    controller.registerBatch
);

router.get(
    '/stats',
    requireRole([UserRole.CLUB_OWNER]),
    controller.getStats
);

router.get(
    '/',
    requireRole([UserRole.CLUB_OWNER, UserRole.STUDENT_PARENT]),
    controller.getAll
);

router.patch(
    '/:id',
    requireRole([UserRole.CLUB_OWNER]),
    controller.update
);

router.delete(
    '/:id',
    requireRole([UserRole.CLUB_OWNER]),
    controller.remove
);

export default router;
