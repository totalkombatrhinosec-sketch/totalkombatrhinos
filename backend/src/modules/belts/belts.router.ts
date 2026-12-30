
import { Router } from 'express';
import { BeltsController } from './belts.controller';
import { verifyToken, requireRole } from '../../middlewares/auth.middleware';
import { TAEKWONDO_WRITE_ROLES } from '../../config/roles.config';

const router = Router();
const controller = new BeltsController();

router.use(verifyToken);

router.post(
    '/',
    requireRole(TAEKWONDO_WRITE_ROLES),
    controller.create
);

router.patch(
    '/:id',
    requireRole(TAEKWONDO_WRITE_ROLES),
    controller.update
);

router.delete(
    '/:id',
    requireRole(TAEKWONDO_WRITE_ROLES),
    controller.delete
);

router.get(
    '/',
    controller.getAll
);

export default router;
