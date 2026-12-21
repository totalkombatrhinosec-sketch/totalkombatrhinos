
import { Router } from 'express';
import { EnrollmentsController } from './enrollments.controller';
import { verifyToken, requireRole } from '../../middlewares/auth.middleware';
import { validateBody } from '../../middlewares/validate.middleware';
import { CreateEnrollmentDto } from './enrollments.dto';
import { UserRole } from '../../entities/user.entity';

const router = Router();
const controller = new EnrollmentsController();

router.use(verifyToken);

router.post(
    '/',
    requireRole([UserRole.CLUB_OWNER, UserRole.STUDENT_PARENT]),
    validateBody(CreateEnrollmentDto),
    controller.enroll
);

router.patch(
    '/:id/complete',
    // Only admins/owners should mark as complete or system? 
    // Usually system after watching videos. Manual completion for now?
    requireRole([UserRole.CLUB_OWNER]),
    controller.complete
);

router.get(
    '/',
    requireRole([UserRole.CLUB_OWNER, UserRole.STUDENT_PARENT]),
    controller.getAll
);

export default router;
