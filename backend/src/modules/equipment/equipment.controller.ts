
import { Request, Response } from 'express';
import { EquipmentService } from './equipment.service';
import { AppDataSource } from '../../config/database.config';
import { Student } from '../../entities/student.entity';
import { UserRole } from '../../entities/user.entity';

export class EquipmentController {
    private service: EquipmentService;

    constructor() {
        this.service = new EquipmentService();
    }

    checkRenewals = async (req: Request, res: Response) => {
        try {
            const clubId = (req as any).user.clubId;
            const updated = await this.service.checkRenewals(clubId);
            res.status(200).json({ success: true, data: updated });
        } catch (error) {
            if (error instanceof Error) {
                res.status(500).json({ success: false, message: error.message });
            } else {
                res.status(500).json({ success: false, message: 'Internal server error' });
            }
        }
    };

    getStudentEquipment = async (req: Request, res: Response) => {
        try {
            const id = req.params.id as string;
            const user = (req as any).user;
            const clubId = user.clubId;

            const student = await AppDataSource.getRepository(Student).findOne({
                where: { id, clubId }
            });
            if (!student) {
                return res.status(404).json({ success: false, message: 'Student not found in club' });
            }
            if (user.role === UserRole.STUDENT_PARENT && student.userId !== user.userId) {
                return res.status(403).json({ success: false, message: 'Forbidden' });
            }

            const equipment = await this.service.getStudentEquipment(id, clubId);
            res.status(200).json({ success: true, data: equipment });
        } catch (error) {
            if (error instanceof Error) {
                res.status(500).json({ success: false, message: error.message });
            } else {
                res.status(500).json({ success: false, message: 'Internal server error' });
            }
        }
    };
}
