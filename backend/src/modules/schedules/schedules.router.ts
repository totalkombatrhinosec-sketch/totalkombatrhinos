import { Router } from 'express';
import { SchedulesController } from './schedules.controller';
import { verifyToken, requireRole } from '../../middlewares/auth.middleware';
import { UserRole } from '../../entities/user.entity';

const router = Router();

router.use(verifyToken);

router.get('/', SchedulesController.getAll);
router.post('/', requireRole([UserRole.CLUB_OWNER]), SchedulesController.create);
router.put('/:id', requireRole([UserRole.CLUB_OWNER]), SchedulesController.update);
router.delete('/:id', requireRole([UserRole.CLUB_OWNER]), SchedulesController.delete);

export default router;
