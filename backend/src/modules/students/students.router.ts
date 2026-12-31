
import { Router } from 'express';
import { StudentsController } from './students.controller';
import { verifyToken, requireRole } from '../../middlewares/auth.middleware';
import { UserRole } from '../../entities/user.entity';
import {
    CLUB_STAFF_ROLES,
    STUDENTS_READ_ROLES,
    STUDENTS_WRITE_ROLES,
    TAEKWONDO_WRITE_ROLES,
    EXPENSES_ROLES,
} from '../../config/roles.config';
import { upload } from '../../middlewares/upload.middleware';
import { avatarMemoryUpload } from '../../utils/avatar.util';

const router = Router();
const controller = new StudentsController();

router.use(verifyToken);

router.post(
    '/',
    requireRole(STUDENTS_WRITE_ROLES),
    controller.create
);

router.post(
    '/import',
    requireRole(EXPENSES_ROLES),
    controller.importBulk
);

router.get(
    '/',
    requireRole(STUDENTS_READ_ROLES),
    controller.getAll
);

router.get(
    '/summary',
    requireRole(STUDENTS_READ_ROLES),
    controller.getSummary
);

router.get(
    '/custom-id/:customId',
    requireRole(STUDENTS_READ_ROLES),
    controller.getByCustomId
);

// Self-service endpoints for authenticated student
router.get(
    '/me',
    requireRole([UserRole.STUDENT_PARENT]),
    controller.getMe
);

router.get(
    '/me/classes',
    requireRole([UserRole.STUDENT_PARENT]),
    controller.getMyClasses
);

router.get(
    '/me/documents',
    requireRole([UserRole.STUDENT_PARENT]),
    controller.getMyDocuments
);

router.get(
    '/me/notes',
    requireRole([UserRole.STUDENT_PARENT]),
    controller.getMyNotes
);

router.post(
    '/me/photo',
    requireRole([UserRole.STUDENT_PARENT]),
    avatarMemoryUpload.single('photo'),
    controller.uploadMyPhoto
);

router.post(
    '/:id/photo',
    requireRole(STUDENTS_WRITE_ROLES),
    avatarMemoryUpload.single('photo'),
    controller.uploadPhoto
);

router.get(
    '/:id',
    requireRole([...STUDENTS_READ_ROLES, UserRole.STUDENT_PARENT]),
    controller.getById
);

router.patch(
    '/:id',
    requireRole(STUDENTS_WRITE_ROLES),
    controller.update
);

router.patch(
    '/:id/belt',
    requireRole(TAEKWONDO_WRITE_ROLES),
    controller.changeBelt
);

router.patch(
    '/:id/status',
    requireRole(EXPENSES_ROLES),
    controller.changeStatus
);

router.patch(
    '/:id/credentials',
    requireRole(EXPENSES_ROLES),
    controller.updateCredentials
);

// Verificar si el alumno tiene datos asociados antes de eliminar
router.get(
    '/:id/delete-check',
    requireRole(EXPENSES_ROLES),
    controller.getDeleteCheck
);

// Eliminar un alumno (requiere contraseña)
router.delete(
    '/:id',
    requireRole(EXPENSES_ROLES),
    controller.delete
);

// Documentos
router.get(
    '/:id/documents',
    requireRole(STUDENTS_READ_ROLES),
    controller.getDocuments
);

router.post(
    '/:id/documents',
    requireRole(STUDENTS_WRITE_ROLES),
    upload.single('file'),
    controller.uploadDocument
);

router.delete(
    '/:id/documents/:docId',
    requireRole(EXPENSES_ROLES),
    controller.deleteDocument
);

// Clases
router.get(
    '/:id/classes',
    requireRole(STUDENTS_READ_ROLES),
    controller.getClasses
);

router.post(
    '/:id/classes',
    requireRole(CLUB_STAFF_ROLES),
    controller.assignClass
);

router.delete(
    '/:id/classes/:classId',
    requireRole(EXPENSES_ROLES),
    controller.removeClass
);

// Notas y Observaciones
router.get(
    '/:id/notes',
    requireRole(STUDENTS_READ_ROLES),
    controller.getNotes
);

router.post(
    '/:id/notes',
    requireRole(CLUB_STAFF_ROLES),
    controller.createNote
);

router.patch(
    '/:id/notes/:noteId',
    requireRole(CLUB_STAFF_ROLES),
    controller.updateNote
);

router.delete(
    '/:id/notes/:noteId',
    requireRole(EXPENSES_ROLES),
    controller.deleteNote
);

export default router;
