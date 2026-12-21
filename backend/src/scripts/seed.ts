import 'reflect-metadata';
import bcrypt from 'bcrypt';
import { AppDataSource } from '../config/database.config';
import { Club, PlanType } from '../entities/club.entity';
import { User, UserRole } from '../entities/user.entity';
import { Student, StudentStatus } from '../entities/student.entity';
import { Belt } from '../entities/belt.entity';
import { Product } from '../entities/product.entity';
import { Course } from '../entities/course.entity';

async function seed() {
    try {
        console.log('🌱 Iniciando Seed...');
        await AppDataSource.initialize();
        console.log('✅ Base de datos conectada.');

        const clubRepo = AppDataSource.getRepository(Club);
        const userRepo = AppDataSource.getRepository(User);
        const studentRepo = AppDataSource.getRepository(Student);
        const beltRepo = AppDataSource.getRepository(Belt);
        const productRepo = AppDataSource.getRepository(Product);
        const courseRepo = AppDataSource.getRepository(Course);

        // Common password for all demo users
        const hashedPassword = await bcrypt.hash('AdminPassword123!', 12);

        // 1. Create Demo Club
        console.log('🏢 Creando Club Demo...');
        let club = await clubRepo.findOne({ where: { name: 'Taekwondo Demo Club' } });
        if (!club) {
            club = clubRepo.create({
                name: 'Taekwondo Demo Club',
                email: 'contacto@tkddemo.com',
                phone: '+52 55 1234 5678',
                address: 'Calle Marcial 123, Ciudad de México',
                planType: PlanType.ELITE,
                isActive: true
            });
            await clubRepo.save(club);
        }


        // 3. Create Club Owner
        console.log('👤 Creando Dueño de Club...');
        let owner = await userRepo.findOne({ where: { email: 'owner@tkddemo.com' } });
        if (!owner) {
            owner = userRepo.create({
                email: 'owner@tkddemo.com',
                password: hashedPassword,
                firstName: 'Juan',
                lastName: 'Dueño',
                role: UserRole.CLUB_OWNER,
                club: club,
                clubId: club.id, // Explicit ID
                isVerified: true
            });
        } else {
            owner.password = hashedPassword;
            owner.club = club; // Ensure club is linked if it was not before or changed
            owner.clubId = club.id; // Explicit ID
        }
        await userRepo.save(owner);

        // 4. Create Belts
        console.log('🥋 Creando Cinturones...');
        const beltNames = ['Blanco', 'Amarillo', 'Verde', 'Azul', 'Rojo', 'Negro'];
        for (let i = 0; i < beltNames.length; i++) {
            const beltName = beltNames[i];
            const existingBelt = await beltRepo.findOne({ where: { name: beltName, clubId: club.id } });
            if (!existingBelt) {
                await beltRepo.save(beltRepo.create({
                    name: beltName,
                    order: i + 1,
                    club: club,
                    clubId: club.id // Explicit ID
                }));
            }
        }

        // 5. Create Students (and their Parent Users)
        console.log('student Creando Alumnos...');
        for (let i = 1; i <= 5; i++) {
            const studentEmail = `alumno${i}@tkddemo.com`;
            let studentUser = await userRepo.findOne({ where: { email: studentEmail } });

            if (!studentUser) {
                studentUser = userRepo.create({
                    email: studentEmail,
                    password: hashedPassword,
                    firstName: `Alumno ${i}`,
                    lastName: 'Demo',
                    role: UserRole.STUDENT_PARENT,
                    club: club,
                    clubId: club.id, // Explicit ID
                    isVerified: true
                });
            } else {
                studentUser.password = hashedPassword;
            }
            await userRepo.save(studentUser);

            let student = await studentRepo.findOne({ where: { userId: studentUser.id } });
            if (!student) {
                student = studentRepo.create({
                    user: studentUser,
                    userId: studentUser.id, // Explicit ID
                    club: club,
                    clubId: club.id, // Explicit ID
                    beltLevel: 'Blanco',
                    joinDate: new Date(),
                    status: StudentStatus.ACTIVE,
                    points: Math.floor(Math.random() * 100)
                });
                await studentRepo.save(student);
            }
        }

        // 6. Create Demo Products
        console.log('🛒 Creando Productos Demo...');
        const products = [
            { name: 'Dobok Básico', price: 800, category: 'Uniforme' },
            { name: 'Guantes de Sparring', price: 450, category: 'Equipo' },
            { name: 'Espinilleras', price: 400, category: 'Equipo' }
        ];

        for (const p of products) {
            const exists = await productRepo.findOne({ where: { name: p.name, clubId: club.id } });
            if (!exists) {
                await productRepo.save(productRepo.create({
                    ...p,
                    club: club,
                    clubId: club.id, // Explicit ID
                    stock: 20,
                    isExclusive: false
                }));
            }
        }

        // 7. Create Demo Course
        console.log('📚 Creando Curso Demo...');
        const courseExists = await courseRepo.findOne({ where: { title: 'Curso de Defensa Personal', clubId: club.id } });
        if (!courseExists) {
            await courseRepo.save(courseRepo.create({
                title: 'Curso de Defensa Personal',
                description: 'Aprende las bases de la defensa personal.',
                beltRequired: 'Blanco',
                price: 0,
                isFree: true,
                club: club,
                clubId: club.id // Explicit ID
            }));
        }

        console.log('✅ Seed completado exitosamente.');
        process.exit(0);
    } catch (error) {
        console.error('❌ Error en Seed:', error);
        process.exit(1);
    }
}

seed();
