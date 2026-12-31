
import { Request, Response } from 'express';
import { AppDataSource } from '../../config/database.config';
import { StudentsService } from './students.service';
import { CreateStudentDto, UpdateStudentDto, ChangeBeltDto, ChangeStatusDto } from './students.dto';
import { StudentDocument } from '../../entities/student-document.entity';
import { StudentClassGroup } from '../../entities/student-class-group.entity';
import { ClassGroup } from '../../entities/class-group.entity';
import { StudentNote } from '../../entities/student-note.entity';
import { saveOptimizedAvatar } from '../../utils/avatar.util';
import { Student, StudentStatus } from '../../entities/student.entity';
import { User, UserRole } from '../../entities/user.entity';
import path from 'path';
import fs from 'fs';

export class StudentsController {
    private service: StudentsService;

    constructor() {
        this.service = new StudentsService();
    }

    create = async (req: Request, res: Response) => {
        try {
            const data: CreateStudentDto = req.body;
            const clubId = (req as any).user.clubId;
            const student = await this.service.create(data, clubId);
            res.status(201).json({ success: true, data: student });
        } catch (error) {
            if (error instanceof Error) {
                res.status(400).json({ success: false, message: error.message });
            } else {
                res.status(500).json({ success: false, message: 'Internal server error' });
            }
        }
    };

    importBulk = async (req: Request, res: Response) => {
        try {
            const clubId = (req as any).user.clubId;
            const list = Array.isArray(req.body?.students) ? req.body.students : [];
            if (list.length === 0) {
                return res.status(400).json({ success: false, message: 'No students provided' });
            }

            let createdCount = 0;
            const errors: { row: number; email?: string; message: string }[] = [];

            for (let i = 0; i < list.length; i++) {
                try {
                    await this.service.create(list[i], clubId);
                    createdCount++;
                } catch (err: any) {
                    errors.push({
                        row: i + 1,
                        email: list[i]?.email,
                        message: err?.message || 'Error al crear alumno',
                    });
                }
            }

            return res.status(201).json({
                success: true,
                data: {
                    createdCount,
                    skippedCount: errors.length,
                    errors,
                },
            });
        } catch (error) {
            return res.status(500).json({ success: false, message: 'Internal server error' });
        }
    };

    update = async (req: Request, res: Response) => {
        try {
            const id = req.params.id as string;
            const data: UpdateStudentDto = req.body;
            const clubId = (req as any).user.clubId;
            const student = await this.service.update(id, data, clubId);
            res.status(200).json({ success: true, data: student });
        } catch (error) {
            if (error instanceof Error) {
                res.status(400).json({ success: false, message: error.message });
            } else {
                res.status(500).json({ success: false, message: 'Internal server error' });
            }
        }
    };

    getAll = async (req: Request, res: Response) => {
        try {
            const clubId = (req as any).user.clubId;
            const page = parseInt(req.query.page as string) || 1;
            const limit = parseInt(req.query.limit as string) || 10;
            const search = req.query.search as string;
            const belt = req.query.belt as string;
            const status = req.query.status as StudentStatus;

            const result = await this.service.findAll(clubId, page, limit, search, belt, status);
            res.status(200).json({ success: true, ...result });
        } catch (error) {
            if (error instanceof Error) {
                res.status(500).json({ success: false, message: error.message });
            } else {
                res.status(500).json({ success: false, message: 'Internal server error' });
            }
        }
    };

    private async verifyStudentClub(studentId: string, clubId: string): Promise<Student | null> {
        return await AppDataSource.getRepository(Student).findOne({
            where: { id: studentId, clubId }
        });
    }

    private async resolveOwnStudent(user: any): Promise<Student | null> {
        const where: any = { userId: user.userId };
        if (user.clubId) where.clubId = user.clubId;
        return await AppDataSource.getRepository(Student).findOne({ where });
    }

    getMe = async (req: Request, res: Response) => {
        try {
            const user = (req as any).user;
            const student = await AppDataSource.getRepository(Student).createQueryBuilder('s')
                .leftJoin('s.user', 'u')
                .addSelect(['u.id', 'u.firstName', 'u.lastName', 'u.email', 'u.profileImage'])
                .where('s.userId = :userId', { userId: user.userId })
                .andWhere(user.clubId ? 's.clubId = :clubId' : '1=1', user.clubId ? { clubId: user.clubId } : {})
                .getOne();

            if (!student) {
                return res.status(404).json({ success: false, message: 'Perfil de alumno no encontrado' });
            }
            return res.status(200).json({ success: true, data: student });
        } catch (error) {
            console.error('Error in getMe:', error);
            return res.status(500).json({ success: false, message: 'Server error' });
        }
    };

