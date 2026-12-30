
import { Router } from 'express';
import { AnalyticsController } from './analytics.controller';
import { verifyToken, requireRole } from '../../middlewares/auth.middleware';
import { UserRole } from '../../entities/user.entity';
import { DASHBOARD_ROLES, PAYMENTS_ROLES } from '../../config/roles.config';

const router = Router();
const controller = new AnalyticsController();

router.use(verifyToken);

// Club Dashboard Metrics
router.get(
    '/club',
    requireRole(DASHBOARD_ROLES),
    controller.getClubMetrics
);

// Admin SaaS Dashboard Metrics (restricted — no public SUPER_ADMIN role in UserRole)
router.get(
    '/admin',
    (_req, res) => {
        res.status(403).json({ success: false, message: 'Acceso restringido a administración SaaS' });
    }
);

// Student Dashboard Metrics
router.get(
    '/student',
    requireRole([UserRole.STUDENT_PARENT]),
    controller.getStudentMetrics
);

// Club Payments & Finance Summary
router.get(
    '/payments',
    requireRole(PAYMENTS_ROLES),
    controller.getPaymentsSummary
);

export default router;
