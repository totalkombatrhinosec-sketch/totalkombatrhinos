import { Router } from 'express';
import { ExpensesController } from './expenses.controller';
import { verifyToken, requireRole } from '../../middlewares/auth.middleware';
import { validateBody } from '../../middlewares/validate.middleware';
import { CreateExpenseDto } from './expenses.dto';
import { EXPENSES_ROLES } from '../../config/roles.config';

const router = Router();
const controller = new ExpensesController();

router.use(verifyToken);
router.use(requireRole(EXPENSES_ROLES));

router.get('/', controller.getAll);
router.post('/', validateBody(CreateExpenseDto), controller.create);
router.delete('/:id', controller.remove);

export default router;
