
import { AppDataSource } from '../../config/database.config';
import { StudentEquipment, EquipmentStatus } from '../../entities/student-equipment.entity';
import { LessThan, IsNull, Not } from 'typeorm';

export class EquipmentService {
    private equipmentRepo = AppDataSource.getRepository(StudentEquipment);

    async checkRenewals(clubId: string) {
        const now = new Date();
        const renewals = await this.equipmentRepo.find({
            where: {
                clubId,
                // renewalDate is not null AND renewalDate <= now AND status is ACTIVE
                // Correct logic: typeorm handles null check implicitly if field is nullable? 
                // Best to be explicit.
                renewalDate: LessThan(now),
                status: EquipmentStatus.ACTIVE
            }
        });

        // Batch update status
        for (const item of renewals) {
            item.status = EquipmentStatus.NEEDS_RENEWAL;
            await this.equipmentRepo.save(item);
        }

        return renewals;
    }

    async getStudentEquipment(studentId: string, clubId: string) {
        return await this.equipmentRepo.find({
            where: { studentId, clubId },
            relations: ['product'],
            order: { createdAt: 'DESC' }
        });
    }
}
