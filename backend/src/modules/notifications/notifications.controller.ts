
import { Request, Response, NextFunction } from 'express';
import { NotificationService } from './notifications.service';

export class NotificationController {
    private service: NotificationService;

    constructor() {
        this.service = new NotificationService();
    }

    getNotifications = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const userId = req.user?.userId;

            if (!userId) {
                res.status(401).json({ message: 'Unauthorized' });
                return;
            }

            const page = parseInt(req.query.page as string) || 1;
            const limit = parseInt(req.query.limit as string) || 20;
            const offset = (page - 1) * limit;

            const result = await this.service.getUserNotifications(userId, limit, offset);

            res.status(200).json(result);
        } catch (error) {
            next(error);
        }
    };

    markAsRead = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const userId = req.user?.userId;
            if (!userId) {
                res.status(401).json({ message: 'Unauthorized' });
                return;
            }
            const { id } = req.params;

            await this.service.markAsRead(id as string, userId);

            res.status(200).json({ success: true, message: 'Notification marked as read' });
        } catch (error) {
            next(error);
        }
    };

    markAllAsRead = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const userId = req.user?.userId;

            if (!userId) {
                res.status(401).json({ message: 'Unauthorized' });
                return;
            }

            await this.service.markAllAsRead(userId);

            res.status(200).json({ success: true, message: 'All notifications marked as read' });
        } catch (error) {
            next(error);
        }
    };
}
