
import { Request, Response } from 'express';
import { AttendanceService } from './attendance.service';
import { CreateAttendanceDto, BatchAttendanceDto } from './attendance.dto';

export class AttendanceController {
    private service: AttendanceService;

    constructor() {
        this.service = new AttendanceService();
    }

    register = async (req: Request, res: Response) => {
        try {
            const data: CreateAttendanceDto = req.body;
            const clubId = (req as any).user.clubId;
            const attendance = await this.service.register(data, clubId);
            res.status(201).json({ success: true, data: attendance });
        } catch (error) {
            if (error instanceof Error) {
                res.status(400).json({ success: false, message: error.message });
            } else {
                res.status(500).json({ success: false, message: 'Internal server error' });
            }
        }
    };

    registerBatch = async (req: Request, res: Response) => {
        try {
            const data: BatchAttendanceDto = req.body;
            const clubId = (req as any).user.clubId;
            const results = await this.service.registerBatch(data, clubId);
            res.status(201).json({ success: true, data: results });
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
            const date = req.query.date as string;
            const startDate = req.query.startDate as string;
            const endDate = req.query.endDate as string;
            const status = req.query.status as string;
            const search = req.query.search as string;
            const studentId = req.query.studentId as string;
            const classGroupId = req.query.classGroupId as string;

            const isStudent = (req as any).user.role === 'STUDENT_PARENT';
            let result;

            if (isStudent) {
                const userId = (req as any).user.userId;
                result = await this.service.findAllForUser(userId, clubId, page, limit, date);
            } else {
                result = await this.service.findAll(clubId, page, limit, date, studentId, { startDate, endDate, status, search, classGroupId });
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

    getStats = async (req: Request, res: Response) => {
        try {
            const clubId = (req as any).user.clubId;
            const date = req.query.date as string | undefined;
            const days = parseInt(req.query.days as string) || 7;
            const reportType = (req.query.reportType as string) || 'general';
            const stats = await this.service.getStats(clubId, date, days, reportType);
            res.status(200).json({ success: true, data: stats });
        } catch (error) {
            res.status(500).json({ success: false, message: 'Internal server error' });
        }
    };

    update = async (req: Request, res: Response) => {
        try {
            const clubId = (req as any).user.clubId;
            const id = req.params.id as string;
            const { status } = req.body;
            const updated = await this.service.updateStatus(id, clubId, status);
            res.status(200).json({ success: true, data: updated });
        } catch (error: any) {
            res.status(error?.statusCode || 400).json({ success: false, message: error?.message || 'Error updating attendance' });
        }
    };

    autoClose = async (req: Request, res: Response) => {
        try {
            const clubId = (req as any).user.clubId;
            const { date, currentTime, toleranceMinutes } = req.body || {};
            if (!date || !currentTime) {
                return res.status(400).json({ success: false, message: 'date and currentTime are required' });
            }
            const result = await this.service.autoCloseFinishedClasses(
                clubId,
                String(date),
                String(currentTime),
                typeof toleranceMinutes === 'number' ? toleranceMinutes : 0
            );
            res.status(200).json({ success: true, data: result });
        } catch (error: any) {
            res.status(500).json({ success: false, message: error?.message || 'Error closing finished classes' });
        }
    };

    remove = async (req: Request, res: Response) => {
        try {
            const clubId = (req as any).user.clubId;
            const id = req.params.id as string;
            await this.service.remove(id, clubId);
            res.status(200).json({ success: true, message: 'Attendance deleted' });
        } catch (error: any) {
            res.status(error?.statusCode || 400).json({ success: false, message: error?.message || 'Error deleting attendance' });
        }
    };
}
