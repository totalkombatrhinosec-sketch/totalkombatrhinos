
import { Request, Response } from 'express';
import { PointsService } from './points.service';
import { PointTransactionType } from '../../entities/point-transaction.entity';
import { AppDataSource } from '../../config/database.config';
import { Student } from '../../entities/student.entity';
import { UserRole } from '../../entities/user.entity';

export class PointsController {
    private service: PointsService;

    constructor() {
        this.service = new PointsService();
    }

    // NOTE: This endpoint might be internal or admin-only for manual corrections, 
    // as points usually come from other events (Attendance, Payment, etc.)
    // But adhering to the structure:
    addPoints = async (req: Request, res: Response) => {
        try {
            const { studentId, type, amount } = req.body;
            const clubId = (req as any).user.clubId; // From token middleware

            if (!studentId || typeof amount !== 'number' || !Number.isFinite(amount) || amount === 0) {
                return res.status(400).json({ success: false, message: 'Invalid studentId or amount' });
            }

            if (!Object.values(PointTransactionType).includes(type)) {
                return res.status(400).json({ success: false, message: 'Invalid point type' });
            }

            const student = await AppDataSource.getRepository(Student).findOne({
                where: { id: studentId, clubId }
            });
            if (!student) {
                return res.status(404).json({ success: false, message: 'Student not found in club' });
            }

            const transaction = await this.service.addPoints(studentId, clubId, type, amount);

            return res.status(201).json({
                success: true,
                data: transaction,
                message: 'Points added successfully'
            });
        } catch (error) {
            console.error('Error adding points:', error);
            return res.status(500).json({ success: false, message: 'Internal server error' });
        }
    };

    getHistory = async (req: Request, res: Response) => {
        try {
            const studentId = req.params.studentId as string;
            const user = (req as any).user;
            const clubId = user.clubId;

            const student = await AppDataSource.getRepository(Student).findOne({
                where: { id: studentId, clubId }
            });
            if (!student) {
                return res.status(404).json({ success: false, message: 'Student not found in club' });
            }
            if (user.role === UserRole.STUDENT_PARENT && student.userId !== user.userId) {
                return res.status(403).json({ success: false, message: 'Forbidden' });
            }

            const page = parseInt(req.query.page as string) || 1;
            const limit = parseInt(req.query.limit as string) || 10;

            const result = await this.service.getStudentHistory(studentId, clubId, page, limit);

            return res.status(200).json({
                success: true,
                ...result
            });
        } catch (error) {
            console.error('Error getting points history:', error);
            return res.status(500).json({ success: false, message: 'Internal server error' });
        }
    }
}
