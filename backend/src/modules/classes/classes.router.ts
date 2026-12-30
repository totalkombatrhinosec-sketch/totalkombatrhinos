import { Router } from 'express';
import { ClassesController } from './classes.controller';
import { verifyToken, requireRole } from '../../middlewares/auth.middleware';
import { CLASSES_READ_ROLES, CLASSES_WRITE_ROLES } from '../../config/roles.config';

const router = Router();
const controller = new ClassesController();

router.use(verifyToken);

router.get(
    '/',
    requireRole(CLASSES_READ_ROLES),
    controller.getAll
);

router.get(
    '/:id',
    requireRole(CLASSES_READ_ROLES),
    controller.getById
);

router.post(
    '/',
    requireRole(CLASSES_WRITE_ROLES),
    controller.create
);

router.patch(
    '/:id',
    requireRole(CLASSES_WRITE_ROLES),
    controller.update
);

router.delete(
    '/:id',
    requireRole(CLASSES_WRITE_ROLES),
    controller.delete
);

export default router;
