import { Request, Response } from 'express';
import { ClassesService } from './classes.service';
import { CreateClassGroupDto } from './classes.dto';

export class ClassesController {
    private service = new ClassesService();

    getAll = async (req: Request, res: Response) => {
        try {
            const clubId = (req as any).user.clubId;
            const classes = await this.service.getAll(clubId);
            res.json({ success: true, data: classes });
        } catch (error) {
            console.error('Error fetching classes:', error);
            res.status(500).json({ success: false, message: 'Server error' });
        }
    };

    getById = async (req: Request, res: Response) => {
        try {
            const clubId = (req as any).user.clubId;
            const id = String(req.params.id) as string;
            const classGroup = await this.service.getById(clubId, id);
            if (!classGroup) {
                return res.status(404).json({ success: false, message: 'Class not found' });
            }
            res.json({ success: true, data: classGroup });
        } catch (error) {
            console.error('Error fetching class detail:', error);
            res.status(500).json({ success: false, message: 'Server error' });
        }
    };

    update = async (req: Request, res: Response) => {
        try {
            const clubId = (req as any).user.clubId;
            const id = String(req.params.id) as string;
            const updated = await this.service.update(clubId, id, req.body);
            if (!updated) {
                return res.status(404).json({ success: false, message: 'Class not found' });
            }
            res.json({ success: true, data: updated });
        } catch (error) {
            console.error('Error updating class:', error);
            res.status(500).json({ success: false, message: 'Server error' });
        }
    };

    create = async (req: Request, res: Response) => {
        try {
            const clubId = (req as any).user.clubId;
            const dto: CreateClassGroupDto = req.body;

            if (!dto.name || !dto.capacity) {
                return res.status(400).json({ success: false, message: 'Name and capacity are required' });
            }

            const newClass = await this.service.create(clubId, dto);
            res.status(201).json({ success: true, data: newClass });
        } catch (error) {
            console.error('Error creating class:', error);
            res.status(500).json({ success: false, message: 'Server error' });
        }
    };

    delete = async (req: Request, res: Response) => {
        try {
            const clubId = (req as any).user.clubId;
            const id = String(req.params.id);
            await this.service.delete(clubId, id);
            res.json({ success: true, message: 'Class deleted successfully' });
        } catch (error) {
            res.status(500).json({ success: false, message: 'Server error' });
        }
    };
}
