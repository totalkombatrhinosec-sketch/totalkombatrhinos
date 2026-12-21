
import 'reflect-metadata';
import { AppDataSource } from '../config/database.config';
import { User } from '../entities/user.entity';
import { Student } from '../entities/student.entity';
import { Club } from '../entities/club.entity';
import { Belt } from '../entities/belt.entity';
import { Course } from '../entities/course.entity';

async function debugCourses() {
    try {
        await AppDataSource.initialize();
        const userRepo = AppDataSource.getRepository(User);
        const studentRepo = AppDataSource.getRepository(Student);
        const beltRepo = AppDataSource.getRepository(Belt);
        const courseRepo = AppDataSource.getRepository(Course);

        // 1. Find User
        const user = await userRepo.findOne({
            where: { firstName: 'Alumno 1' },
            relations: ['club']
        });

        if (!user) {
            console.error('❌ User "Alumno 1" not found');
            process.exit(1);
        }

        console.log(`👤 User: ${user.firstName} (ID: ${user.id})`);
        console.log(`   Club: ${user.club?.name} (ID: ${user.clubId})`);

        // 2. Find Student Record
        const student = await studentRepo.findOne({
            where: { userId: user.id } // Removed clubId check to see if it exists at all
        });

        if (!student) {
            console.error('❌ Student record NOT found for this user!');
        } else {
            console.log(`🎓 Student Record Found:`);
            console.log(`   ID: ${student.id}`);
            console.log(`   ClubID: ${student.clubId}`);
            console.log(`   Belt: ${student.beltLevel}`);

            if (student.clubId !== user.clubId) {
                console.warn('⚠️ MISMATCH: Student clubId does not match User clubId!');
            }
        }

        // 3. Check Belts for Club
        const belts = await beltRepo.find({ where: { clubId: user.clubId } });
        console.log(`🥋 Belts for club: ${belts.length}`);
        belts.forEach(b => console.log(`   - ${b.name} (Order: ${b.order})`));

        // 4. Check Courses for Club
        const courses = await courseRepo.find({ where: { clubId: user.clubId } });
        console.log(`📚 Courses for club: ${courses.length}`);
        courses.forEach(c => console.log(`   - ${c.title} (Belt Req: ${c.beltRequired || 'None'})`));

        process.exit(0);
    } catch (error) {
        console.error('Error:', error);
        process.exit(1);
    }
}

debugCourses();
