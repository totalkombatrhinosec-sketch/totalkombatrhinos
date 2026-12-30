
import { Request, Response } from 'express';
import { CoursesService } from './courses.service';
import { CreateCourseDto, UpdateCourseDto } from './courses.dto';

export class CoursesController {
    private service: CoursesService;

    constructor() {
        this.service = new CoursesService();
    }

    create = async (req: Request, res: Response) => {
        try {
            const data: CreateCourseDto = req.body;
            const clubId = (req as any).user.clubId;
            const course = await this.service.create(data, clubId);
            res.status(201).json({ success: true, data: course });
        } catch (error) {
            if (error instanceof Error) {
                res.status(400).json({ success: false, message: error.message });
            } else {
                res.status(500).json({ success: false, message: 'Internal server error' });
            }
        }
    };

    update = async (req: Request, res: Response) => {
        try {
            const id = String(req.params.id);
            const data: UpdateCourseDto = req.body;
            const clubId = (req as any).user.clubId;
            const course = await this.service.update(id, data, clubId);
            res.status(200).json({ success: true, data: course });
        } catch (error) {
            if (error instanceof Error) {
                res.status(400).json({ success: false, message: error.message });
            } else {
                res.status(500).json({ success: false, message: 'Internal server error' });
            }
        }
    };

    delete = async (req: Request, res: Response) => {
        try {
            const id = String(req.params.id);
            const clubId = (req as any).user.clubId;
            await this.service.delete(id, clubId);
            res.status(200).json({ success: true, message: 'Course deleted' });
        } catch (error) {
            if (error instanceof Error) {
                res.status(400).json({ success: false, message: error.message });
            } else {
                res.status(500).json({ success: false, message: 'Internal server error' });
            }
        }
    };

    getAvailable = async (req: Request, res: Response) => {
        try {
            // Need student ID. If user is student parent:
            const user = (req as any).user;
            // Assuming we determine student ID from user token somehow or lookup?
            // In Phase 4, Student linked to User.
            // We need to fetch Student entity by userId to get studentId.
            // Or better, store studentId in token if possible? 
            // For now, let's lookup student by userId.

            // Wait, middleware decodes token. Token payload has userId.
            // We need a helper to get studentId from userId.
            // But CoursesService.getAvailableForStudent expects studentId directly.

            // Let's assume for this endpoint, the USER (Student/Parent) is calling it.
            // We need to find THEIR student record.

            // Quick fix logic here or in service? Controller logic:
            const { AppDataSource } = require('../../config/database.config');
            const { Student } = require('../../entities/student.entity');

            // This is a bit dirty inside controller but necessary without a dedicated UserService helper for this context
            const studentRepo = AppDataSource.getRepository(Student);
            const student = await studentRepo.findOne({ where: { userId: user.userId, clubId: user.clubId } });

            if (!student) {
                return res.status(404).json({ success: false, message: 'Student profile not found' });
            }

            const courses = await this.service.getAvailableForStudent(student.id, user.clubId);
            // Never leak videoUrl in catalog list for students; videoUrl is only released in GET /courses/:id when enrolled
            const safeCourses = courses.map((c) => ({ ...c, videoUrl: null }));
            res.status(200).json({ success: true, data: safeCourses });

        } catch (error) {
            if (error instanceof Error) {
                res.status(500).json({ success: false, message: error.message });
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

            const result = await this.service.findAll(clubId, page, limit);
            res.status(200).json({ success: true, ...result });
        } catch (error) {
            if (error instanceof Error) {
                res.status(500).json({ success: false, message: error.message });
            } else {
                res.status(500).json({ success: false, message: 'Internal server error' });
            }
        }
    };

    getById = async (req: Request, res: Response) => {
        try {
            const id = String(req.params.id);
            const user = (req as any).user;
            const course = await this.service.findById(id, user.clubId);

            if (user.role === 'STUDENT_PARENT') {
                const { AppDataSource } = require('../../config/database.config');
                const { Student } = require('../../entities/student.entity');
                const { Enrollment } = require('../../entities/enrollment.entity');

                const student = await AppDataSource.getRepository(Student).findOne({
                    where: { userId: user.userId, clubId: user.clubId },
                });
                const enrollment = student
                    ? await AppDataSource.getRepository(Enrollment).findOne({
                          where: { studentId: student.id, courseId: course.id },
                      })
                    : null;

                if (!enrollment) {
                    return res.status(200).json({ success: true, data: { ...course, videoUrl: null } });
                }
            }

            res.status(200).json({ success: true, data: course });
        } catch (error) {
            if (error instanceof Error) {
                res.status(404).json({ success: false, message: error.message });
            } else {
                res.status(500).json({ success: false, message: 'Internal server error' });
            }
        }
    };
}
