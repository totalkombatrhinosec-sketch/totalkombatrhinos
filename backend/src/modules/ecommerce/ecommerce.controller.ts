import { Request, Response } from 'express';
import { EcommerceService } from './ecommerce.service';
import { UpdateStoreSettingsDto } from './ecommerce.dto';
import { UserRole } from '../../entities/user.entity';

export class EcommerceController {
    private service: EcommerceService;

    constructor() {
        this.service = new EcommerceService();
    }

    getSettings = async (req: Request, res: Response) => {
        try {
            const user = (req as any).user;
            const includeSecrets = user.role === UserRole.CLUB_OWNER;
            const settings = await this.service.getSettings(user.clubId, includeSecrets);
            res.status(200).json({ success: true, data: settings });
        } catch (error) {
            if (error instanceof Error) {
                res.status(400).json({ success: false, message: error.message });
            } else {
                res.status(500).json({ success: false, message: 'Internal server error' });
            }
        }
    };

    updateSettings = async (req: Request, res: Response) => {
        try {
            const user = (req as any).user;
            const dto: UpdateStoreSettingsDto = req.body;
            const settings = await this.service.updateSettings(user.clubId, dto);
            res.status(200).json({ success: true, data: settings });
        } catch (error) {
            if (error instanceof Error) {
                res.status(400).json({ success: false, message: error.message });
            } else {
                res.status(500).json({ success: false, message: 'Internal server error' });
            }
        }
    };

    preparePayphone = async (req: Request, res: Response) => {
        try {
            const user = (req as any).user;
            const { orderId } = req.body;
            const data = await this.service.preparePayphonePayment(user.clubId, orderId);
            res.status(200).json({ success: true, data });
        } catch (error: any) {
            res.status(error?.statusCode || 400).json({ success: false, message: error?.message || 'Error preparando pago' });
        }
    };

    confirmPayphone = async (req: Request, res: Response) => {
        try {
            const user = (req as any).user;
            const { orderId, transactionId } = req.body;
            const order = await this.service.confirmPayphonePayment(user.clubId, orderId, transactionId);
            res.status(200).json({ success: true, data: order });
        } catch (error: any) {
            res.status(error?.statusCode || 400).json({ success: false, message: error?.message || 'Error confirmando pago' });
        }
    };
}
