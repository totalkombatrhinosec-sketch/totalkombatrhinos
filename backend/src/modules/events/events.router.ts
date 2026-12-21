import { Router } from 'express';
import { EventsController } from './events.controller';
import { verifyToken, requireRole } from '../../middlewares/auth.middleware';
import { UserRole } from '../../entities/user.entity';
import multer from 'multer';

const router = Router();
const controller = new EventsController();

const upload = multer({ storage: multer.memoryStorage() });

router.use(verifyToken);

router.get('/', controller.getAll);
router.get('/participations/all', requireRole([UserRole.CLUB_OWNER]), controller.getClubParticipations);
router.get('/my-participations', requireRole([UserRole.STUDENT_PARENT]), controller.getMyParticipations);
router.get('/:id', controller.getById);
router.post('/', requireRole([UserRole.CLUB_OWNER]), controller.create);
router.put('/:id', requireRole([UserRole.CLUB_OWNER]), controller.update);
router.delete('/:id', requireRole([UserRole.CLUB_OWNER]), controller.delete);
router.post('/:id/image', requireRole([UserRole.CLUB_OWNER]), upload.single('image'), controller.uploadImage);

// Participations / Inscriptions
router.get('/student/:studentId/participations', controller.getStudentParticipations);
router.get('/:id/participations', controller.getParticipations);
router.post('/:id/participations', requireRole([UserRole.CLUB_OWNER]), controller.addParticipation);
router.post('/:id/register', requireRole([UserRole.STUDENT_PARENT]), controller.registerSelf);
router.patch('/:id/participations/:participationId', requireRole([UserRole.CLUB_OWNER]), controller.updateParticipation);
router.delete('/:id/participations/:participationId', requireRole([UserRole.CLUB_OWNER]), controller.removeParticipation);

export default router;
