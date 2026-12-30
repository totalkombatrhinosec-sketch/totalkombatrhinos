
import { Router } from 'express';
import { CertificatesController } from './certificates.controller';
import { verifyToken, requireRole } from '../../middlewares/auth.middleware';
import { UserRole } from '../../entities/user.entity';
import { TAEKWONDO_READ_ROLES } from '../../config/roles.config';

const router = Router();
const controller = new CertificatesController();

// Public endpoint
router.get(
    '/verify/:code',
    controller.verify
);

// Student own certificates
router.get(
    '/my',
    verifyToken,
    requireRole([UserRole.STUDENT_PARENT]),
    controller.getMy
);

// Club certificates list
router.get(
    '/',
    verifyToken,
    requireRole(TAEKWONDO_READ_ROLES),
    controller.getAll
);

export default router;
