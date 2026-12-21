
import { Router } from 'express';
import { CoursesController } from './courses.controller';
import { verifyToken, requireRole } from '../../middlewares/auth.middleware';
import { UserRole } from '../../entities/user.entity';

const router = Router();
const controller = new CoursesController();

router.use(verifyToken);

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
    '/available',
    requireRole([UserRole.STUDENT_PARENT]),
    controller.getAvailable
);

router.get(
    '/',
    requireRole([UserRole.CLUB_OWNER]),
    controller.getAll
);

router.get(
    '/:id',
    // Allowed for all roles to view details, assuming they have access/permission context
    requireRole([UserRole.CLUB_OWNER, UserRole.STUDENT_PARENT]),
    controller.getById
);

export default router;
