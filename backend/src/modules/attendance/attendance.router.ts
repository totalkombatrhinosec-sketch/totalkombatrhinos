
import { Router } from 'express';
import { AttendanceController } from './attendance.controller';
import { verifyToken, requireRole } from '../../middlewares/auth.middleware';
import { UserRole } from '../../entities/user.entity';
import { ATTENDANCE_ROLES } from '../../config/roles.config';

const router = Router();
const controller = new AttendanceController();

router.use(verifyToken);

router.post(
    '/',
    requireRole(ATTENDANCE_ROLES),
    controller.register
);

router.post(
    '/batch',
    requireRole(ATTENDANCE_ROLES),
    controller.registerBatch
);

router.post(
    '/auto-close',
    requireRole(ATTENDANCE_ROLES),
    controller.autoClose
);

router.get(
    '/stats',
    requireRole(ATTENDANCE_ROLES),
    controller.getStats
);

router.get(
    '/',
    requireRole([...ATTENDANCE_ROLES, UserRole.STUDENT_PARENT]),
    controller.getAll
);

router.patch(
    '/:id',
    requireRole(ATTENDANCE_ROLES),
    controller.update
);

router.delete(
    '/:id',
    requireRole(ATTENDANCE_ROLES),
    controller.remove
);

export default router;
