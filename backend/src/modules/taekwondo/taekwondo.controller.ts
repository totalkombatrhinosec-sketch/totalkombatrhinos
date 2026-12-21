import { Request, Response } from 'express';
import crypto from 'crypto';
import { AppDataSource } from '../../config/database.config';
import { BeltPromotion } from '../../entities/belt-promotion.entity';
import { Exam } from '../../entities/exam.entity';
import { Student } from '../../entities/student.entity';
import { Club } from '../../entities/club.entity';
import { Belt } from '../../entities/belt.entity';
import { MembershipPlan } from '../../entities/membership-plan.entity';
import { StudentMembership } from '../../entities/student-membership.entity';
import { UserRole } from '../../entities/user.entity';

export class TaekwondoController {
    
    // --- PROMOTIONS ---
    async getPromotions(req: Request, res: Response) {
        try {
            const user = req.user as any;
            const clubId = user.clubId;
            let effectiveStudentId = req.query.studentId as string | undefined;

            if (user.role === UserRole.STUDENT_PARENT) {
                const ownStudent = await AppDataSource.getRepository(Student).findOne({
                    where: { userId: user.userId, clubId }
                });
                if (!ownStudent) return res.json({ success: true, data: [] });
                effectiveStudentId = ownStudent.id;
            }
            
            const query = AppDataSource.getRepository(BeltPromotion).createQueryBuilder('promotion')
                .leftJoinAndSelect('promotion.fromBelt', 'fromBelt')
                .leftJoinAndSelect('promotion.toBelt', 'toBelt')
                .leftJoinAndSelect('promotion.student', 'student')
                .leftJoinAndSelect('student.user', 'studentUser')
                .where('promotion.clubId = :clubId', { clubId })
                .orderBy('promotion.date', 'DESC');

            if (effectiveStudentId) {
                query.andWhere('promotion.studentId = :studentId', { studentId: effectiveStudentId });
            }

            const promotions = await query.getMany();

            if (effectiveStudentId) {
                const student = await AppDataSource.getRepository(Student).findOne({ where: { id: effectiveStudentId, clubId } });
                if (student) {
                    let initialBeltName = student.beltLevel || 'Blanco';
                    
                    if (promotions.length > 0) {
                        const oldestPromotion = promotions[promotions.length - 1];
                        if (oldestPromotion.fromBelt) {
                            initialBeltName = oldestPromotion.fromBelt.name;
                        }
                    }

                    const initialPromotion = {
                        id: `initial-${student.id}`,
                        studentId: student.id,
                        clubId: clubId,
                        fromBelt: null,
                        toBelt: { id: 'initial-belt', name: initialBeltName, clubId: clubId },
                        date: student.joinDate || student.createdAt,
                        notes: 'Cinturón inicial al registrarse',
                        createdAt: student.createdAt,
                    } as unknown as BeltPromotion;

                    promotions.push(initialPromotion);
                }
            }

            return res.json({ success: true, data: promotions });
        } catch (error) {
            console.error('Error in getPromotions:', error);
            return res.status(500).json({ success: false, message: 'Server error' });
        }
    }

