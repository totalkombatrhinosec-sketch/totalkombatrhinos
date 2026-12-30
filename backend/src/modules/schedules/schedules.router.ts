import { Router } from 'express';
import { SchedulesController } from './schedules.controller';
import { verifyToken, requireRole } from '../../middlewares/auth.middleware';
import { CLASSES_WRITE_ROLES } from '../../config/roles.config';

const router = Router();

router.use(verifyToken);

router.get('/', SchedulesController.getAll);
router.post('/', requireRole(CLASSES_WRITE_ROLES), SchedulesController.create);
router.put('/:id', requireRole(CLASSES_WRITE_ROLES), SchedulesController.update);
router.delete('/:id', requireRole(CLASSES_WRITE_ROLES), SchedulesController.delete);

export default router;
