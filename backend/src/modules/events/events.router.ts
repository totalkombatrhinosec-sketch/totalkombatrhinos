import { Router } from 'express';
import { EventsController } from './events.controller';
import { verifyToken, requireRole } from '../../middlewares/auth.middleware';
import { UserRole } from '../../entities/user.entity';
import { EVENTS_ROLES, EXPENSES_ROLES } from '../../config/roles.config';
import multer from 'multer';

const router = Router();
const controller = new EventsController();

const upload = multer({ storage: multer.memoryStorage() });

router.use(verifyToken);

router.get('/', controller.getAll);
router.get('/participations/all', requireRole(EVENTS_ROLES), controller.getClubParticipations);
router.get('/my-participations', requireRole([UserRole.STUDENT_PARENT]), controller.getMyParticipations);
router.get('/:id', controller.getById);
router.post('/', requireRole(EXPENSES_ROLES), controller.create);
router.put('/:id', requireRole(EXPENSES_ROLES), controller.update);
router.delete('/:id', requireRole(EXPENSES_ROLES), controller.delete);
router.post('/:id/image', requireRole(EXPENSES_ROLES), upload.single('image'), controller.uploadImage);

// Participations / Inscriptions
router.get('/student/:studentId/participations', controller.getStudentParticipations);
router.get('/:id/participations', controller.getParticipations);
router.post('/:id/participations', requireRole(EVENTS_ROLES), controller.addParticipation);
router.post('/:id/register', requireRole([UserRole.STUDENT_PARENT]), controller.registerSelf);
router.patch('/:id/participations/:participationId', requireRole(EVENTS_ROLES), controller.updateParticipation);
router.delete('/:id/participations/:participationId', requireRole(EXPENSES_ROLES), controller.removeParticipation);

export default router;
