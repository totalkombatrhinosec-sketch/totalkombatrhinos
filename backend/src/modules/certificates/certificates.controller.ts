
import { Request, Response } from 'express';
import { CertificatesService } from './certificates.service';
import { AppDataSource } from '../../config/database.config';
import { Student } from '../../entities/student.entity';

export class CertificatesController {
    private service: CertificatesService;

    constructor() {
        this.service = new CertificatesService();
    }

    getAll = async (req: Request, res: Response) => {
        try {
            const clubId = (req as any).user.clubId;
            const certs = await this.service.getAllByClub(clubId);
            res.status(200).json({ success: true, data: certs });
        } catch (error) {
            res.status(500).json({ success: false, message: 'Internal server error' });
        }
    };

    getMy = async (req: Request, res: Response) => {
        try {
            const user = (req as any).user;
            const student = await AppDataSource.getRepository(Student).findOne({
                where: { userId: user.userId, clubId: user.clubId }
            });
            if (!student) {
                return res.status(200).json({ success: true, data: [] });
            }
            const certs = await this.service.getByStudent(student.id, user.clubId);
            return res.status(200).json({ success: true, data: certs });
        } catch (error) {
            return res.status(500).json({ success: false, message: 'Internal server error' });
        }
    };

    verify = async (req: Request, res: Response) => {
        try {
            const code = String(req.params.code);
            const result = await this.service.verify(code);
            res.status(200).json({ success: true, data: result });
        } catch (error) {
            if (error instanceof Error) {
                res.status(404).json({ success: false, valid: false, message: error.message });
            } else {
                res.status(500).json({ success: false, message: 'Internal server error' });
            }
        }
    };
}
