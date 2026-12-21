
import { Request, Response } from 'express';
import { PaymentsService } from './payments.service';
import { CreatePaymentDto } from './payments.dto';
import { PaymentStatus } from '../../entities/payment.entity';

export class PaymentsController {
    private service: PaymentsService;

    constructor() {
        this.service = new PaymentsService();
    }

    create = async (req: Request, res: Response) => {
        try {
            const data: CreatePaymentDto = req.body;
            const clubId = (req as any).user.clubId;
            const payment = await this.service.create(data, clubId);
            res.status(201).json({ success: true, data: payment });
        } catch (error) {
            if (error instanceof Error) {
                res.status(400).json({ success: false, message: error.message });
            } else {
                res.status(500).json({ success: false, message: 'Internal server error' });
            }
        }
    };

    markAsPaid = async (req: Request, res: Response) => {
        try {
            const { id } = req.params as { id: string };
            const clubId = (req as any).user.clubId;
            const method = req.body?.method;
            const payment = await this.service.markAsPaid(id, clubId, method);
            res.status(200).json({ success: true, data: payment });
        } catch (error) {
            if (error instanceof Error) {
                res.status(400).json({ success: false, message: error.message });
            } else {
                res.status(500).json({ success: false, message: 'Internal server error' });
            }
        }
    };

    getAll = async (req: Request, res: Response) => {
        try {
            const clubId = (req as any).user.clubId;
            const page = parseInt(req.query.page as string) || 1;
            const limit = parseInt(req.query.limit as string) || 10;
            const studentId = req.query.studentId as string;
            const status = req.query.status as PaymentStatus;

            const isStudent = (req as any).user.role === 'STUDENT_PARENT';
            let result;

            if (isStudent) {
                // Ignore query studentId, force self
                const userId = (req as any).user.userId;
                result = await this.service.findAllForUser(userId, clubId, page, limit, status);
            } else {
                result = await this.service.findAll(clubId, page, limit, studentId, status);
            }
            res.status(200).json({ success: true, ...result });
        } catch (error) {
            if (error instanceof Error) {
                res.status(500).json({ success: false, message: error.message });
            } else {
                res.status(500).json({ success: false, message: 'Internal server error' });
            }
        }
    };

    getOverdue = async (req: Request, res: Response) => {
        try {
            const clubId = (req as any).user.clubId;
            const page = parseInt(req.query.page as string) || 1;
            const limit = parseInt(req.query.limit as string) || 10;

            const result = await this.service.findOverdue(clubId, page, limit);
            res.status(200).json({ success: true, ...result });
        } catch (error) {
            if (error instanceof Error) {
                res.status(500).json({ success: false, message: error.message });
            } else {
                res.status(500).json({ success: false, message: 'Internal server error' });
            }
        }
    };
}
