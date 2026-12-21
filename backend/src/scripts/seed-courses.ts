
import 'reflect-metadata';
import { AppDataSource } from '../config/database.config';
import { User } from '../entities/user.entity';
import { Student, StudentStatus } from '../entities/student.entity';
import { Club, PlanType } from '../entities/club.entity';
import { Belt } from '../entities/belt.entity';
import { Course } from '../entities/course.entity';

async function seedCourses() {
    try {
        await AppDataSource.initialize();
        const userRepo = AppDataSource.getRepository(User);
        const studentRepo = AppDataSource.getRepository(Student);
        const clubRepo = AppDataSource.getRepository(Club);
        const beltRepo = AppDataSource.getRepository(Belt);
        const courseRepo = AppDataSource.getRepository(Course);

        console.log('🏁 Starting Course Seeding...');

        // 1. Find Club
        let club: Club | null = await clubRepo.findOne({ where: { email: 'contacto@tkddemo.com' } });

        if (!club) {
            console.log('⚠️ Demo Club not found by email, trying fuzzy search...');
            const clubs = await clubRepo.find();
            const found = clubs.find(c => c.name.includes('Demo'));
            if (found) club = found;
        }

        if (!club) {
            console.error('❌ Club "Taekwondo Demo Club" not found. Run seed-products first.');
            process.exit(1);
        }

        // Assert club is defined for TS
        const targetClub = club as Club;
        console.log(`✅ Club Found: ${targetClub.name}`);

        // Ensure ELITE plan
        if (targetClub.planType !== PlanType.ELITE) {
            targetClub.planType = PlanType.ELITE;
            await clubRepo.save(targetClub);
            console.log('🚀 Upgraded Club to ELITE');
        }

        // 2. Find User (Alumno 1)
        const user = await userRepo.findOne({ where: { firstName: 'Alumno 1' } });
        if (!user) {
            console.error('❌ User "Alumno 1" not found.');
            process.exit(1);
        }
        console.log(`✅ User Found: ${user.firstName}`);

        // Update user clubId if mismatch
        if (user.clubId !== targetClub.id) {
            user.clubId = targetClub.id;
            await userRepo.save(user);
            console.log('🔗 Linked User to Club');
        }

        // 3. Ensure Student Record
        let student = await studentRepo.findOne({ where: { userId: user.id } });
        if (!student) {
            console.log('🎓 Creating Student Record...');
            const newStudent = studentRepo.create({
                userId: user.id,
                clubId: targetClub.id,
                beltLevel: 'Blanco',
                points: 0,
                joinDate: new Date(),
                status: StudentStatus.ACTIVE,
                user: user
            });
            await studentRepo.save(newStudent);
            student = newStudent;
        } else {
            console.log(`✅ Student Record Exists (Belt: ${student.beltLevel})`);
            if (student.clubId !== targetClub.id) {
                student.clubId = targetClub.id;
                await studentRepo.save(student);
                console.log('🔗 Fixed Student Club Logic');
            }
        }

        // 4. Ensure Belts
        const standardBelts = [
            { name: 'Blanco', order: 1 },
            { name: 'Amarillo', order: 2 },
            { name: 'Verde', order: 3 },
            { name: 'Azul', order: 4 },
            { name: 'Rojo', order: 5 },
            { name: 'Negro', order: 6 }
        ];

        for (const b of standardBelts) {
            const exists = await beltRepo.findOne({ where: { name: b.name, clubId: targetClub.id } });
            if (!exists) {
                await beltRepo.save(beltRepo.create({ ...b, clubId: targetClub.id }));
            }
        }
        console.log('🥋 Belts verified/created.');

        // 5. Create Courses
        const coursesData = [
            {
                title: 'Fundamentos de Taekwondo',
                description: 'Aprende las posiciones básicas, golpes y defensas del cinturón blanco.',
                beltRequired: 'Blanco',
                price: 0,
                isFree: true,
                isActive: true
            },
            {
                title: 'Poomsae Taegeuk Il Jang',
                description: 'La primera forma requerida para avanzar a cinturón amarillo.',
                beltRequired: 'Blanco',
                price: 0,
                isFree: true,
                isActive: true
            },
            {
                title: 'Técnicas de Pateo Avanzado',
                description: 'Mejora tu velocidad y potencia en Dolyo Chagui y Yop Chagui.',
                beltRequired: 'Amarillo',
                price: 25.00,
                isFree: false,
                isActive: true
            },
            {
                title: 'Combate Competitivo (Sparring)',
                description: 'Estrategias y reglamentación para competencia oficial WT.',
                beltRequired: 'Verde',
                price: 50.00,
                isFree: false,
                isActive: true
            },
            {
                title: 'Defensa Personal Real',
                description: 'Aplicación de técnicas de Taekwondo en situaciones de riesgo.',
                beltRequired: 'Azul',
                price: 40.00,
                isFree: false,
                isActive: true
            },
            {
                title: 'Masterclass: Cinta Negra',
                description: 'Curso exclusivo para candidatos a Dan.',
                beltRequired: 'Rojo',
                price: 100.00,
                isFree: false,
                isActive: true
            }
        ];

        let createdCount = 0;
        for (const c of coursesData) {
            const exists = await courseRepo.findOne({ where: { title: c.title, clubId: targetClub.id } });
            if (!exists) {
                const newCourse = courseRepo.create({
                    ...c,
                    clubId: targetClub.id
                });
                await courseRepo.save(newCourse);
                createdCount++;
            }
        }

        console.log(`📚 Created ${createdCount} new courses.`);
        console.log('✨ Seed Complete!');
        process.exit(0);

    } catch (error) {
        console.error('❌ Error seeding courses:', error);
        process.exit(1);
    }
}

seedCourses();
