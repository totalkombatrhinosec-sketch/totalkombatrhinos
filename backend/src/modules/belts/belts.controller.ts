
import { Request, Response } from 'express';
import { BeltsService } from './belts.service';
import { CreateBeltDto, UpdateBeltDto } from './belts.dto';

export class BeltsController {
    private service: BeltsService;

    constructor() {
        this.service = new BeltsService();
    }

    create = async (req: Request, res: Response) => {
        try {
            const data: CreateBeltDto = req.body;
            const clubId = (req as any).user.clubId;
            const belt = await this.service.create(data, clubId);
            res.status(201).json({ success: true, data: belt });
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
            const data: UpdateBeltDto = req.body;
            const clubId = (req as any).user.clubId;
            const belt = await this.service.update(id, data, clubId);
            res.status(200).json({ success: true, data: belt });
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
            res.status(200).json({ success: true, message: 'Belt deleted successfully' });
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
            const belts = await this.service.findAll(clubId);
            res.status(200).json({ success: true, data: belts });
        } catch (error) {
            if (error instanceof Error) {
                res.status(400).json({ success: false, message: error.message });
            } else {
                res.status(500).json({ success: false, message: 'Internal server error' });
            }
        }
    };
}
