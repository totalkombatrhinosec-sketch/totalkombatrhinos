
import { AppDataSource } from '../../config/database.config';
import { Belt } from '../../entities/belt.entity';
import { Student } from '../../entities/student.entity';
import { CreateBeltDto, UpdateBeltDto } from './belts.dto';
import { AppError } from '../../utils/app-error';

const formatBeltName = (name: string): string =>
    name
        .trim()
        .toLowerCase()
        .replace(/(^|[\s/-])(\p{L})/gu, (_, sep: string, ch: string) => sep + ch.toUpperCase());

export class BeltsService {
    private beltRepo = AppDataSource.getRepository(Belt);
    private studentRepo = AppDataSource.getRepository(Student);

    async create(data: CreateBeltDto, clubId: string): Promise<Belt> {
        const belt = this.beltRepo.create({
            ...data,
            name: data.name ? formatBeltName(data.name) : data.name,
            clubId
        });
        return await this.beltRepo.save(belt);
    }

    async update(id: string, data: UpdateBeltDto, clubId: string): Promise<Belt> {
        const belt = await this.beltRepo.findOne({ where: { id, clubId } });
        if (!belt) throw new AppError('Belt not found', 404);

        const normalizedData = data.name
            ? { ...data, name: formatBeltName(data.name) }
            : data;
        this.beltRepo.merge(belt, normalizedData);
        return await this.beltRepo.save(belt);
    }

    async delete(id: string, clubId: string): Promise<void> {
        const belt = await this.beltRepo.findOne({ where: { id, clubId } });
        if (!belt) throw new AppError('Belt not found', 404);

        // Check if used by students. 
        // Belt in Student is a string name currently (beltLevel). 
        // Ideally it should be a relation to Belt entity, but entity definition says:
        // @Column() beltLevel: string; // Relacionado con Belt, pero guardamos el valor aquí para simplificar queries

        // So we check if any student has beltLevel === belt.name
        const studentsUsingBelt = await this.studentRepo.count({
            where: { beltLevel: belt.name, clubId }
        });

        if (studentsUsingBelt > 0) {
            throw new AppError('Cannot delete belt because it is assigned to students', 400);
        }

        await this.beltRepo.remove(belt);
    }

    async findAll(clubId: string): Promise<Belt[]> {
        return await this.beltRepo.find({
            where: { clubId },
            order: { order: 'ASC' }
        });
    }
}