    async verifyPromotion(req: Request, res: Response) {
        try {
            const rawId = String(req.params.id || '').trim();
            const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

            let promoId = rawId;
            let studentId = '';
            let clubId = '';
            let studentName = 'Alumno';
            let fromBeltName: string | null = null;
            let toBeltName = 'Blanco';
            let toBeltColor = '#e2e8f0';
            let toBeltSecondaryColor: string | null = null;
            let promoDate: Date | string = new Date();
            let notes: string | null = null;

            if (rawId.startsWith('initial-')) {
                const sid = rawId.replace('initial-', '');
                if (!uuidRegex.test(sid)) {
                    return res.status(404).json({ success: false, message: 'Certificado no válido o no encontrado' });
                }
                const student = await AppDataSource.getRepository(Student).findOne({
                    where: { id: sid },
                    relations: ['user']
                });
                if (!student) {
                    return res.status(404).json({ success: false, message: 'Certificado no válido o no encontrado' });
                }

                const existingPromos = await AppDataSource.getRepository(BeltPromotion).find({
                    where: { studentId: student.id },
                    relations: ['fromBelt'],
                    order: { date: 'ASC' }
                });
                const initialName = existingPromos[0]?.fromBelt?.name || student.beltLevel || 'Blanco';

                studentId = student.id;
                clubId = student.clubId;
                studentName = student.user
                    ? `${student.user.firstName} ${student.user.lastName}`.trim()
                    : 'Alumno';
                toBeltName = initialName;
                promoDate = student.joinDate || student.createdAt;
                notes = 'Cinturón inicial al registrarse';
            } else {
                if (!uuidRegex.test(rawId)) {
                    return res.status(404).json({ success: false, message: 'Certificado no válido o no encontrado' });
                }
                const promo = await AppDataSource.getRepository(BeltPromotion).findOne({
                    where: { id: rawId },
                    relations: ['fromBelt', 'toBelt', 'student', 'student.user']
                });
                if (!promo) {
                    return res.status(404).json({ success: false, message: 'Certificado no válido o no encontrado' });
                }

                promoId = promo.id;
                studentId = promo.studentId;
                clubId = promo.clubId;
                studentName = promo.student?.user
                    ? `${promo.student.user.firstName} ${promo.student.user.lastName}`.trim()
                    : 'Alumno';
                fromBeltName = promo.fromBelt?.name || null;
                toBeltName = promo.toBelt?.name || 'Grado';
                toBeltColor = promo.toBelt?.color || '#e2e8f0';
                toBeltSecondaryColor = promo.toBelt?.secondaryColor || null;
                promoDate = promo.date;
                notes = promo.notes || null;
            }

            const club = clubId
                ? await AppDataSource.getRepository(Club).findOne({ where: { id: clubId } })
                : null;

            const dateStr = String(promoDate).split('T')[0];
            const year = dateStr.slice(0, 4) || String(new Date().getFullYear());
            const cleanRef = promoId.replace('initial-', '').replace(/-/g, '').slice(0, 8).toUpperCase();
            const folio = `TKD-${year}-${cleanRef}`;
            const hash = crypto
                .createHash('sha256')
                .update(`${promoId}|${studentId}|${toBeltName}|${dateStr}|${clubId}`)
                .digest('hex')
                .slice(0, 16)
                .toUpperCase();

            return res.json({
                success: true,
                data: {
                    valid: true,
                    id: promoId,
                    folio,
                    hash,
                    studentName,
                    fromBelt: fromBeltName,
                    toBelt: toBeltName,
                    toBeltColor,
                    toBeltSecondaryColor,
                    date: promoDate,
                    notes,
                    clubName: club?.name || 'KORYO TAEKWONDO CLUB',
                    clubLogo: club?.logoUrl || null,
                    clubAddress: club?.address || null,
                    clubPhone: club?.phone || null,
                    clubEmail: club?.email || null,
                }
            });
        } catch (error) {
            console.error('Error in verifyPromotion:', error);
            return res.status(500).json({ success: false, message: 'Error verificando certificado' });
        }
    }

    async createPromotion(req: Request, res: Response) {
        try {
            const clubId = (req.user as any).clubId;
            const { studentId, toBeltName, date, notes } = req.body;

            const studentRepo = AppDataSource.getRepository(Student);
            const student = await studentRepo.findOne({ where: { id: studentId as string, clubId } });
            if (!student) return res.status(404).json({ success: false, message: 'Student not found' });

            const beltRepo = AppDataSource.getRepository(Belt);
            
            // Auto-create fromBelt if it doesn't exist (based on current student belt)
            let fromBelt = null;
            if (student.beltLevel) {
                fromBelt = await beltRepo.findOne({ where: { name: student.beltLevel, clubId } });
                if (!fromBelt) {
                    fromBelt = new Belt();
                    fromBelt.name = student.beltLevel;
                    fromBelt.clubId = clubId;
                    fromBelt.order = 1; // Default order
                    fromBelt = await beltRepo.save(fromBelt);
                }
            }

            // Auto-create toBelt if it doesn't exist
            let toBelt = await beltRepo.findOne({ where: { name: toBeltName, clubId } });
            if (!toBelt) {
                toBelt = new Belt();
                toBelt.name = toBeltName;
                toBelt.clubId = clubId;
                toBelt.order = (fromBelt?.order || 1) + 1; // Simple order increment
                toBelt = await beltRepo.save(toBelt);
            }

            const promotion = new BeltPromotion();
            promotion.clubId = clubId;
            promotion.studentId = studentId;
            if (fromBelt) promotion.fromBeltId = fromBelt.id;
            promotion.toBeltId = toBelt.id;
            promotion.date = new Date(date);
            promotion.notes = notes;

            await AppDataSource.getRepository(BeltPromotion).save(promotion);

            // Update student's current belt level
            student.beltLevel = toBeltName;
            await studentRepo.save(student);
            
            return res.status(201).json({ success: true, data: promotion });
        } catch (error) {
            console.error('Error in createPromotion:', error);
            return res.status(500).json({ success: false, message: 'Server error' });
        }
    }

