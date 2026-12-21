import { Router } from 'express';
import { TaekwondoController } from './taekwondo.controller';
import { verifyToken, requireRole } from '../../middlewares/auth.middleware';
import { UserRole } from '../../entities/user.entity';

const router = Router();
const controller = new TaekwondoController();

// Public promotion certificate verification
router.get('/promotions/verify/:id', controller.verifyPromotion);

router.use(verifyToken);

// Promociones
router.get('/promotions', controller.getPromotions);
router.post('/promotions', requireRole([UserRole.CLUB_OWNER]), controller.createPromotion);

// Exámenes
router.get('/exams', controller.getExams);
router.get('/exams/:id', controller.getExamById);
router.post('/exams', requireRole([UserRole.CLUB_OWNER]), controller.createExam);
router.patch('/exams/:id', requireRole([UserRole.CLUB_OWNER]), controller.updateExam);
router.delete('/exams/:id', requireRole([UserRole.CLUB_OWNER]), controller.deleteExam);

// Planes de Membresía
router.get('/membership-plans', controller.getMembershipPlans);
router.post('/membership-plans', requireRole([UserRole.CLUB_OWNER]), controller.createMembershipPlan);
router.put('/membership-plans/:id', requireRole([UserRole.CLUB_OWNER]), controller.updateMembershipPlan);
router.delete('/membership-plans/:id', requireRole([UserRole.CLUB_OWNER]), controller.deleteMembershipPlan);

// Historial de Membresías del Estudiante
router.get('/student-memberships', controller.getStudentMemberships);
router.post('/student-memberships', requireRole([UserRole.CLUB_OWNER]), controller.assignStudentMembership);
router.patch('/student-memberships/:id/status', requireRole([UserRole.CLUB_OWNER]), controller.updateStudentMembershipStatus);

// Instructors
router.get('/instructors', controller.getInstructors);
router.post('/instructors', requireRole([UserRole.CLUB_OWNER]), controller.createInstructor);
router.put('/instructors/:id', requireRole([UserRole.CLUB_OWNER]), controller.updateInstructor);
router.delete('/instructors/:id', requireRole([UserRole.CLUB_OWNER]), controller.deleteInstructor);

export default router;
