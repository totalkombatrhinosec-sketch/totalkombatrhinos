import { Router } from 'express';
import { SubscriptionsController } from './subscriptions.controller';
import { verifyToken, requireRole } from '../../middlewares/auth.middleware';
import { validateBody } from '../../middlewares/validate.middleware';
import { UpdatePlanDto } from './subscriptions.dto';
import { UserRole } from '../../entities/user.entity';

const router = Router();
const controller = new SubscriptionsController();

router.use(verifyToken);
router.use(requireRole([UserRole.CLUB_OWNER]));

router.get('/current', controller.getCurrent);
router.patch('/plan', validateBody(UpdatePlanDto), controller.updatePlan);

export default router;
