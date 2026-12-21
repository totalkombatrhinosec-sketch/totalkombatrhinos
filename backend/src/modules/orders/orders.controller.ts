
import { Request, Response } from 'express';
import { OrdersService } from './orders.service';
import { CreateOrderDto } from './orders.dto';
import { AppDataSource } from '../../config/database.config';
import { Student } from '../../entities/student.entity';
import { UserRole } from '../../entities/user.entity';

export class OrdersController {
    private service: OrdersService;

    constructor() {
        this.service = new OrdersService();
    }

    create = async (req: Request, res: Response) => {
        try {
            const data: CreateOrderDto = req.body;
            const user = (req as any).user;
            const clubId = user.clubId;

            if (user.role === UserRole.STUDENT_PARENT) {
                const student = await AppDataSource.getRepository(Student).findOne({
                    where: { userId: user.userId, clubId }
                });
                if (!student) {
                    return res.status(404).json({ success: false, message: 'Perfil de alumno no encontrado' });
                }
                data.studentId = student.id;
            }

            const order = await this.service.create(data, clubId);
            res.status(201).json({ success: true, data: order });
        } catch (error) {
            if (error instanceof Error) {
                res.status(400).json({ success: false, message: error.message });
            } else {
                res.status(500).json({ success: false, message: 'Internal server error' });
            }
        }
    };

    confirmPayment = async (req: Request, res: Response) => {
        try {
            const id = String(req.params.id);
            const clubId = (req as any).user.clubId;
            const order = await this.service.confirmPayment(id, clubId);
            res.status(200).json({ success: true, data: order });
        } catch (error) {
            if (error instanceof Error) {
                res.status(400).json({ success: false, message: error.message });
            } else {
                res.status(500).json({ success: false, message: 'Internal server error' });
            }
        }
    };

    deliverOrder = async (req: Request, res: Response) => {
        try {
            const id = String(req.params.id);
            const clubId = (req as any).user.clubId;
            const order = await this.service.deliverOrder(id, clubId);
            res.status(200).json({ success: true, data: order });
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
            const user = (req as any).user;
            const clubId = user.clubId;
            const page = parseInt(req.query.page as string) || 1;
            const limit = parseInt(req.query.limit as string) || 10;
            let studentId = req.query.studentId as string;

            if (user.role === UserRole.STUDENT_PARENT) {
                const student = await AppDataSource.getRepository(Student).findOne({
                    where: { userId: user.userId, clubId }
                });
                if (!student) {
                    return res.status(200).json({ success: true, data: [], pagination: { currentPage: page, totalPages: 0, totalItems: 0 } });
                }
                studentId = student.id;
            }

            const result = await this.service.findAll(clubId, page, limit, studentId);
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
