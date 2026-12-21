import { AppDataSource } from '../../config/database.config';
import { ScheduleTemplate } from '../../entities/schedule-template.entity';
import { CreateScheduleTemplateDto, UpdateScheduleTemplateDto } from './schedules.dto';

export class SchedulesService {
    private repo = AppDataSource.getRepository(ScheduleTemplate);

    async getAll(clubId: string) {
        return await this.repo.find({
            where: { clubId },
            order: { createdAt: 'ASC' }
        });
    }

    async create(clubId: string, payload: CreateScheduleTemplateDto) {
        const template = this.repo.create({ ...payload, clubId });
        return await this.repo.save(template);
    }

    async update(clubId: string, id: string, payload: UpdateScheduleTemplateDto) {
        const template = await this.repo.findOne({ where: { id, clubId } });
        if (!template) throw new Error('Schedule template not found');
        
        Object.assign(template, payload);
        return await this.repo.save(template);
    }

    async delete(clubId: string, id: string) {
        const template = await this.repo.findOne({ where: { id, clubId } });
        if (!template) throw new Error('Schedule template not found');
        
        await this.repo.remove(template);
    }
}
