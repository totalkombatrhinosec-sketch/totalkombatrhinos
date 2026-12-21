
import { Request, Response, NextFunction } from 'express';
import { UploadService } from './upload.service';

export class UploadController {
    private service: UploadService;

    constructor() {
        this.service = new UploadService();
    }

    upload = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const file = req.file;
            if (!file) {
                res.status(400).json({ success: false, message: 'No file uploaded' });
                return;
            }

            const clubId = (req as any).user?.clubId || 'global';

            const url = await this.service.uploadFile(file, clubId);

            res.status(200).json({
                success: true,
                data: {
                    url,
                    filename: file.originalname,
                    size: file.size
                }
            });
        } catch (error) {
            // Logic to handle Multer errors specifically?
            next(error);
        }
    };
}
