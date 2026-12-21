
import { AppDataSource } from '../../config/database.config';
import { Course } from '../../entities/course.entity';
import { Student } from '../../entities/student.entity';
import { Belt } from '../../entities/belt.entity';
import { CreateCourseDto, UpdateCourseDto } from './courses.dto';
import { AppError } from '../../utils/app-error';

export class CoursesService {
    private courseRepo = AppDataSource.getRepository(Course);
    private studentRepo = AppDataSource.getRepository(Student);
    private beltRepo = AppDataSource.getRepository(Belt);

    async create(data: CreateCourseDto, clubId: string): Promise<Course> {
        const course = this.courseRepo.create({
            ...data,
            clubId
        });
        return await this.courseRepo.save(course);
    }

    async update(id: string, data: UpdateCourseDto, clubId: string): Promise<Course> {
        const course = await this.courseRepo.findOne({ where: { id, clubId } });
        if (!course) throw new AppError('Course not found', 404);

        this.courseRepo.merge(course, data);
        return await this.courseRepo.save(course);
    }

    async delete(id: string, clubId: string): Promise<void> {
        const course = await this.courseRepo.findOne({ where: { id, clubId } });
        if (!course) throw new AppError('Course not found', 404);

        await this.courseRepo.softRemove(course);
    }

    async getAvailableForStudent(studentId: string, clubId: string): Promise<Course[]> {
        const student = await this.studentRepo.findOne({ where: { id: studentId, clubId } });
        if (!student) throw new AppError('Student not found', 404);

        // Logic: Return courses where beltRequired IS NULL OR beltRequired <= student.beltLevel
        // The "order" of belts is stored in Belt entity. 
        // Need to join Belt table to compare orders?

        // 1. Get student belt order
        const studentBelt = await this.beltRepo.findOne({ where: { name: student.beltLevel, clubId } });
        if (!studentBelt) {
            // Fallback: if belt not found (maybe system belts?), assuming lowest or checking names?
            // Or maybe beltLevel stored in Student IS the name.
            // If we can't find belt order, we can't compare strictly. 
            // Requirement: "beltRequired <= belt actual" (Assuming lower order number = lower rank? Or higher? Usually 1 is white, 10 is black. So beltRequired <= current means if course needs 5, and I am 6, I CAN see it? Wait.
            // Usually: Course requires Green (3). I am Blue (4). I can take it? Yes.
            // Course requires Red (7). I am Blue (4). I cannot.
            // So: Course.beltOrder <= Student.beltOrder

            // If Belt entity missing for student belt name, can't determine.
            // Assuming belts created properly.
            return [];
        }

        const [courses, clubBelts] = await Promise.all([
            this.courseRepo.find({ where: { clubId, isActive: true } }),
            this.beltRepo.find({ where: { clubId }, select: ['name', 'order'] }),
        ]);

        const beltOrderMap = new Map(clubBelts.map((b) => [b.name, b.order]));
        const available: Course[] = [];

        for (const course of courses) {
            if (!course.beltRequired) {
                available.push(course);
                continue;
            }

            const courseBeltOrder = beltOrderMap.get(course.beltRequired);
            if (courseBeltOrder !== undefined && courseBeltOrder <= studentBelt.order) {
                available.push(course);
            }
        }

        return available;
    }

    // For admin listing
    async findAll(clubId: string, page: number = 1, limit: number = 10) {
        const [data, total] = await this.courseRepo.findAndCount({
            where: { clubId },
            order: { createdAt: 'DESC' },
            skip: (page - 1) * limit,
            take: limit
        });

        return {
            data,
            pagination: {
                currentPage: page,
                totalPages: Math.ceil(total / limit),
                totalItems: total,
            },
        };
    }

    async findById(id: string, clubId: string): Promise<Course> {
        const course = await this.courseRepo.findOne({ where: { id, clubId } });
        if (!course) throw new AppError('Course not found', 404);
        return course;
    }
}