    getMyClasses = async (req: Request, res: Response) => {
        try {
            const user = (req as any).user;
            const student = await this.resolveOwnStudent(user);
            if (!student) {
                return res.status(404).json({ success: false, message: 'Perfil de alumno no encontrado' });
            }

            const studentClasses = await AppDataSource.getRepository(StudentClassGroup).find({
                where: { studentId: student.id, status: 'ACTIVO' },
                relations: ['classGroup', 'classGroup.scheduleTemplate'],
                order: { enrolledAt: 'DESC' }
            });
            return res.status(200).json({ success: true, data: studentClasses });
        } catch (error) {
            console.error('Error in getMyClasses:', error);
            return res.status(500).json({ success: false, message: 'Server error' });
        }
    };

    getMyDocuments = async (req: Request, res: Response) => {
        try {
            const user = (req as any).user;
            const student = await this.resolveOwnStudent(user);
            if (!student) {
                return res.status(404).json({ success: false, message: 'Perfil de alumno no encontrado' });
            }

            const docs = await AppDataSource.getRepository(StudentDocument).find({
                where: { studentId: student.id },
                order: { uploadedAt: 'DESC' }
            });
            return res.status(200).json({ success: true, data: docs });
        } catch (error) {
            console.error('Error in getMyDocuments:', error);
            return res.status(500).json({ success: false, message: 'Server error' });
        }
    };

    getMyNotes = async (req: Request, res: Response) => {
        try {
            const user = (req as any).user;
            const student = await this.resolveOwnStudent(user);
            if (!student) {
                return res.status(404).json({ success: false, message: 'Perfil de alumno no encontrado' });
            }

            const notes = await AppDataSource.getRepository(StudentNote).find({
                where: { studentId: student.id, clubId: student.clubId },
                order: { isPinned: 'DESC', createdAt: 'DESC' }
            });
            return res.status(200).json({ success: true, data: notes });
        } catch (error) {
            console.error('Error in getMyNotes:', error);
            return res.status(500).json({ success: false, message: 'Server error' });
        }
    };

    uploadMyPhoto = async (req: Request, res: Response) => {
        try {
            if (!req.file) {
                return res.status(400).json({ success: false, message: 'No se proporcionó ninguna imagen' });
            }
            const user = (req as any).user;
            const student = await this.resolveOwnStudent(user);
            if (!student) {
                return res.status(404).json({ success: false, message: 'Perfil de alumno no encontrado' });
            }

            const userRepo = AppDataSource.getRepository(User);
            const targetUser = await userRepo.findOne({ where: { id: student.userId } });
            if (!targetUser) {
                return res.status(404).json({ success: false, message: 'Usuario no encontrado' });
            }

            const profileImage = await saveOptimizedAvatar(req.file.buffer, targetUser.id, targetUser.profileImage);
            targetUser.profileImage = profileImage;
            await userRepo.save(targetUser);

            return res.status(200).json({ success: true, data: { profileImage } });
        } catch (error: any) {
            console.error('Error in uploadMyPhoto:', error);
            return res.status(error?.statusCode || 500).json({
                success: false,
                message: error?.message || 'Error al subir la foto de perfil',
            });
        }
    };

    uploadPhoto = async (req: Request, res: Response) => {
        try {
            if (!req.file) {
                return res.status(400).json({ success: false, message: 'No se proporcionó ninguna imagen' });
            }
            const id = req.params.id as string;
            const clubId = (req as any).user.clubId;
            const student = await AppDataSource.getRepository(Student).findOne({
                where: { id, clubId },
                relations: ['user'],
            });
            if (!student || !student.user) {
                return res.status(404).json({ success: false, message: 'Alumno no encontrado en este club' });
            }

            const profileImage = await saveOptimizedAvatar(
                req.file.buffer,
                student.user.id,
                student.user.profileImage
            );
            student.user.profileImage = profileImage;
            await AppDataSource.getRepository(User).save(student.user);

            return res.status(200).json({ success: true, data: { profileImage } });
        } catch (error: any) {
            console.error('Error in uploadPhoto:', error);
            return res.status(error?.statusCode || 500).json({
                success: false,
                message: error?.message || 'Error al subir la foto de perfil',
            });
        }
    };

