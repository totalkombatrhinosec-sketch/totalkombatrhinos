
import { Request, Response, NextFunction } from 'express';
import { AnalyticsService } from './analytics.service';

export class AnalyticsController {
    private service: AnalyticsService;

    constructor() {
        this.service = new AnalyticsService();
    }

    getClubMetrics = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const clubId = (req as any).user.clubId;
            if (!clubId) {
                res.status(400).json({ success: false, message: 'User is not associated with a club' });
                return;
            }

            const daysParam = Number(req.query.days);
            const days = Number.isFinite(daysParam) && daysParam > 0 ? Math.min(daysParam, 365) : 30;
            const metrics = await this.service.getClubDashboardMetrics(clubId, days);
            res.status(200).json({ success: true, data: metrics });
        } catch (error) {
            next(error);
        }
    };

    getAdminMetrics = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const metrics = await this.service.getAdminDashboardMetrics();
            res.status(200).json({ success: true, data: metrics });
        } catch (error) {
            next(error);
        }
    };

    getStudentMetrics = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const userId = (req as any).user?.userId;
            if (!userId) {
                res.status(401).json({ success: false, message: 'Unauthorized' });
                return;
            }
            const metrics = await this.service.getStudentDashboardMetrics(userId);
            res.status(200).json({ success: true, data: metrics });
        } catch (error) {
            next(error);
        }
    };

    getPaymentsSummary = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const clubId = (req as any).user?.clubId;
            if (!clubId) {
                res.status(400).json({ success: false, message: 'User is not associated with a club' });
                return;
            }
            const summary = await this.service.getClubPaymentsSummary(clubId);
            res.status(200).json({ success: true, data: summary });
        } catch (error) {
            next(error);
        }
    };

    getReports = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const clubId = (req as any).user?.clubId;
            if (!clubId) {
                res.status(400).json({ success: false, message: 'User is not associated with a club' });
                return;
            }
            const reports = await this.service.getClubReports(clubId);
            res.status(200).json({ success: true, data: reports });
        } catch (error) {
            next(error);
        }
    };
}
