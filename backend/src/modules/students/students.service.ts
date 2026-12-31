
import { AppDataSource } from '../../config/database.config';
import { Student, StudentStatus } from '../../entities/student.entity';
import { User, UserRole } from '../../entities/user.entity';
import { RefreshToken } from '../../entities/refresh-token.entity';
import { Attendance } from '../../entities/attendance.entity';
import { BeltPromotion } from '../../entities/belt-promotion.entity';
import { Certificate } from '../../entities/certificate.entity';
import { Enrollment } from '../../entities/enrollment.entity';
import { EventParticipation } from '../../entities/event-participation.entity';
import { Exam } from '../../entities/exam.entity';
import { Order } from '../../entities/order.entity';
import { Payment } from '../../entities/payment.entity';
import { PointTransaction } from '../../entities/point-transaction.entity';
import { StudentClassGroup } from '../../entities/student-class-group.entity';
import { StudentDocument } from '../../entities/student-document.entity';
import { StudentEquipment } from '../../entities/student-equipment.entity';
import { StudentMembership } from '../../entities/student-membership.entity';
import { StudentNote } from '../../entities/student-note.entity';
import { CreateStudentDto, UpdateStudentDto, ChangeBeltDto, ChangeStatusDto } from './students.dto';
import { AppError } from '../../utils/app-error';
import { sqlLikeInsensitive } from '../../utils/sqlDialect';
import bcrypt from 'bcryptjs';
import { Brackets, EntityManager } from 'typeorm';

export interface StudentDependencyItem {
    key: string;
    label: string;
    count: number;
}

const STUDENT_DEPENDENCY_CHECKS: { key: string; label: string; entity: any }[] = [
    { key: 'attendance', label: 'Asistencias', entity: Attendance },
    { key: 'payments', label: 'Pagos', entity: Payment },
    { key: 'memberships', label: 'Membresías', entity: StudentMembership },
    { key: 'classes', label: 'Clases / Grupos', entity: StudentClassGroup },
    { key: 'events', label: 'Eventos', entity: EventParticipation },
    { key: 'exams', label: 'Exámenes', entity: Exam },
    { key: 'beltPromotions', label: 'Ascensos de cinturón', entity: BeltPromotion },
    { key: 'certificates', label: 'Certificados', entity: Certificate },
    { key: 'enrollments', label: 'Cursos / Academia', entity: Enrollment },
    { key: 'orders', label: 'Pedidos de tienda', entity: Order },
    { key: 'pointTransactions', label: 'Movimientos de puntos', entity: PointTransaction },
    { key: 'documents', label: 'Documentos', entity: StudentDocument },
    { key: 'equipment', label: 'Implementación / Equipos', entity: StudentEquipment },
    { key: 'notes', label: 'Notas / Observaciones', entity: StudentNote },
];

const formatPersonName = (value: string): string =>
    value
        .trim()
        .replace(/\s+/g, ' ')
        .toLowerCase()
        .replace(/(^|\s)\S/g, (char) => char.toUpperCase());

const formatBeltName = (value: string): string =>
    value
        .trim()
        .toLowerCase()
        .replace(/(^|[\s/-])(\p{L})/gu, (_, sep: string, ch: string) => sep + ch.toUpperCase());

const normalizeLocalPhone = (raw?: string | null): string | null => {
    if (!raw) return null;
    let digits = raw.replace(/\D/g, '');
    if (!digits) return null;
    if (digits.startsWith('593') && digits.length >= 11) {
        digits = '0' + digits.slice(3);
    }
    return digits.slice(0, 10);
};

const normalizeCedula = (raw?: string | null): string | null => {
    if (!raw) return null;
    const digits = raw.replace(/\D/g, '').trim();
    return digits || null;
};

export class StudentsService {
    private studentRepo = AppDataSource.getRepository(Student);
    private userRepo = AppDataSource.getRepository(User);

