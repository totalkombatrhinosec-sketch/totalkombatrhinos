
import { Router } from 'express';
import { ClubsController } from './clubs.controller';
import { verifyToken, requireRole } from '../../middlewares/auth.middleware';
import { UserRole } from '../../entities/user.entity';

const router = Router();
const controller = new ClubsController();

router.get('/public-branding', controller.getPublicBranding);

router.post(
    '/',
    verifyToken,
    requireRole([UserRole.CLUB_OWNER]),
    controller.create
);

router.patch(
    '/:id',
    verifyToken,
    requireRole([UserRole.CLUB_OWNER]),
    controller.update
);

router.get(
    '/my-club',
    verifyToken,
    controller.getMyClub
);

router.get(
    '/',
    verifyToken,
    requireRole([UserRole.CLUB_OWNER]),
    controller.getAll
);

export default router;