    getById = async (req: Request, res: Response) => {
        try {
            const id = req.params.id as string;
            const user = (req as any).user;
            const clubId = user.clubId;
            const student = await this.service.findById(id, clubId);
            if (user.role === UserRole.STUDENT_PARENT && student.userId !== user.userId) {
                return res.status(403).json({ success: false, message: 'No tienes permiso para ver este perfil' });
            }
            return res.status(200).json({ success: true, data: student });
        } catch (error) {
            if (error instanceof Error) {
                return res.status(404).json({ success: false, message: error.message });
            }
            return res.status(500).json({ success: false, message: 'Internal server error' });
        }
    };

    getByCustomId = async (req: Request, res: Response) => {
        try {
            const customId = req.params.customId as string;
            const clubId = (req as any).user.clubId;
            const student = await this.service.findByCustomId(customId, clubId);
            res.status(200).json({ success: true, data: student });
        } catch (error) {
            if (error instanceof Error) {
                res.status(404).json({ success: false, message: error.message });
            } else {
                res.status(500).json({ success: false, message: 'Internal server error' });
            }
        }
    };

    changeBelt = async (req: Request, res: Response) => {
        try {
            const id = req.params.id as string;
            const data: ChangeBeltDto = req.body;
            const clubId = (req as any).user.clubId;
            const student = await this.service.changeBelt(id, data, clubId);
            res.status(200).json({ success: true, data: student });
        } catch (error) {
            if (error instanceof Error) {
                res.status(400).json({ success: false, message: error.message });
            } else {
                res.status(500).json({ success: false, message: 'Internal server error' });
            }
        }
    };

    changeStatus = async (req: Request, res: Response) => {
        try {
            const id = req.params.id as string;
            const data: ChangeStatusDto = req.body;
            const clubId = (req as any).user.clubId;
            const student = await this.service.changeStatus(id, data, clubId);
            res.status(200).json({ success: true, data: student });
        } catch (error) {
            if (error instanceof Error) {
                res.status(400).json({ success: false, message: error.message });
            } else {
                res.status(500).json({ success: false, message: 'Internal server error' });
            }
        }
    };

    updateCredentials = async (req: Request, res: Response) => {
        try {
            const id = req.params.id as string;
            const clubId = (req as any).user.clubId;
            const { email, password, portalAccess } = req.body;
            const result = await this.service.updateCredentials(id, clubId, {
                email,
                password,
                portalAccess,
            });
            return res.status(200).json({
                success: true,
                message: 'Credenciales actualizadas correctamente',
                data: result,
            });
        } catch (error: any) {
            const status = error?.statusCode || 400;
            return res.status(status).json({
                success: false,
                message: error?.message || 'Error al actualizar credenciales',
            });
        }
    };

    getDeleteCheck = async (req: Request, res: Response) => {
        try {
            const id = req.params.id as string;
            const clubId = (req as any).user.clubId;
            const result = await this.service.getDeleteCheck(id, clubId);
            res.status(200).json({ success: true, data: result });
        } catch (error: any) {
            res.status(error?.statusCode || 400).json({
                success: false,
                message: error?.message || 'Error al verificar datos del alumno',
            });
        }
    };

    delete = async (req: Request, res: Response) => {
        try {
            const id = req.params.id as string;
            const data = req.body; // should contain password
            const clubId = (req as any).user.clubId;
            const adminId = (req as any).user.userId;
            
            await this.service.delete(id, adminId, data, clubId);
            res.status(200).json({ success: true, message: 'Student and linked user deleted successfully' });
        } catch (error: any) {
            if (error?.statusCode === 409) {
                res.status(409).json({
                    success: false,
                    message: error.message,
                    dependencies: error.dependencies || [],
                });
            } else if (error instanceof Error) {
                if (error.message === 'Invalid password') {
                    res.status(401).json({ success: false, message: error.message });
                } else {
                    res.status((error as any)?.statusCode || 400).json({ success: false, message: error.message });
                }
            } else {
                res.status(500).json({ success: false, message: 'Internal server error' });
            }
        }
    };

    // --- DOCUMENTS ---
    uploadDocument = async (req: Request, res: Response) => {
        try {
            const id = req.params.id as string; // studentId
            const clubId = (req as any).user.clubId;
            const student = await this.verifyStudentClub(id, clubId);
            if (!student) return res.status(404).json({ success: false, message: 'Student not found in club' });

            const file = req.file;
            const { title } = req.body;

            if (!file) return res.status(400).json({ success: false, message: 'No file provided' });
            if (!title) return res.status(400).json({ success: false, message: 'Title is required' });

            const doc = new StudentDocument();
            doc.studentId = id;
            doc.title = title;
            doc.fileName = file.filename;
            doc.fileSize = file.size;
            doc.mimeType = file.mimetype;

            await AppDataSource.getRepository(StudentDocument).save(doc);

            return res.status(201).json({ success: true, data: doc });
        } catch (error) {
            console.error('Error uploading document:', error);
            return res.status(500).json({ success: false, message: 'Server error' });
        }
    };

