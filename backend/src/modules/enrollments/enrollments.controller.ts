
import { Request, Response } from 'express';
import { EnrollmentsService } from './enrollments.service';
import { AppDataSource } from '../../config/database.config';
import { Student } from '../../entities/student.entity';
import { UserRole } from '../../entities/user.entity';

export class EnrollmentsController {
    private service: EnrollmentsService;

    constructor() {
        this.service = new EnrollmentsService();
    }

    enroll = async (req: Request, res: Response) => {
        try {
            const { courseId, studentId } = req.body;
            const user = (req as any).user;

            // If user is parent/student, enforce their own studentId
            let targetStudentId = studentId;
            if (user.role === UserRole.STUDENT_PARENT) {
                const student = await AppDataSource.getRepository(Student).findOne({
                    where: { userId: user.userId, clubId: user.clubId }
                });
                if (!student) {
                    return res.status(404).json({ success: false, message: 'Perfil de alumno no encontrado' });
                }
                targetStudentId = student.id;
            }

            if (!targetStudentId || !courseId) {
                return res.status(400).json({ success: false, message: 'studentId y courseId son requeridos' });
            }

            const enrollment = await this.service.enroll(targetStudentId, courseId, user.clubId);
            res.status(201).json({ success: true, data: enrollment });
        } catch (error) {
            if (error instanceof Error) {
                res.status(400).json({ success: false, message: error.message });
            } else {
                res.status(500).json({ success: false, message: 'Internal server error' });
            }
        }
    };

    complete = async (req: Request, res: Response) => {
        try {
            const id = String(req.params.id); // enrollmentId
            const clubId = (req as any).user.clubId;
            const result = await this.service.complete(id, clubId);
            res.status(200).json({ success: true, data: result });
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