    async create(data: CreateStudentDto, clubId: string): Promise<Student> {
        return await AppDataSource.transaction(async (manager) => {
            const cleanCedula = normalizeCedula(data.cedula);
            if (cleanCedula) {
                const duplicateCedula = await manager.findOne(Student, {
                    where: { cedula: cleanCedula, clubId },
                });
                if (duplicateCedula) {
                    throw new AppError('Ya existe un alumno registrado con ese número de cédula.', 409);
                }
            }

            // 1. Generate customId first so we can safely create a unique placeholder email if omitted
            const studentCount = await manager.count(Student, { where: { clubId } });
            const customId = `ALU-${String(studentCount + 1).padStart(6, '0')}`;
            const rawEmail = (data.email || '').trim().toLowerCase();
            const resolvedEmail = rawEmail || `${customId.toLowerCase()}-${Date.now()}@sin-correo.local`;

            // 2. Check if real email already exists
            if (rawEmail) {
                const existingUser = await manager.findOne(User, { where: { email: rawEmail } });
                if (existingUser) {
                    throw new AppError('Ya existe un usuario registrado con ese correo electrónico.', 400);
                }
            }

            // 3. Create User
            const salt = await bcrypt.genSalt(10);
            const hashedPassword = await bcrypt.hash(data.password || 'Taekwondo123!', salt);

            const newUser = manager.create(User, {
                email: resolvedEmail,
                password: hashedPassword,
                firstName: formatPersonName(data.firstName),
                lastName: formatPersonName(data.lastName),
                role: UserRole.STUDENT_PARENT,
                clubId: clubId,
                isVerified: true
            });
            const savedUser = await manager.save(newUser);

            // 4. Create Student
            const newStudent = manager.create(Student, {
                userId: savedUser.id,
                clubId: clubId,
                beltLevel: formatBeltName(data.beltLevel || 'Blanco'),
                birthDate: data.birthDate ? new Date(data.birthDate) : null,
                joinDate: data.joinDate ? new Date(data.joinDate) : new Date(),
                status: StudentStatus.ACTIVE,
                points: 0,
                customId: customId,
                cedula: cleanCedula,
                gender: data.gender,
                phone: normalizeLocalPhone(data.phone) ?? undefined,
                address: data.address
            });
            const savedStudent = await manager.save(newStudent);

            // Return complete object
            savedStudent.user = savedUser;
            return savedStudent;
        });
    }

    async update(id: string, data: UpdateStudentDto, clubId: string): Promise<Student> {
        const student = await this.studentRepo.findOne({
            where: { id, clubId },
            relations: ['user']
        });
        if (!student) throw new AppError('Student not found', 404);

        if (data.cedula !== undefined) {
            const cleanCedula = normalizeCedula(data.cedula);
            if (cleanCedula && cleanCedula !== student.cedula) {
                const duplicateCedula = await this.studentRepo.findOne({
                    where: { cedula: cleanCedula, clubId },
                });
                if (duplicateCedula && duplicateCedula.id !== student.id) {
                    throw new AppError('Ya existe otro alumno registrado con ese número de cédula.', 409);
                }
            }
            student.cedula = cleanCedula;
        }

        // Update User info if present
        if (data.firstName !== undefined || data.lastName !== undefined || data.email !== undefined) {
            if (data.firstName !== undefined) student.user.firstName = formatPersonName(data.firstName);
            if (data.lastName !== undefined) student.user.lastName = formatPersonName(data.lastName);
            if (data.email !== undefined) {
                const cleanEmail = data.email.trim().toLowerCase();
                if (cleanEmail && cleanEmail !== student.user.email) {
                    const existingUser = await this.userRepo.findOne({ where: { email: cleanEmail } });
                    if (existingUser) throw new AppError('El correo electrónico ya está en uso por otro usuario.', 400);
                    student.user.email = cleanEmail;
                }
            }
            await this.userRepo.save(student.user);
        }

        // Update Student info
        if (data.birthDate !== undefined) {
            student.birthDate = data.birthDate ? new Date(data.birthDate) : null;
        }
        if (data.phone !== undefined) student.phone = normalizeLocalPhone(data.phone) ?? '';
        if (data.address !== undefined) student.address = data.address;
        if (data.gender !== undefined) student.gender = data.gender;
        if (data.beltLevel !== undefined) student.beltLevel = formatBeltName(data.beltLevel);

        return await this.studentRepo.save(student);
    }

