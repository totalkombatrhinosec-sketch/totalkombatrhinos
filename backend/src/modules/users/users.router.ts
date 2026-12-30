import { Router } from 'express';
import { UsersController } from './users.controller';
import { verifyToken, requireRole } from '../../middlewares/auth.middleware';
import { validateBody } from '../../middlewares/validate.middleware';
import { CreateStaffDto, UpdateStaffDto } from './users.dto';
import { UserRole } from '../../entities/user.entity';
import { avatarMemoryUpload } from '../../utils/avatar.util';

const router = Router();
const controller = new UsersController();

router.use(verifyToken);

router.post('/me/photo', avatarMemoryUpload.single('photo'), controller.uploadMyPhoto);

router.use(requireRole([UserRole.CLUB_OWNER]));

router.get('/staff', controller.getStaff);
router.post('/staff', validateBody(CreateStaffDto), controller.createStaff);
router.patch('/staff/:id', validateBody(UpdateStaffDto), controller.updateStaff);
router.post('/staff/:id/photo', avatarMemoryUpload.single('photo'), controller.uploadStaffPhoto);
router.delete('/staff/:id', controller.removeStaff);

export default router;
