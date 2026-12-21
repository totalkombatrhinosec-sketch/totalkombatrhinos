import { Router } from 'express';
import { ExpensesController } from './expenses.controller';
import { verifyToken, requireRole } from '../../middlewares/auth.middleware';
import { validateBody } from '../../middlewares/validate.middleware';
import { CreateExpenseDto } from './expenses.dto';
import { UserRole } from '../../entities/user.entity';

const router = Router();
const controller = new ExpensesController();

router.use(verifyToken);
router.use(requireRole([UserRole.CLUB_OWNER]));

router.get('/', controller.getAll);
router.post('/', validateBody(CreateExpenseDto), controller.create);
router.delete('/:id', controller.remove);

export default router;
