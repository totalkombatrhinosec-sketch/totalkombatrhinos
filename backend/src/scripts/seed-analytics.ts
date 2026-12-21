
import 'reflect-metadata';
import bcrypt from 'bcrypt';
import { AppDataSource } from '../config/database.config';
import { Club, PlanType } from '../entities/club.entity';
import { User, UserRole } from '../entities/user.entity';
import { Student, StudentStatus } from '../entities/student.entity';
import { Attendance, AttendanceStatus } from '../entities/attendance.entity';
import { Payment, PaymentStatus } from '../entities/payment.entity';
import { faker } from '@faker-js/faker'; // Should check if installed, if not fallback to random
import { subDays, subMonths, addDays } from 'date-fns';

// Simple random generators if faker is not available or too heavy to install just for this
const getRandomInt = (min: number, max: number) => Math.floor(Math.random() * (max - min + 1)) + min;
const getRandomElement = <T>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];
const beltLevels = ['Blanco', 'Amarillo', 'Verde', 'Azul', 'Rojo', 'Negro'];

async function seedAnalytics() {
    try {
        console.log('🚀 Iniciando Massive Seed para Analítica...');
        await AppDataSource.initialize();
        console.log('✅ BD Conectada');

        const clubRepo = AppDataSource.getRepository(Club);
        const userRepo = AppDataSource.getRepository(User);
        const studentRepo = AppDataSource.getRepository(Student);
        const attendanceRepo = AppDataSource.getRepository(Attendance);
        const paymentRepo = AppDataSource.getRepository(Payment);

        const password = await bcrypt.hash('Test1234!', 10);

        // 1. Create 5 Clubs
        const clubs: Club[] = [];
        console.log('🏢 Creando 5 Clubes...');

        for (let i = 1; i <= 5; i++) {
            const plan = i === 1 ? PlanType.BASIC : (i <= 3 ? PlanType.PRO : PlanType.ELITE);
            let club = await clubRepo.findOne({ where: { email: `club${i}@analytics.test` } });

            if (!club) {
                club = clubRepo.create({
                    name: `Club Analítica ${i} - ${plan}`,
                    email: `club${i}@analytics.test`,
                    phone: `550000000${i}`,
                    address: `Av. Testing ${i}`,
                    planType: plan,
                    isActive: true
                });
                await clubRepo.save(club);
            }
            clubs.push(club);

            // Create Owner for this club
            const ownerEmail = `owner${i}@analytics.test`;
            let owner = await userRepo.findOne({ where: { email: ownerEmail } });
            if (!owner) {
                owner = userRepo.create({
                    email: ownerEmail,
                    password,
                    firstName: `Owner ${i}`,
                    lastName: 'Test',
                    role: UserRole.CLUB_OWNER,
                    clubId: club.id,
                    // isVerified: true 
                });
                await userRepo.save(owner);
            }
        }

        // 2. Populate Club 1 (Main Test Club) with Heavy Data
        const mainClub = clubs[0];
        console.log(`👨‍🎓 Generando 50 Alumnos para ${mainClub.name}...`);

        const students: Student[] = [];

        for (let j = 1; j <= 50; j++) {
            const studentEmail = `student${j}_club1@analytics.test`;
            let user = await userRepo.findOne({ where: { email: studentEmail } });

            if (!user) {
                user = userRepo.create({
                    email: studentEmail,
                    password,
                    firstName: `Alumno${j}`,
                    lastName: `TestClub1`,
                    role: UserRole.STUDENT_PARENT,
                    clubId: mainClub.id
                });
                await userRepo.save(user);

                const joinDate = subMonths(new Date(), getRandomInt(1, 12));
                const student = studentRepo.create({
                    userId: user.id,
                    clubId: mainClub.id,
                    beltLevel: getRandomElement(beltLevels),
                    joinDate: joinDate,
                    birthDate: subMonths(new Date(), 12 * getRandomInt(5, 15)),
                    points: getRandomInt(0, 500),
                    status: Math.random() > 0.1 ? StudentStatus.ACTIVE : StudentStatus.INACTIVE
                });
                await studentRepo.save(student);
                students.push(student);
            } else {
                const existingStudent = await studentRepo.findOne({ where: { userId: user.id } });
                if (existingStudent) students.push(existingStudent);
            }
        }

        // 3. Generate Attendance & Payments
        console.log('📅 Generando Asistencias y Pagos...');
        const attendances: Attendance[] = [];
        const payments: Payment[] = [];

        const today = new Date();
        const threeMonthsAgo = subMonths(today, 3);

        for (const student of students) {
            if (student.status !== StudentStatus.ACTIVE) continue;

            // Attendance: Random 2-3 times per week for last 3 months
            let currentDate = new Date(threeMonthsAgo);
            while (currentDate <= today) {
                if (Math.random() > 0.6) { // 40% chance of attendance on any given day for simplicity in loop
                    attendances.push(attendanceRepo.create({
                        studentId: student.id,
                        clubId: mainClub.id,
                        date: new Date(currentDate),
                        status: AttendanceStatus.PRESENT,
                        pointsEarned: 10
                    }));
                }
                currentDate = addDays(currentDate, getRandomInt(1, 3));
            }

            // Payments: 1 per month
            for (let m = 0; m < 3; m++) {
                const dueDate = addDays(subMonths(today, m), 5); // Due date is 5th of each month backwards
                const isPaid = Math.random() > 0.2; // 80% paid
                const isLate = !isPaid && dueDate < today;

                payments.push(paymentRepo.create({
                    studentId: student.id,
                    clubId: mainClub.id,
                    amount: 800,
                    status: isPaid ? PaymentStatus.PAID : (isLate ? PaymentStatus.LATE : PaymentStatus.PENDING),
                    dueDate: dueDate,
                    paidAt: isPaid ? addDays(dueDate, getRandomInt(-2, 5)) : undefined
                }));
            }
        }

        // Bulk insert (chunks of 100 to be safe)
        console.log(`💾 Guardando ${attendances.length} registros de asistencia...`);
        await AppDataSource.createQueryBuilder().insert().into(Attendance).values(attendances).execute();

        console.log(`💰 Guardando ${payments.length} registros de pagos...`);
        await AppDataSource.createQueryBuilder().insert().into(Payment).values(payments).execute();

        console.log('✅ Seed Masivo Completado. Datos listos para probar dashboards.');
        process.exit(0);

    } catch (error) {
        console.error('❌ Error en Analytics Seed:', error);
        process.exit(1);
    }
}

seedAnalytics();