    getDocuments = async (req: Request, res: Response) => {
        try {
            const id = req.params.id as string; // studentId
            const clubId = (req as any).user.clubId;
            const student = await this.verifyStudentClub(id, clubId);
            if (!student) return res.status(404).json({ success: false, message: 'Student not found in club' });

            const docs = await AppDataSource.getRepository(StudentDocument).find({
                where: { studentId: id },
                order: { uploadedAt: 'DESC' }
            });
            return res.status(200).json({ success: true, data: docs });
        } catch (error) {
            console.error('Error fetching documents:', error);
            return res.status(500).json({ success: false, message: 'Server error' });
        }
    };

    deleteDocument = async (req: Request, res: Response) => {
        try {
            const id = req.params.id as string;
            const docId = req.params.docId as string;
            const clubId = (req as any).user.clubId;
            const student = await this.verifyStudentClub(id, clubId);
            if (!student) return res.status(404).json({ success: false, message: 'Student not found in club' });

            const repo = AppDataSource.getRepository(StudentDocument);
            const doc = await repo.findOne({ where: { id: docId, studentId: id } });

            if (!doc) return res.status(404).json({ success: false, message: 'Document not found' });

            // Remove file from disk
            const filePath = path.join(__dirname, '../../../uploads/documents', doc.fileName);
            if (fs.existsSync(filePath)) {
                fs.unlinkSync(filePath);
            }

            await repo.remove(doc);

            return res.status(200).json({ success: true, message: 'Document deleted successfully' });
        } catch (error) {
            console.error('Error deleting document:', error);
            return res.status(500).json({ success: false, message: 'Server error' });
        }
    };

    // --- CLASSES / GROUPS ---
    getClasses = async (req: Request, res: Response) => {
        try {
            const id = req.params.id as string; // studentId
            const clubId = (req as any).user.clubId;
            const student = await this.verifyStudentClub(id, clubId);
            if (!student) return res.status(404).json({ success: false, message: 'Student not found in club' });

            const studentClasses = await AppDataSource.getRepository(StudentClassGroup).find({
                where: { studentId: id, status: 'ACTIVO' },
                relations: ['classGroup', 'classGroup.scheduleTemplate'],
                order: { enrolledAt: 'DESC' }
            });
            return res.status(200).json({ success: true, data: studentClasses });
        } catch (error) {
            console.error('Error fetching student classes:', error);
            return res.status(500).json({ success: false, message: 'Server error' });
        }
    };

    assignClass = async (req: Request, res: Response) => {
        try {
            const id = req.params.id as string; // studentId
            const clubId = (req as any).user.clubId;
            const { classGroupId } = req.body;

            if (!classGroupId) return res.status(400).json({ success: false, message: 'classGroupId is required' });

            const student = await this.verifyStudentClub(id, clubId);
            if (!student) return res.status(404).json({ success: false, message: 'Student not found in club' });

            const classGroup = await AppDataSource.getRepository(ClassGroup).findOne({
                where: { id: classGroupId, clubId }
            });
            if (!classGroup) return res.status(404).json({ success: false, message: 'Class group not found in club' });

            const repo = AppDataSource.getRepository(StudentClassGroup);
            
            // Check if already enrolled
            const existing = await repo.findOne({ where: { studentId: id, classGroupId, status: 'ACTIVO' } });
            if (existing) {
                return res.status(400).json({ success: false, message: 'Student already enrolled in this class' });
            }

            const enrollment = new StudentClassGroup();
            enrollment.studentId = id;
            enrollment.classGroupId = classGroupId;
            
            await repo.save(enrollment);

            return res.status(201).json({ success: true, data: enrollment });
        } catch (error) {
            console.error('Error assigning class:', error);
            return res.status(500).json({ success: false, message: 'Server error' });
        }
    };

    removeClass = async (req: Request, res: Response) => {
        try {
            const id = req.params.id as string;
            const classId = req.params.classId as string;
            const clubId = (req as any).user.clubId;
            const student = await this.verifyStudentClub(id, clubId);
            if (!student) return res.status(404).json({ success: false, message: 'Student not found in club' });

            const repo = AppDataSource.getRepository(StudentClassGroup);
            const enrollment = await repo.findOne({ where: { studentId: id, classGroupId: classId, status: 'ACTIVO' } });

            if (!enrollment) return res.status(404).json({ success: false, message: 'Enrollment not found' });

            enrollment.status = 'DROPPED';
            await repo.save(enrollment);

            return res.status(200).json({ success: true, message: 'Student removed from class successfully' });
        } catch (error) {
            console.error('Error removing class:', error);
            return res.status(500).json({ success: false, message: 'Server error' });
        }
    };

