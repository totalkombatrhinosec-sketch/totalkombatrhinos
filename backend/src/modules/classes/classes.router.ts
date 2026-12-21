import { Router } from 'express';
import { ClassesController } from './classes.controller';
import { verifyToken, requireRole } from '../../middlewares/auth.middleware';
import { UserRole } from '../../entities/user.entity';

const router = Router();
const controller = new ClassesController();

router.use(verifyToken);

router.get(
    '/',
    requireRole([UserRole.CLUB_OWNER]),
    controller.getAll
);

router.get(
    '/:id',
    requireRole([UserRole.CLUB_OWNER]),
    controller.getById
);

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

export default router;
