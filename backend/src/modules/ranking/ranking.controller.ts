
import { Request, Response } from 'express';
import { RankingService } from './ranking.service';

export class RankingController {
    private service: RankingService;

    constructor() {
        this.service = new RankingService();
    }

    getClubRanking = async (req: Request, res: Response) => {
        try {
            const clubId = (req as any).user.clubId;
            const page = parseInt(req.query.page as string) || 1;
            const limit = parseInt(req.query.limit as string) || 10;
            const beltLevel = req.query.beltLevel as string;

            const result = await this.service.getClubRanking(clubId, page, limit, beltLevel);

            res.status(200).json({
                success: true,
                ...result
            });
        } catch (error) {
            console.error('Error fetching club ranking:', error);
            res.status(500).json({ success: false, message: 'Internal server error' });
        }
    };

    getGlobalRanking = async (req: Request, res: Response) => {
        try {
            const page = parseInt(req.query.page as string) || 1;
            const limit = parseInt(req.query.limit as string) || 10;

            const result = await this.service.getGlobalRanking(page, limit);

            res.status(200).json({
                success: true,
                ...result
            });
        } catch (error) {
            console.error('Error fetching global ranking:', error);
            res.status(500).json({ success: false, message: 'Internal server error' });
        }
    };

    getClubsRanking = async (req: Request, res: Response) => {
        try {
            const page = parseInt(req.query.page as string) || 1;
            const limit = parseInt(req.query.limit as string) || 10;

            const result = await this.service.getClubsRanking(page, limit);

            res.status(200).json({
                success: true,
                ...result
            });
        } catch (error) {
            console.error('Error fetching clubs ranking:', error);
            res.status(500).json({ success: false, message: 'Internal server error' });
        }
    };
}
