
import { Router } from 'express';
import { CoursesController } from './courses.controller';
import { verifyToken, requireRole } from '../../middlewares/auth.middleware';
import { UserRole } from '../../entities/user.entity';
import { ACADEMY_ROLES } from '../../config/roles.config';

const router = Router();
const controller = new CoursesController();

router.use(verifyToken);

router.post(
    '/',
    requireRole(ACADEMY_ROLES),
    controller.create
);

router.patch(
    '/:id',
    requireRole(ACADEMY_ROLES),
    controller.update
);

router.delete(
    '/:id',
    requireRole(ACADEMY_ROLES),
    controller.delete
);

router.get(
    '/available',
    requireRole([UserRole.STUDENT_PARENT]),
    controller.getAvailable
);

router.get(
    '/',
    requireRole(ACADEMY_ROLES),
    controller.getAll
);

router.get(
    '/:id',
    // Allowed for all roles to view details, assuming they have access/permission context
    requireRole([...ACADEMY_ROLES, UserRole.STUDENT_PARENT]),
    controller.getById
);

export default router;
