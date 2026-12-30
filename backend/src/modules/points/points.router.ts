import { Router } from 'express';
import { PointsController } from './points.controller';
import { verifyToken, requireRole } from '../../middlewares/auth.middleware';
import { validateBody } from '../../middlewares/validate.middleware';
import { AddPointsDto } from './points.dto';
import { UserRole } from '../../entities/user.entity';
import { TAEKWONDO_WRITE_ROLES, CLUB_STAFF_ROLES } from '../../config/roles.config';

const router = Router();
const controller = new PointsController();

router.post(
    '/add',
    verifyToken,
    requireRole(TAEKWONDO_WRITE_ROLES),
    validateBody(AddPointsDto),
    controller.addPoints
);

router.get(
    '/history/:studentId',
    verifyToken,
    requireRole([...CLUB_STAFF_ROLES, UserRole.STUDENT_PARENT]),
    controller.getHistory
);

export default router;
