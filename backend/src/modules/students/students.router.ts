
import { Router } from 'express';
import { StudentsController } from './students.controller';
import { verifyToken, requireRole } from '../../middlewares/auth.middleware';
import { UserRole } from '../../entities/user.entity';
import { upload } from '../../middlewares/upload.middleware';
import { avatarMemoryUpload } from '../../utils/avatar.util';

const router = Router();
const controller = new StudentsController();

router.use(verifyToken);

router.post(
    '/',
    requireRole([UserRole.CLUB_OWNER]),
    controller.create
);

router.post(
    '/import',
    requireRole([UserRole.CLUB_OWNER]),
    controller.importBulk
);

router.get(
    '/',
    requireRole([UserRole.CLUB_OWNER]),
    controller.getAll
);

router.get(
    '/summary',
    requireRole([UserRole.CLUB_OWNER]),
    controller.getSummary
);

router.get(
    '/custom-id/:customId',
    requireRole([UserRole.CLUB_OWNER]),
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
    requireRole([UserRole.CLUB_OWNER]),
    avatarMemoryUpload.single('photo'),
    controller.uploadPhoto
);

router.get(
    '/:id',
    // Allowed for ALL, but filtering in service/controller ensures you only see what you should.
    // Ideally user checking own profile is different, but for now OWNER manages students.
    requireRole([UserRole.CLUB_OWNER, UserRole.STUDENT_PARENT]),
    controller.getById
);

router.patch(
    '/:id',
    requireRole([UserRole.CLUB_OWNER]),
    controller.update
);

router.patch(
    '/:id/belt',
    requireRole([UserRole.CLUB_OWNER]),
    controller.changeBelt
);

router.patch(
    '/:id/status',
    requireRole([UserRole.CLUB_OWNER]),
    controller.changeStatus
);

router.patch(
    '/:id/credentials',
    requireRole([UserRole.CLUB_OWNER]),
    controller.updateCredentials
);

// Eliminar un alumno (requiere contraseña)
router.delete(
    '/:id',
    requireRole([UserRole.CLUB_OWNER]),
    controller.delete
);

// Documentos
router.get(
    '/:id/documents',
    requireRole([UserRole.CLUB_OWNER]),
    controller.getDocuments
);

router.post(
    '/:id/documents',
    requireRole([UserRole.CLUB_OWNER]),
    upload.single('file'),
    controller.uploadDocument
);

router.delete(
    '/:id/documents/:docId',
    requireRole([UserRole.CLUB_OWNER]),
    controller.deleteDocument
);

// Clases
router.get(
    '/:id/classes',
    requireRole([UserRole.CLUB_OWNER]),
    controller.getClasses
);

router.post(
    '/:id/classes',
    requireRole([UserRole.CLUB_OWNER]),
    controller.assignClass
);

router.delete(
    '/:id/classes/:classId',
    requireRole([UserRole.CLUB_OWNER]),
    controller.removeClass
);

// Notas y Observaciones
router.get(
    '/:id/notes',
    requireRole([UserRole.CLUB_OWNER]),
    controller.getNotes
);

router.post(
    '/:id/notes',
    requireRole([UserRole.CLUB_OWNER]),
    controller.createNote
);

router.patch(
    '/:id/notes/:noteId',
    requireRole([UserRole.CLUB_OWNER]),
    controller.updateNote
);

router.delete(
    '/:id/notes/:noteId',
    requireRole([UserRole.CLUB_OWNER]),
    controller.deleteNote
);

export default router;
