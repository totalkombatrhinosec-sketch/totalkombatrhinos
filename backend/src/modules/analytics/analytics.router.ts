
import { Router } from 'express';
import { AnalyticsController } from './analytics.controller';
import { verifyToken, requireRole } from '../../middlewares/auth.middleware';
import { UserRole } from '../../entities/user.entity';

const router = Router();
const controller = new AnalyticsController();

router.use(verifyToken);

// Club Dashboard Metrics
router.get(
    '/club',
    requireRole([UserRole.CLUB_OWNER]),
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
    requireRole([UserRole.CLUB_OWNER]),
    controller.getPaymentsSummary
);

// Club Consolidated Reports
router.get(
    '/reports',
    requireRole([UserRole.CLUB_OWNER]),
    controller.getReports
);

export default router;
