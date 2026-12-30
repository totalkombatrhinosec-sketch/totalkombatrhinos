import { Router } from 'express';
import { TaekwondoController } from './taekwondo.controller';
import { verifyToken, requireRole } from '../../middlewares/auth.middleware';
import {
    TAEKWONDO_WRITE_ROLES,
    PAYMENTS_ROLES,
    EXPENSES_ROLES,
    CLASSES_WRITE_ROLES,
} from '../../config/roles.config';

const router = Router();
const controller = new TaekwondoController();

// Public promotion certificate verification
router.get('/promotions/verify/:id', controller.verifyPromotion);

router.use(verifyToken);

// Promociones
router.get('/promotions', controller.getPromotions);
router.post('/promotions', requireRole(TAEKWONDO_WRITE_ROLES), controller.createPromotion);

// Exámenes
router.get('/exams', controller.getExams);
router.get('/exams/:id', controller.getExamById);
router.post('/exams', requireRole(TAEKWONDO_WRITE_ROLES), controller.createExam);
router.patch('/exams/:id', requireRole(TAEKWONDO_WRITE_ROLES), controller.updateExam);
router.delete('/exams/:id', requireRole(TAEKWONDO_WRITE_ROLES), controller.deleteExam);

// Planes de Membresía
router.get('/membership-plans', controller.getMembershipPlans);
router.post('/membership-plans', requireRole(EXPENSES_ROLES), controller.createMembershipPlan);
router.put('/membership-plans/:id', requireRole(EXPENSES_ROLES), controller.updateMembershipPlan);
router.delete('/membership-plans/:id', requireRole(EXPENSES_ROLES), controller.deleteMembershipPlan);

// Historial de Membresías del Estudiante
router.get('/student-memberships', controller.getStudentMemberships);
router.post('/student-memberships', requireRole(PAYMENTS_ROLES), controller.assignStudentMembership);
router.patch('/student-memberships/:id/status', requireRole(PAYMENTS_ROLES), controller.updateStudentMembershipStatus);

// Instructors
router.get('/instructors', controller.getInstructors);
router.post('/instructors', requireRole(CLASSES_WRITE_ROLES), controller.createInstructor);
router.put('/instructors/:id', requireRole(CLASSES_WRITE_ROLES), controller.updateInstructor);
router.delete('/instructors/:id', requireRole(CLASSES_WRITE_ROLES), controller.deleteInstructor);

export default router;