    // --- EXAMS ---
    async getExams(req: Request, res: Response) {
        try {
            const user = req.user as any;
            const clubId = user.clubId;
            let effectiveStudentId = req.query.studentId as string | undefined;

            if (user.role === UserRole.STUDENT_PARENT) {
                const ownStudent = await AppDataSource.getRepository(Student).findOne({
                    where: { userId: user.userId, clubId }
                });
                if (!ownStudent) return res.json({ success: true, data: [] });
                effectiveStudentId = ownStudent.id;
            }
            
            const query = AppDataSource.getRepository(Exam).createQueryBuilder('exam')
                .leftJoinAndSelect('exam.targetBelt', 'targetBelt')
                .leftJoinAndSelect('exam.student', 'student')
                .leftJoinAndSelect('student.user', 'studentUser')
                .where('exam.clubId = :clubId', { clubId })
                .orderBy('exam.date', 'DESC');

            if (effectiveStudentId) {
                query.andWhere('exam.studentId = :studentId', { studentId: effectiveStudentId });
            }

            const exams = await query.getMany();
            return res.json({ success: true, data: exams });
        } catch (error) {
            console.error('Error in getExams:', error);
            return res.status(500).json({ success: false, message: 'Server error' });
        }
    }

    async createExam(req: Request, res: Response) {
        try {
            const clubId = (req.user as any).clubId;
            const { studentId, targetBeltId, date, status, score, evaluator, notes } = req.body;

            const student = await AppDataSource.getRepository(Student).findOne({ where: { id: studentId, clubId } });
            if (!student) return res.status(404).json({ success: false, message: 'Student not found in club' });

            const targetBelt = await AppDataSource.getRepository(Belt).findOne({ where: { id: targetBeltId, clubId } });
            if (!targetBelt) return res.status(404).json({ success: false, message: 'Target belt not found in club' });

            const exam = new Exam();
            exam.clubId = clubId;
            exam.studentId = studentId;
            exam.targetBeltId = targetBeltId;
            exam.date = new Date(date);
            if (status) exam.status = status;
            exam.score = score;
            exam.evaluator = evaluator;
            exam.notes = notes;

            await AppDataSource.getRepository(Exam).save(exam);
            
            return res.status(201).json({ success: true, data: exam });
        } catch (error) {
            console.error('Error in createExam:', error);
            return res.status(500).json({ success: false, message: 'Server error' });
        }
    }

    async getExamById(req: Request, res: Response) {
        try {
            const clubId = (req.user as any).clubId;
            const id = req.params.id as string;
            const exam = await AppDataSource.getRepository(Exam).findOne({
                where: { id, clubId },
                relations: ['targetBelt', 'student', 'student.user']
            });
            if (!exam) return res.status(404).json({ success: false, message: 'Exam not found' });
            return res.json({ success: true, data: exam });
        } catch (error) {
            console.error('Error in getExamById:', error);
            return res.status(500).json({ success: false, message: 'Server error' });
        }
    }

    async updateExam(req: Request, res: Response) {
        try {
            const clubId = (req.user as any).clubId;
            const id = req.params.id as string;
            const { status, score, evaluator, notes, date, targetBeltId } = req.body;

            const examRepo = AppDataSource.getRepository(Exam);
            const exam = await examRepo.findOne({ where: { id, clubId } });
            if (!exam) return res.status(404).json({ success: false, message: 'Exam not found' });

            if (status !== undefined) exam.status = status;
            if (score !== undefined) exam.score = Number(score);
            if (evaluator !== undefined) exam.evaluator = evaluator;
            if (notes !== undefined) exam.notes = notes;
            if (date !== undefined) exam.date = new Date(date);
            if (targetBeltId !== undefined) exam.targetBeltId = targetBeltId;

            const updated = await examRepo.save(exam);
            return res.json({ success: true, data: updated });
        } catch (error) {
            console.error('Error in updateExam:', error);
            return res.status(500).json({ success: false, message: 'Server error' });
        }
    }

    async deleteExam(req: Request, res: Response) {
        try {
            const clubId = (req.user as any).clubId;
            const id = req.params.id as string;
            const examRepo = AppDataSource.getRepository(Exam);
            const exam = await examRepo.findOne({ where: { id, clubId } });
            if (!exam) return res.status(404).json({ success: false, message: 'Exam not found' });

            await examRepo.remove(exam);
            return res.json({ success: true, message: 'Exam deleted' });
        } catch (error) {
            console.error('Error in deleteExam:', error);
            return res.status(500).json({ success: false, message: 'Server error' });
        }
    }

