import { Request, Response, NextFunction } from 'express';
import { SchedulesService } from './schedules.service';

const schedulesService = new SchedulesService();

export class SchedulesController {
    static async getAll(req: Request, res: Response, next: NextFunction) {
        try {
            const clubId = req.user?.clubId;
            const schedules = await schedulesService.getAll(clubId!);
            res.json({ success: true, data: schedules });
        } catch (error) {
            next(error);
        }
    }

    static async create(req: Request, res: Response, next: NextFunction) {
        try {
            const clubId = req.user?.clubId;
            const schedule = await schedulesService.create(clubId!, req.body);
            res.status(201).json({ success: true, data: schedule, message: 'Horario creado exitosamente' });
        } catch (error) {
            next(error);
        }
    }

    static async update(req: Request, res: Response, next: NextFunction) {
        try {
            const clubId = req.user?.clubId;
            const id = String(req.params.id);
            const schedule = await schedulesService.update(clubId!, id, req.body);
            res.json({ success: true, data: schedule, message: 'Horario actualizado exitosamente' });
        } catch (error) {
            next(error);
        }
    }

    static async delete(req: Request, res: Response, next: NextFunction) {
        try {
            const clubId = req.user?.clubId;
            const id = String(req.params.id);
            await schedulesService.delete(clubId!, id);
            res.json({ success: true, message: 'Horario eliminado exitosamente' });
        } catch (error) {
            next(error);
        }
    }
}
