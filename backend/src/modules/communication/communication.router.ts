import { Router } from 'express';
import { CommunicationController } from './communication.controller';
import { verifyToken, requireRole } from '../../middlewares/auth.middleware';
import { UserRole } from '../../entities/user.entity';

const router = Router();
const controller = new CommunicationController();

router.use(verifyToken);
router.use(requireRole([UserRole.CLUB_OWNER]));

router.get('/campaigns', controller.getCampaigns);
router.post('/campaigns', controller.createCampaign);
router.get('/templates', controller.getTemplates);
router.post('/templates', controller.createTemplate);
router.delete('/templates/:id', controller.deleteTemplate);

export default router;