    async findAll(clubId: string, page: number = 1, limit: number = 10, search?: string, belt?: string, status?: StudentStatus) {
        const query = this.studentRepo.createQueryBuilder('student')
            .leftJoinAndSelect('student.user', 'user')
            .where('student.clubId = :clubId', { clubId });

        if (search) {
            query.andWhere(new Brackets(qb => {
                qb.where(sqlLikeInsensitive('user.firstName', 'search'), { search: `%${search}%` })
                    .orWhere(sqlLikeInsensitive('user.lastName', 'search'), { search: `%${search}%` })
                    .orWhere(sqlLikeInsensitive('user.email', 'search'), { search: `%${search}%` })
                    .orWhere(sqlLikeInsensitive('student.cedula', 'search'), { search: `%${search}%` });
            }));
        }

        if (belt) {
            query.andWhere('student.beltLevel = :belt', { belt });
        }

        if (status) {
            query.andWhere('student.status = :status', { status });
        }

        const [data, total] = await query
            .orderBy('student.createdAt', 'DESC')
            .skip((page - 1) * limit)
            .take(limit)
            .getManyAndCount();

        return {
            data: data.map(s => ({
                id: s.id,
                firstName: s.user?.firstName,
                lastName: s.user?.lastName,
                email: s.user?.email,
                beltLevel: s.beltLevel,
                status: s.status,
                points: s.points,
                joinDate: s.joinDate,
                birthDate: s.birthDate,
                customId: s.customId,
                cedula: s.cedula,
                gender: s.gender,
                phone: s.phone,
                address: s.address,
                profileImage: s.user?.profileImage
            })),
            pagination: {
                currentPage: page,
                totalPages: Math.ceil(total / limit),
                total: total,
            },
        };
    }

    async findById(id: string, clubId: string): Promise<Student> {
        const student = await this.studentRepo.findOne({
            where: { id, clubId },
            relations: ['user']
        });
        if (!student) throw new AppError('Student not found', 404);
        return student;
    }

    async findByCustomId(customId: string, clubId: string): Promise<Student> {
        const clean = (customId || '').trim();
        if (!clean) throw new AppError('Student not found', 404);

        const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(clean);

        let student: Student | null = null;
        if (isUuid) {
            student = await this.studentRepo.findOne({
                where: [
                    { id: clean, clubId },
                    { customId: clean, clubId },
                ],
                relations: ['user'],
            });
        } else {
            student = await this.studentRepo.createQueryBuilder('student')
                .leftJoinAndSelect('student.user', 'user')
                .where('student.clubId = :clubId', { clubId })
                .andWhere('LOWER(CAST(student.customId AS VARCHAR)) = LOWER(:clean)', { clean })
                .getOne();
        }

        if (!student) throw new AppError('Student not found', 404);
        return student;
    }

    async changeBelt(id: string, data: ChangeBeltDto, clubId: string): Promise<Student> {
        const student = await this.studentRepo.findOne({ where: { id, clubId } });
        if (!student) throw new AppError('Student not found', 404);

        // TODO: Validate belt sequence if strict rules are needed
        // For now, just update
        student.beltLevel = data.newBelt;
        return await this.studentRepo.save(student);
    }

    async changeStatus(id: string, data: ChangeStatusDto, clubId: string): Promise<Student> {
        const student = await this.studentRepo.findOne({ where: { id, clubId } });
        if (!student) throw new AppError('Student not found', 404);

        student.status = data.status;
        return await this.studentRepo.save(student);
    }