    // --- MEMBERSHIP PLANS ---
    async getMembershipPlans(req: Request, res: Response) {
        try {
            const clubId = (req.user as any).clubId;
            const plans = await AppDataSource.getRepository(MembershipPlan).find({ 
                where: { clubId, isActive: true },
                order: { price: 'ASC' }
            });
            return res.json({ success: true, data: plans });
        } catch (error) {
            console.error('Error in getMembershipPlans:', error);
            return res.status(500).json({ success: false, message: 'Server error' });
        }
    }

    async createMembershipPlan(req: Request, res: Response) {
        try {
            const clubId = (req.user as any).clubId;
            const { name, price, billingCycle, benefits } = req.body;
            
            const plan = new MembershipPlan();
            plan.clubId = clubId;
            plan.name = name;
            plan.price = price;
            plan.billingCycle = billingCycle || 'Mensual';
            plan.benefits = benefits || [];
            
            await AppDataSource.getRepository(MembershipPlan).save(plan);
            return res.status(201).json({ success: true, data: plan });
        } catch (error) {
            console.error('Error in createMembershipPlan:', error);
            return res.status(500).json({ success: false, message: 'Server error' });
        }
    }

    async updateMembershipPlan(req: Request, res: Response) {
        try {
            const clubId = (req.user as any).clubId;
            const { id } = req.params;
            const { name, price, billingCycle, benefits } = req.body;

            const repo = AppDataSource.getRepository(MembershipPlan);
            const plan = await repo.findOne({ where: { id: id as string, clubId } });
            
            if (!plan) return res.status(404).json({ success: false, message: 'Plan not found' });

            if (name) plan.name = name;
            if (price !== undefined) plan.price = price;
            if (billingCycle) plan.billingCycle = billingCycle;
            if (benefits) plan.benefits = benefits;

            await repo.save(plan);
            return res.json({ success: true, data: plan });
        } catch (error) {
            console.error('Error in updateMembershipPlan:', error);
            return res.status(500).json({ success: false, message: 'Server error' });
        }
    }

    async deleteMembershipPlan(req: Request, res: Response) {
        try {
            const clubId = (req.user as any).clubId;
            const { id } = req.params;

            const repo = AppDataSource.getRepository(MembershipPlan);
            const plan = await repo.findOne({ where: { id: id as string, clubId } });
            
            if (!plan) return res.status(404).json({ success: false, message: 'Plan not found' });

            // Soft delete by setting isActive to false
            plan.isActive = false;
            await repo.save(plan);
            
            return res.json({ success: true, message: 'Plan deleted logically' });
        } catch (error) {
            console.error('Error in deleteMembershipPlan:', error);
            return res.status(500).json({ success: false, message: 'Server error' });
        }
    }

    // --- STUDENT MEMBERSHIPS ---
    async getStudentMemberships(req: Request, res: Response) {
        try {
            const user = req.user as any;
            const clubId = user.clubId;
            let effectiveStudentId = req.query.studentId as string | undefined;

            if (user.role === UserRole.STUDENT_PARENT) {
                const ownStudent = await AppDataSource.getRepository(Student).findOne({
                    where: { userId: user.userId, clubId }
                });
                if (!ownStudent) return res.json({ success: true, data: [] });
                effectiveStudentId = ownStudent.id;
            }
            
            if (!effectiveStudentId) {
                return res.status(400).json({ success: false, message: 'studentId is required' });
            }

            const memberships = await AppDataSource.getRepository(StudentMembership).find({
                where: { studentId: effectiveStudentId, clubId },
                relations: ['plan'],
                order: { startDate: 'DESC' }
            });
            
            return res.json({ success: true, data: memberships });
        } catch (error) {
            console.error('Error in getStudentMemberships:', error);
            return res.status(500).json({ success: false, message: 'Server error' });
        }
    }

