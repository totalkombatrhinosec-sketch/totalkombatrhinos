
import { Router } from 'express';
import { BeltsController } from './belts.controller';
import { verifyToken, requireRole } from '../../middlewares/auth.middleware';
import { UserRole } from '../../entities/user.entity';

const router = Router();
const controller = new BeltsController();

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
    '/',
    controller.getAll
);

export default router;