    // --- SUMMARY ---
    getSummary = async (req: Request, res: Response) => {
        try {
            const clubId = (req as any).user.clubId;
            const repo = AppDataSource.getRepository(Student);
            const [total, active, inactive] = await Promise.all([
                repo.count({ where: { clubId } }),
                repo.count({ where: { clubId, status: StudentStatus.ACTIVE } }),
                repo.count({ where: { clubId, status: StudentStatus.INACTIVE } }),
            ]);
            const other = Math.max(0, total - active - inactive);
            return res.status(200).json({
                success: true,
                data: { total, active, inactive, trial: other }
            });
        } catch (error) {
            console.error('Error fetching student summary:', error);
            return res.status(500).json({ success: false, message: 'Server error' });
        }
    };

    // --- NOTES ---
    getNotes = async (req: Request, res: Response) => {
        try {
            const id = req.params.id as string;
            const clubId = (req as any).user.clubId;
            const category = req.query.category as string | undefined;

            const student = await AppDataSource.getRepository(Student).findOne({ where: { id, clubId } });
            if (!student) return res.status(404).json({ success: false, message: 'Student not found' });

            const where: any = { studentId: id, clubId };
            if (category && category !== 'Todas') {
                where.category = category;
            }

            const notes = await AppDataSource.getRepository(StudentNote).find({
                where,
                order: { isPinned: 'DESC', createdAt: 'DESC' }
            });
            return res.status(200).json({ success: true, data: notes });
        } catch (error) {
            console.error('Error fetching student notes:', error);
            return res.status(500).json({ success: false, message: 'Server error' });
        }
    };

    createNote = async (req: Request, res: Response) => {
        try {
            const id = req.params.id as string;
            const clubId = (req as any).user.clubId;
            const userId = (req as any).user.userId;
            const { category, content, isPinned } = req.body;

            if (!content || !String(content).trim()) {
                return res.status(400).json({ success: false, message: 'El contenido de la nota es obligatorio' });
            }

            const student = await AppDataSource.getRepository(Student).findOne({ where: { id, clubId } });
            if (!student) return res.status(404).json({ success: false, message: 'Student not found' });

            const author = await AppDataSource.getRepository(User).findOne({ where: { id: userId } });
            const authorName = author ? `${author.firstName} ${author.lastName}`.trim() : 'Administrador';

            const noteRepo = AppDataSource.getRepository(StudentNote);
            const note = noteRepo.create({
                studentId: id,
                clubId,
                authorName,
                category: category || 'General',
                content: String(content).trim(),
                isPinned: Boolean(isPinned)
            });

            const saved = await noteRepo.save(note);
            return res.status(201).json({ success: true, data: saved });
        } catch (error) {
            console.error('Error creating student note:', error);
            return res.status(500).json({ success: false, message: 'Server error' });
        }
    };

    updateNote = async (req: Request, res: Response) => {
        try {
            const id = req.params.id as string;
            const noteId = req.params.noteId as string;
            const clubId = (req as any).user.clubId;
            const { category, content, isPinned } = req.body;

            const noteRepo = AppDataSource.getRepository(StudentNote);
            const note = await noteRepo.findOne({ where: { id: noteId, studentId: id, clubId } });
            if (!note) return res.status(404).json({ success: false, message: 'Note not found' });

            if (category !== undefined) note.category = category;
            if (content !== undefined) note.content = String(content).trim();
            if (isPinned !== undefined) note.isPinned = Boolean(isPinned);

            const updated = await noteRepo.save(note);
            return res.status(200).json({ success: true, data: updated });
        } catch (error) {
            console.error('Error updating student note:', error);
            return res.status(500).json({ success: false, message: 'Server error' });
        }
    };

    deleteNote = async (req: Request, res: Response) => {
        try {
            const id = req.params.id as string;
            const noteId = req.params.noteId as string;
            const clubId = (req as any).user.clubId;

            const noteRepo = AppDataSource.getRepository(StudentNote);
            const note = await noteRepo.findOne({ where: { id: noteId, studentId: id, clubId } });
            if (!note) return res.status(404).json({ success: false, message: 'Note not found' });

            await noteRepo.remove(note);
            return res.status(200).json({ success: true, message: 'Note deleted successfully' });
        } catch (error) {
            console.error('Error deleting student note:', error);
            return res.status(500).json({ success: false, message: 'Server error' });
        }
    };
}
