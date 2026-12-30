
import { AppDataSource } from '../../config/database.config';
import { Payment, PaymentStatus } from '../../entities/payment.entity';
import { PointsService } from '../points/points.service';
import { PointTransactionType } from '../../entities/point-transaction.entity';
import { CreatePaymentDto } from './payments.dto';
import { AppError } from '../../utils/app-error';
import { LessThan } from 'typeorm';

export class PaymentsService {
    private paymentRepo = AppDataSource.getRepository(Payment);
    private pointsService = new PointsService();

    async create(data: CreatePaymentDto, clubId: string): Promise<Payment> {
        // Optional: Check if duplicate payment for same month/period exists?
        // Skipped for now to allow ad-hoc payments.

        const payment = this.paymentRepo.create({
            studentId: data.studentId,
            clubId,
            amount: data.amount,
            passThroughAmount: data.passThroughAmount ?? 0,
            concept: data.concept || 'Mensualidad',
            category: data.category || 'MEMBERSHIP',
            dueDate: new Date(data.dueDate),
            status: PaymentStatus.PENDING,
            pointsEarned: 0
        });

        return await this.paymentRepo.save(payment);
    }

    async findAllForUser(userId: string, clubId: string, page: number = 1, limit: number = 10, status?: PaymentStatus) {
        // Resolve student
        const student = await AppDataSource.getRepository('Student').findOne({ where: { userId, clubId } });

        if (!student) {
            // If user is not yet linked as student (odd edge case), return empty
            return {
                data: [],
                pagination: {
                    currentPage: page,
                    totalPages: 0,
                    totalItems: 0
                }
            };
        }

        // Reuse findAll logic but strict with studentId
        // Casting student to any to access id if type inference fails, but student is typed.
        return this.findAll(clubId, page, limit, (student as any).id, status);
    }

    async markAsPaid(id: string, clubId: string, method?: string): Promise<Payment> {
        const payment = await this.paymentRepo.findOne({ where: { id, clubId } });
        if (!payment) throw new AppError('Payment not found', 404);

        if (payment.status === PaymentStatus.PAID) {
            throw new AppError('Payment is already marked as paid', 400);
        }

        const now = new Date();
        const isOnTime = now <= payment.dueDate;

        // Points logic
        const points = isOnTime ? 10 : 0; // Configurable: 10 points for on-time payment

        // Transaction to ensure atomicity
        return await AppDataSource.transaction(async (manager) => {
            payment.status = PaymentStatus.PAID;
            payment.paidAt = now;
            payment.pointsEarned = points;
            if (method) {
                payment.method = method;
            }

            const savedPayment = await manager.save(payment);

            if (points > 0) {
                await this.pointsService.addPoints(
                    payment.studentId,
                    clubId,
                    PointTransactionType.PAYMENT,
                    points,
                    manager
                );
            }

            return savedPayment;
        });
    }

    async findAll(clubId: string, page: number = 1, limit: number = 10, studentId?: string, status?: PaymentStatus) {
        const query = this.paymentRepo.createQueryBuilder('payment')
            .leftJoinAndSelect('payment.student', 'student')
            .leftJoinAndSelect('student.user', 'user')
            .where('payment.clubId = :clubId', { clubId });

        if (studentId) {
            query.andWhere('payment.studentId = :studentId', { studentId });
        }

        if (status) {
            query.andWhere('payment.status = :status', { status });
        }

        const [data, total] = await query
            .orderBy('payment.dueDate', 'DESC')
            .skip((page - 1) * limit)
            .take(limit)
            .getManyAndCount();

        return {
            data,
            pagination: {
                currentPage: page,
                totalPages: Math.ceil(total / limit),
                totalItems: total,
            },
        };
    }

    async findOverdue(clubId: string, page: number = 1, limit: number = 10) {
        const now = new Date();
        const [data, total] = await this.paymentRepo.findAndCount({
            where: {
                clubId,
                status: PaymentStatus.PENDING,
                dueDate: LessThan(now)
            },
            relations: ['student', 'student.user'],
            order: { dueDate: 'ASC' },
            skip: (page - 1) * limit,
            take: limit
        });

        return {
            data,
            pagination: {
                currentPage: page,
                totalPages: Math.ceil(total / limit),
                totalItems: total,
            },
        };
    }
}
