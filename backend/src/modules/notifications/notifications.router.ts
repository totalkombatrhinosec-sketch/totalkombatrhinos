
import { Router } from 'express';
import { NotificationController } from './notifications.controller';
import { verifyToken } from '../../middlewares/auth.middleware';

const router = Router();
const controller = new NotificationController();

// Retrieve notifications
router.get('/', verifyToken, controller.getNotifications);

// Mark specific notification as read
router.patch('/:id/read', verifyToken, controller.markAsRead);

// Mark all as read
router.patch('/read-all', verifyToken, controller.markAllAsRead);

export default router;
