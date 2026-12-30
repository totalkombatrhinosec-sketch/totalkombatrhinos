
import { Request, Response } from 'express';
import { ClubsService } from './clubs.service';
import { CreateClubDto, UpdateClubDto } from './clubs.dto';
import { UserRole } from '../../entities/user.entity';

export class ClubsController {
    private service: ClubsService;

    constructor() {
        this.service = new ClubsService();
    }

    create = async (req: Request, res: Response) => {
        try {
            const data: CreateClubDto = req.body;
            const club = await this.service.create(data);
            res.status(201).json({ success: true, data: club });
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
            const data: UpdateClubDto = req.body;

            // Security check: Only the Club Owner can update
            const user = (req as any).user;
            if (user.clubId !== id) {
                return res.status(403).json({ message: 'No tienes permiso para editar este club' });
            }

            const club = await this.service.update(id, data);
            res.status(200).json({ success: true, data: club });
        } catch (error) {
            if (error instanceof Error) {
                res.status(400).json({ success: false, message: error.message });
            } else {
                res.status(500).json({ success: false, message: 'Internal server error' });
            }
        }
    };

    getPublicBranding = async (_req: Request, res: Response) => {
        try {
            const branding = await this.service.getPublicBranding();
            res.status(200).json({ success: true, data: branding });
        } catch (error) {
            console.error('Error fetching public club branding:', error);
            res.status(500).json({ success: false, message: 'Internal server error' });
        }
    };

    getMyClub = async (req: Request, res: Response) => {
        try {
            const user = (req as any).user;
            if (!user.clubId) {
                return res.status(404).json({ success: false, message: 'User does not belong to a club' });
            }
            const club = await this.service.findById(user.clubId);
            res.status(200).json({ success: true, data: club });
        } catch (error) {
            if (error instanceof Error) {
                res.status(404).json({ success: false, message: error.message });
            } else {
                res.status(500).json({ success: false, message: 'Internal server error' });
            }
        }
    };

    getAll = async (req: Request, res: Response) => {
        try {
            const user = (req as any).user;
            if (!user.clubId) {
                return res.status(200).json({ success: true, data: [] });
            }
            const club = await this.service.findById(user.clubId);
            res.status(200).json({ success: true, data: [club] });
        } catch (error) {
            if (error instanceof Error) {
                res.status(500).json({ success: false, message: error.message });
            } else {
                res.status(500).json({ success: false, message: 'Internal server error' });
            }
        }
    };
}
