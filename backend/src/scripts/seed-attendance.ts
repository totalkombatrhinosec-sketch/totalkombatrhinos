
import 'reflect-metadata';
import { AppDataSource } from '../config/database.config';
import { User } from '../entities/user.entity';
import { Student } from '../entities/student.entity';
import { Attendance, AttendanceStatus } from '../entities/attendance.entity';
import { subDays, startOfWeek, subWeeks, addDays } from 'date-fns';

async function seedAttendance() {
    try {
        await AppDataSource.initialize();
        const userRepo = AppDataSource.getRepository(User);
        const studentRepo = AppDataSource.getRepository(Student);
        const attendanceRepo = AppDataSource.getRepository(Attendance);

        console.log('🏁 Starting Attendance Seeding for Alumno 1...');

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

        const clubId = user.clubId!;
        console.log(`✅ Using ClubID: ${clubId} for StudentID: ${student.id}`);

        // 3. Generate Attendance Records
        // Pattern: Mon, Wed, Fri classes for the last 4 weeks
        const attendanceDates: Date[] = [];
        const today = new Date();
        const startOfCurrentWeek = startOfWeek(today, { weekStartsOn: 1 }); // Monday

        for (let i = 0; i < 4; i++) { // Last 4 weeks
            const monday = subWeeks(startOfCurrentWeek, i);
            const wednesday = addDays(monday, 2);
            const friday = addDays(monday, 4);

            // Skip future dates if any
            if (monday <= today) attendanceDates.push(monday);
            if (wednesday <= today) attendanceDates.push(wednesday);
            if (friday <= today) attendanceDates.push(friday);
        }

        let createdCount = 0;

        for (const date of attendanceDates) {
            // Check existence
            const exists = await attendanceRepo.findOne({
                where: {
                    studentId: student.id,
                    date: date as any
                }
            });

            if (!exists) {
                // Randomly decide specific status for demo variation, mostly PRESENT
                let status = AttendanceStatus.PRESENT;
                let points = 5;

                // Simulate one ABSENT
                if (Math.random() > 0.9) {
                    status = AttendanceStatus.ABSENT;
                    points = 0;
                }

                const attendance = attendanceRepo.create({
                    studentId: student.id,
                    clubId: clubId,
                    date: date,
                    status: status,
                    pointsEarned: points
                });

                await attendanceRepo.save(attendance);
                createdCount++;
            }
        }

        console.log(`✅ Created/Verified ${createdCount} attendance records.`);
        console.log('✨ Attendance Seed Complete!');
        process.exit(0);

    } catch (error) {
        console.error('❌ Error seeding attendance:', error);
        process.exit(1);
    }
}

seedAttendance();
