import { Request, Response } from 'express';
import { AppDataSource } from '../../config/database.config';
import { CommunicationCampaign, MessageTemplate } from '../../entities/communication.entity';
import { Student } from '../../entities/student.entity';
import { Notification } from '../../entities/notification.entity';
import { sendEmail } from '../../utils/mailer';

export class CommunicationController {
    getCampaigns = async (req: Request, res: Response) => {
        try {
            const clubId = (req as any).user.clubId;
            const campaigns = await AppDataSource.getRepository(CommunicationCampaign).find({
                where: { clubId },
                order: { createdAt: 'DESC' }
            });
            res.json({ success: true, data: campaigns });
        } catch (error) {
            console.error('Error fetching campaigns:', error);
            res.status(500).json({ success: false, message: 'Server error' });
        }
    };

    createCampaign = async (req: Request, res: Response) => {
        try {
            const clubId = (req as any).user.clubId;
            const { title, channel, audience, message, recipientUserIds } = req.body;
            if (!message || !String(message).trim()) {
                return res.status(400).json({ success: false, message: 'El mensaje es obligatorio' });
            }

            const studentRepo = AppDataSource.getRepository(Student);
            const students = await studentRepo.find({ where: { clubId }, relations: ['user'] });

            const clubUserIds = new Set(students.map(s => s.userId).filter(Boolean));
            const targetUserIds: string[] = Array.isArray(recipientUserIds) && recipientUserIds.length > 0
                ? recipientUserIds.filter((uid: string) => clubUserIds.has(uid))
                : Array.from(clubUserIds);

            const campaignRepo = AppDataSource.getRepository(CommunicationCampaign);
            const campaign = campaignRepo.create({
                clubId,
                title: title || `Campaña ${channel || 'push'}`,
                channel: channel || 'push',
                audience: audience || 'all',
                message: String(message).trim(),
                recipientsCount: targetUserIds.length,
                status: 'Enviado'
            });
            const saved = await campaignRepo.save(campaign);

            // Create in-app notifications for recipients
            if (targetUserIds.length > 0) {
                const notifRepo = AppDataSource.getRepository(Notification);
                const notifs = targetUserIds.map(uid => notifRepo.create({
                    userId: uid,
                    title: campaign.title,
                    message: campaign.message,
                    type: 'info',
                    isRead: false
                }));
                await notifRepo.save(notifs);
            }

            if ((channel || 'push') === 'email') {
                const targetSet = new Set(targetUserIds);
                const recipients = students.filter((s) => targetSet.has(s.userId) && s.user?.email);
                await Promise.allSettled(
                    recipients.map((s) =>
                        sendEmail({
                            to: s.user.email,
                            subject: campaign.title,
                            html: `<p>${campaign.message}</p>`,
                            text: campaign.message,
                        })
                    )
                );
            }

            res.status(201).json({ success: true, data: saved });
        } catch (error) {
            console.error('Error creating campaign:', error);
            res.status(500).json({ success: false, message: 'Server error' });
        }
    };

    getTemplates = async (req: Request, res: Response) => {
        try {
            const clubId = (req as any).user.clubId;
            const templates = await AppDataSource.getRepository(MessageTemplate).find({
                where: { clubId },
                order: { createdAt: 'DESC' }
            });
            res.json({ success: true, data: templates });
        } catch (error) {
            res.status(500).json({ success: false, message: 'Server error' });
        }
    };

    createTemplate = async (req: Request, res: Response) => {
        try {
            const clubId = (req as any).user.clubId;
            const { name, subject, content, category } = req.body;
            if (!name || !content) {
                return res.status(400).json({ success: false, message: 'Nombre y contenido son obligatorios' });
            }
            const repo = AppDataSource.getRepository(MessageTemplate);
            const tpl = repo.create({
                clubId,
                name: String(name).trim(),
                subject: subject ? String(subject).trim() : String(name).trim(),
                content: String(content).trim(),
                category: category || 'General'
            });
            const saved = await repo.save(tpl);
            res.status(201).json({ success: true, data: saved });
        } catch (error) {
            res.status(500).json({ success: false, message: 'Server error' });
        }
    };

    deleteTemplate = async (req: Request, res: Response) => {
        try {
            const clubId = (req as any).user.clubId;
            const id = req.params.id as string;
            const repo = AppDataSource.getRepository(MessageTemplate);
            const tpl = await repo.findOne({ where: { id, clubId } });
            if (!tpl) return res.status(404).json({ success: false, message: 'Template not found' });
            await repo.remove(tpl);
            res.json({ success: true, message: 'Template deleted' });
        } catch (error) {
            res.status(500).json({ success: false, message: 'Server error' });
        }
    };
}
