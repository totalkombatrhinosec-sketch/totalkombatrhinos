
import { Repository } from 'typeorm';
import { Notification } from '../../entities/notification.entity';
import { AppDataSource } from '../../config/database.config';

export class NotificationService {
    private notificationRepository: Repository<Notification>;

    constructor() {
        this.notificationRepository = AppDataSource.getRepository(Notification);
    }

    async createNotification(userId: string, title: string, message: string, type: string = 'info') {
        const notification = this.notificationRepository.create({
            userId,
            title,
            message,
            type,
            isRead: false
        });
        return await this.notificationRepository.save(notification);
    }

    async getUserNotifications(userId: string, limit: number = 20, offset: number = 0) {
        const [notifications, total] = await this.notificationRepository.findAndCount({
            where: { userId },
            order: { createdAt: 'DESC' },
            take: limit,
            skip: offset
        });

        return {
            notifications,
            total
        };
    }

    async markAsRead(id: string, userId: string) {
        await this.notificationRepository.update({ id, userId }, { isRead: true });
        return { success: true };
    }

    async markAllAsRead(userId: string) {
        await this.notificationRepository.update({ userId, isRead: false }, { isRead: true });
        return { success: true };
    }
}