    async updateCredentials(
        id: string,
        clubId: string,
        data: { email?: string; password?: string; portalAccess?: boolean }
    ) {
        return await AppDataSource.transaction(async (manager) => {
            const student = await manager.findOne(Student, {
                where: { id, clubId },
                relations: ['user'],
            });
            if (!student || !student.user) {
                throw new AppError('Alumno no encontrado en este club', 404);
            }

            const user = student.user;
            let shouldRevokeSessions = false;

            if (data.email !== undefined) {
                const normalizedEmail = String(data.email).toLowerCase().trim();
                if (!normalizedEmail || !normalizedEmail.includes('@')) {
                    throw new AppError('Ingresa un correo electrónico válido', 400);
                }
                if (normalizedEmail !== user.email) {
                    const existing = await manager.findOne(User, { where: { email: normalizedEmail } });
                    if (existing && existing.id !== user.id) {
                        throw new AppError('Este correo ya está en uso por otra cuenta', 409);
                    }
                    user.email = normalizedEmail;
                }
            }

            if (data.password !== undefined && data.password.trim().length > 0) {
                const rawPassword = data.password.trim();
                if (rawPassword.length < 6) {
                    throw new AppError('La contraseña debe tener al menos 6 caracteres', 400);
                }
                const salt = await bcrypt.genSalt(10);
                user.password = await bcrypt.hash(rawPassword, salt);
                user.failedAttempts = 0;
                shouldRevokeSessions = true;
            }

            if (data.portalAccess !== undefined) {
                if (data.portalAccess) {
                    user.isVerified = true;
                    user.failedAttempts = 0;
                    user.lockUntil = null;
                } else {
                    user.isVerified = false;
                    user.lockUntil = new Date('2099-12-31T23:59:59Z');
                    shouldRevokeSessions = true;
                }
            }

            await manager.save(User, user);

            if (shouldRevokeSessions) {
                await manager.delete(RefreshToken, { userId: user.id });
            }

            return {
                studentId: student.id,
                customId: student.customId,
                email: user.email,
                portalAccess: !user.lockUntil || user.lockUntil <= new Date(),
            };
        });
    }

    private async countStudentDependencies(studentId: string, manager: EntityManager): Promise<StudentDependencyItem[]> {
        const counts = await Promise.all(
            STUDENT_DEPENDENCY_CHECKS.map(async ({ key, label, entity }) => {
                const count = await manager.getRepository(entity).count({ where: { studentId } });
                return { key, label, count };
            })
        );
        return counts.filter((item) => item.count > 0);
    }

    async getDeleteCheck(id: string, clubId: string): Promise<{
        canDelete: boolean;
        totalRecords: number;
        dependencies: StudentDependencyItem[];
    }> {
        const student = await this.studentRepo.findOne({ where: { id, clubId } });
        if (!student) throw new AppError('Student not found', 404);

        const dependencies = await this.countStudentDependencies(student.id, AppDataSource.manager);
        const totalRecords = dependencies.reduce((sum, item) => sum + item.count, 0);
        return {
            canDelete: totalRecords === 0,
            totalRecords,
            dependencies,
        };
    }

    async delete(id: string, adminId: string, data: { password?: string }, clubId: string): Promise<void> {
        return await AppDataSource.transaction(async (manager) => {
            // 1. Find Admin and verify password
            const admin = await manager.findOne(User, { where: { id: adminId } });
            if (!admin) throw new AppError('Admin user not found', 404);
            
            const isPasswordValid = await bcrypt.compare(data.password || '', admin.password);
            if (!isPasswordValid) throw new AppError('Invalid password', 401);

            // 2. Find Student with User relation
            const student = await manager.findOne(Student, { 
                where: { id, clubId },
                relations: ['user']
            });
            if (!student) throw new AppError('Student not found', 404);

            // 3. Verify no associated records exist across any related module
            const dependencies = await this.countStudentDependencies(student.id, manager);
            if (dependencies.length > 0) {
                const summary = dependencies.map((d) => `${d.count} ${d.label}`).join(', ');
                const err: any = new AppError(
                    `No se puede eliminar este alumno porque tiene datos asociados: ${summary}. En su lugar, puedes cambiar su estado a Inactivo.`,
                    409
                );
                err.dependencies = dependencies;
                throw err;
            }

            // 4. Hard Delete Student, refresh tokens, and linked User (only when clean / no history)
            await manager.delete(Student, student.id);
            if (student.user) {
                await manager.delete(RefreshToken, { userId: student.user.id });
                await manager.delete(User, student.user.id);
            }
        });
    }
}
