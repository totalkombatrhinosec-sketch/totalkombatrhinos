
import 'reflect-metadata';
import { AppDataSource } from '../config/database.config';
import { User } from '../entities/user.entity';
import { Student } from '../entities/student.entity';
import { Payment, PaymentStatus } from '../entities/payment.entity';
import { addDays, subDays, subMonths } from 'date-fns';

async function seedPayments() {
    try {
        await AppDataSource.initialize();
        const userRepo = AppDataSource.getRepository(User);
        const studentRepo = AppDataSource.getRepository(Student);
        const paymentRepo = AppDataSource.getRepository(Payment);

        console.log('🏁 Starting Payment Seeding for Alumno 1...');

        // 1. Find User
        const user = await userRepo.findOne({ where: { firstName: 'Alumno 1' }, relations: ['club'] });
        if (!user) {
            console.error('❌ User "Alumno 1" not found.');
            process.exit(1);
        }

        // 2. Find Student Record
        const student = await studentRepo.findOne({ where: { userId: user.id } });
        if (!student) {
            console.error('❌ Student record not found for Alumno 1.');
            process.exit(1);
        }

        const clubId = user.clubId;
        console.log(`✅ Using ClubID: ${clubId} for StudentID: ${student.id}`);

        // 3. Create Sample Payments
        const paymentsData = [
            {
                amount: 800.00,
                dueDate: subMonths(new Date(), 2),
                status: PaymentStatus.PAID,
                paidAt: subMonths(new Date(), 2),
                pointsEarned: 10
            },
            {
                amount: 800.00,
                dueDate: subMonths(new Date(), 1),
                status: PaymentStatus.PAID,
                paidAt: subMonths(new Date(), 1),
                pointsEarned: 10
            },
            {
                amount: 800.00,
                dueDate: addDays(new Date(), 5), // Due in 5 days
                status: PaymentStatus.PENDING,
                pointsEarned: 0
            },
            { // Exam fee
                amount: 450.00,
                dueDate: addDays(new Date(), 15),
                status: PaymentStatus.PENDING,
                pointsEarned: 0
            }
        ];

        for (const p of paymentsData) {
            const exists = await paymentRepo.findOne({
                where: {
                    studentId: student.id,
                    amount: p.amount,
                    status: p.status
                }
            });

            if (!exists) {
                const payment = paymentRepo.create({
                    studentId: student.id,
                    clubId: clubId!, // Assert non-null as we checked it
                    amount: p.amount,
                    dueDate: p.dueDate,
                    status: p.status,
                    paidAt: p.paidAt,
                    pointsEarned: p.pointsEarned
                } as any);
                await paymentRepo.save(payment);
                console.log(`💰 Created payment: $${p.amount} (${p.status})`);
            }
        }

        console.log('✨ Payment Seed Complete!');
        process.exit(0);

    } catch (error) {
        console.error('❌ Error seeding payments:', error);
        process.exit(1);
    }
}

seedPayments();
