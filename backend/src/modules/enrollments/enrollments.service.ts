
import { AppDataSource } from '../../config/database.config';
import { Enrollment, EnrollmentStatus } from '../../entities/enrollment.entity';
import { Course } from '../../entities/course.entity';
import { Student } from '../../entities/student.entity';
import { Certificate } from '../../entities/certificate.entity';
import { PointsService } from '../points/points.service';
import { PointTransactionType } from '../../entities/point-transaction.entity';
import { AppError } from '../../utils/app-error';
import crypto from 'crypto';

export class EnrollmentsService {
    private enrollmentRepo = AppDataSource.getRepository(Enrollment);
    private courseRepo = AppDataSource.getRepository(Course);
    private certificateRepo = AppDataSource.getRepository(Certificate);
    private pointsService = new PointsService();

    async enroll(studentId: string, courseId: string, clubId: string): Promise<Enrollment> {
        const student = await AppDataSource.getRepository(Student).findOne({ where: { id: studentId, clubId } });
        if (!student) throw new AppError('Student not found in club', 404);

        // Check for double enrollment
        const existing = await this.enrollmentRepo.findOne({ where: { studentId, courseId, clubId } });
        if (existing) throw new AppError('Student already enrolled in this course', 400);

        const course = await this.courseRepo.findOne({ where: { id: courseId, clubId } });
        if (!course) throw new AppError('Course not found', 404);

        if (!course.isActive) throw new AppError('Course is not active', 400);

        // Payment logic ignored for now as per instructions "3️⃣ Luego crear Enrollment" implies payment done beforehand/separately

        const enrollment = this.enrollmentRepo.create({
            studentId,
            courseId,
            clubId,
            status: EnrollmentStatus.ENROLLED
        });

        return await this.enrollmentRepo.save(enrollment);
    }

    async complete(enrollmentId: string, clubId: string): Promise<{ enrollment: Enrollment, certificateUrl: string }> {
        return await AppDataSource.transaction(async (manager) => {
            const enrollment = await manager.findOne(Enrollment, {
                where: { id: enrollmentId, clubId },
                relations: ['course'] // Needed for certificate details
            });

            if (!enrollment) throw new AppError('Enrollment not found', 404);
            if (enrollment.status === EnrollmentStatus.COMPLETED) throw new AppError('Course already completed', 400);

            enrollment.status = EnrollmentStatus.COMPLETED;
            enrollment.completedAt = new Date();

            // 1. Add Points (Configurable, e.g. 20)
            const points = 20;
            enrollment.pointsEarned = points;
            await manager.save(enrollment);

            await this.pointsService.addPoints(
                enrollment.studentId,
                clubId,
                PointTransactionType.COURSE,
                points,
                manager
            );

            // 2. Generate Certificate
            const certificateCode = crypto.randomUUID().split('-')[0].toUpperCase(); // Short code
            // Domain for QR should come from env but using placeholder for now
            const verificationUrl = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/certificates/verify/${certificateCode}`;

            // Simple QR code API or just URL? Requirement says "Generar QR apuntando a...".
            // We store the URL that the QR *encodes*. Frontend can render it.
            // Or use a service to generate generated image URL? 
            // "qrCodeUrl" in entity might mean the IMAGE url or the DATA url?
            // Usually we store the data payload. Let's store the verification URL as "qrCodeUrl" (semantics slightly off but functional)
            // Or store an actual image link if we generated one.
            // Let's assume we store the verification Link for now.

            const certificate = manager.create(Certificate, {
                studentId: enrollment.studentId,
                courseId: enrollment.courseId,
                clubId,
                certificateCode,
                qrCodeUrl: verificationUrl // The URL the QR will scan to
            });

            await manager.save(certificate);

            return { enrollment, certificateUrl: verificationUrl };
        });
    }

    async findAll(clubId: string, page: number = 1, limit: number = 10, studentId?: string) {
        const query = this.enrollmentRepo.createQueryBuilder('enrollment')
            .leftJoinAndSelect('enrollment.course', 'course')
            .leftJoinAndSelect('enrollment.student', 'student')
            .leftJoinAndSelect('student.user', 'user')
            .where('enrollment.clubId = :clubId', { clubId });

        if (studentId) {
            query.andWhere('enrollment.studentId = :studentId', { studentId });
        }

        const [data, total] = await query
            .orderBy('enrollment.enrolledAt', 'DESC')
            .skip((page - 1) * limit)
            .take(limit)
            .getManyAndCount();

        return {
            data,
            pagination: {
                currentPage: page,
                totalPages: Math.ceil(total / limit),
                totalItems: total,
            },
        };
    }
}
