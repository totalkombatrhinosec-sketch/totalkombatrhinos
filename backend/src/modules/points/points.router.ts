import { Router } from 'express';
import { PointsController } from './points.controller';
import { verifyToken, requireRole } from '../../middlewares/auth.middleware';
import { validateBody } from '../../middlewares/validate.middleware';
import { AddPointsDto } from './points.dto';
import { UserRole } from '../../entities/user.entity';

const router = Router();
const controller = new PointsController();

router.post(
    '/add',
    verifyToken,
    requireRole([UserRole.CLUB_OWNER]),
    validateBody(AddPointsDto),
    controller.addPoints
);

router.get(
    '/history/:studentId',
    verifyToken,
    requireRole([UserRole.CLUB_OWNER, UserRole.STUDENT_PARENT]),
    controller.getHistory
);

export default router;
