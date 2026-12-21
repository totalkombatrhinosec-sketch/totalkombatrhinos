
// Certificate verification is public
import { AppDataSource } from '../../config/database.config';
import { Certificate } from '../../entities/certificate.entity';
import { AppError } from '../../utils/app-error';

export class CertificatesService {
    private certRepo = AppDataSource.getRepository(Certificate);

    async getAllByClub(clubId: string) {
        return await this.certRepo.find({
            where: { clubId },
            relations: ['student', 'student.user', 'course'],
            order: { issuedAt: 'DESC' }
        });
    }

    async getByStudent(studentId: string, clubId: string) {
        return await this.certRepo.find({
            where: { studentId, clubId },
            relations: ['course', 'club'],
            order: { issuedAt: 'DESC' }
        });
    }

    async verify(code: string) {
        const cert = await this.certRepo.findOne({
            where: { certificateCode: code },
            relations: ['student', 'student.user', 'course', 'club']
        });

        if (!cert) {
            // Check if exists?
            throw new AppError('Certificate not valid', 404);
        }

        return {
            valid: true,
            studentName: `${cert.student.user.firstName} ${cert.student.user.lastName}`,
            courseTitle: cert.course.title,
            clubName: cert.club.name,
            issuedAt: cert.issuedAt,
            code: cert.certificateCode
        };
    }
}