    async assignStudentMembership(req: Request, res: Response) {
        try {
            const clubId = (req.user as any).clubId;
            const { studentId, planId, startDate, endDate } = req.body;

            const student = await AppDataSource.getRepository(Student).findOne({ where: { id: studentId, clubId } });
            if (!student) return res.status(404).json({ success: false, message: 'Student not found in club' });

            const plan = await AppDataSource.getRepository(MembershipPlan).findOne({ where: { id: planId, clubId } });
            if (!plan) return res.status(404).json({ success: false, message: 'Membership plan not found in club' });

            const repo = AppDataSource.getRepository(StudentMembership);
            
            // Mark all active memberships as FINISHED
            await repo.update(
                { studentId, clubId, status: 'ACTIVO' },
                { status: 'FINALIZADO', endDate: new Date() }
            );

            // Create new membership
            const membership = new StudentMembership();
            membership.clubId = clubId;
            membership.studentId = studentId;
            membership.planId = planId;
            membership.startDate = new Date(startDate || new Date());
            if (endDate) membership.endDate = new Date(endDate);
            membership.status = 'ACTIVO';

            await repo.save(membership);
            
            const savedMembership = await repo.findOne({ where: { id: membership.id }, relations: ['plan'] });
            return res.status(201).json({ success: true, data: savedMembership });
        } catch (error) {
            console.error('Error in assignStudentMembership:', error);
            return res.status(500).json({ success: false, message: 'Server error' });
        }
    }

    async updateStudentMembershipStatus(req: Request, res: Response) {
        try {
            const clubId = (req.user as any).clubId;
            const { id } = req.params;
            const { status } = req.body; // 'PAUSADO', 'ACTIVO', 'FINALIZADO'

            const repo = AppDataSource.getRepository(StudentMembership);
            const membership = await repo.findOne({ where: { id: id as string, clubId } });
            
            if (!membership) return res.status(404).json({ success: false, message: 'Membership not found' });

            membership.status = status;
            await repo.save(membership);
            
            return res.json({ success: true, data: membership });
        } catch (error) {
            console.error('Error in updateStudentMembershipStatus:', error);
            return res.status(500).json({ success: false, message: 'Server error' });
        }
    }

    // --- INSTRUCTORS ---
    async getInstructors(req: Request, res: Response) {
        try {
            const clubId = (req.user as any).clubId;
            const { Instructor } = require('../../entities/instructor.entity');
            const instructors = await AppDataSource.getRepository(Instructor).find({ 
                where: { clubId },
                order: { createdAt: 'DESC' }
            });
            return res.json({ success: true, data: instructors });
        } catch (error) {
            console.error('Error in getInstructors:', error);
            return res.status(500).json({ success: false, message: 'Server error' });
        }
    }

    async createInstructor(req: Request, res: Response) {
        try {
            const clubId = (req.user as any).clubId;
            const { name, degree, photo, status } = req.body;
            const { Instructor } = require('../../entities/instructor.entity');
            
            const instructor = new Instructor();
            instructor.clubId = clubId;
            instructor.name = name;
            instructor.degree = degree || '';
            instructor.photo = photo || '';
            instructor.status = status || 'Activo';
            
            await AppDataSource.getRepository(Instructor).save(instructor);
            return res.status(201).json({ success: true, data: instructor });
        } catch (error) {
            console.error('Error in createInstructor:', error);
            return res.status(500).json({ success: false, message: 'Server error' });
        }
    }

    async updateInstructor(req: Request, res: Response) {
        try {
            const clubId = (req.user as any).clubId;
            const { id } = req.params;
            const { name, degree, photo, status } = req.body;
            const { Instructor } = require('../../entities/instructor.entity');

            const repo = AppDataSource.getRepository(Instructor);
            const instructor = await repo.findOne({ where: { id: id as string, clubId } });
            
            if (!instructor) return res.status(404).json({ success: false, message: 'Instructor not found' });

            if (name) instructor.name = name;
            if (degree !== undefined) instructor.degree = degree;
            if (photo !== undefined) instructor.photo = photo;
            if (status) instructor.status = status;

            await repo.save(instructor);
            return res.json({ success: true, data: instructor });
        } catch (error) {
            console.error('Error in updateInstructor:', error);
            return res.status(500).json({ success: false, message: 'Server error' });
        }
    }

    async deleteInstructor(req: Request, res: Response) {
        try {
            const clubId = (req.user as any).clubId;
            const { id } = req.params;
            const { Instructor } = require('../../entities/instructor.entity');

            const repo = AppDataSource.getRepository(Instructor);
            const instructor = await repo.findOne({ where: { id: id as string, clubId } });
            
            if (!instructor) return res.status(404).json({ success: false, message: 'Instructor not found' });

            await repo.softRemove(instructor);
            
            return res.json({ success: true, message: 'Instructor deleted' });
        } catch (error) {
            console.error('Error in deleteInstructor:', error);
            return res.status(500).json({ success: false, message: 'Server error' });
        }
    }
}

