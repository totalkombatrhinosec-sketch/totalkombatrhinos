import 'reflect-metadata';
import { AppDataSource } from '../config/database.config';
import { Student } from '../entities/student.entity';
import { User } from '../entities/user.entity';
import { RefreshToken } from '../entities/refresh-token.entity';
import { Attendance } from '../entities/attendance.entity';
import { BeltPromotion } from '../entities/belt-promotion.entity';
import { Certificate } from '../entities/certificate.entity';
import { Enrollment } from '../entities/enrollment.entity';
import { EventParticipation } from '../entities/event-participation.entity';
import { Exam } from '../entities/exam.entity';
import { Order } from '../entities/order.entity';
import { Payment } from '../entities/payment.entity';
import { PointTransaction } from '../entities/point-transaction.entity';
import { StudentClassGroup } from '../entities/student-class-group.entity';
import { StudentDocument } from '../entities/student-document.entity';
import { StudentEquipment } from '../entities/student-equipment.entity';
import { StudentMembership } from '../entities/student-membership.entity';
import { StudentNote } from '../entities/student-note.entity';
import { In } from 'typeorm';

const DEMO_EMAILS = [
    'alumno1@tkddemo.com',
    'alumno2@tkddemo.com',
    'alumno3@tkddemo.com',
    'alumno4@tkddemo.com',
    'alumno5@tkddemo.com',
];

const DEPENDENT_ENTITIES: { label: string; entity: any }[] = [
    { label: 'attendance', entity: Attendance },
    { label: 'belt_promotions', entity: BeltPromotion },
    { label: 'certificates', entity: Certificate },
    { label: 'enrollments', entity: Enrollment },
    { label: 'event_participations', entity: EventParticipation },
    { label: 'exams', entity: Exam },
    { label: 'orders', entity: Order },
    { label: 'payments', entity: Payment },
    { label: 'point_transactions', entity: PointTransaction },
    { label: 'student_class_groups', entity: StudentClassGroup },
    { label: 'student_documents', entity: StudentDocument },
    { label: 'student_equipment', entity: StudentEquipment },
    { label: 'student_memberships', entity: StudentMembership },
    { label: 'student_notes', entity: StudentNote },
];

async function run() {
    await AppDataSource.initialize();
    console.log('Connected to DB. Looking for demo students...');

    try {
        const users = await AppDataSource.getRepository(User).find({
            where: { email: In(DEMO_EMAILS) },
        });

        if (users.length === 0) {
            console.log('No demo student users found.');
            return;
        }

        const userIds = users.map((u) => u.id);
        const students = await AppDataSource.getRepository(Student).find({
            where: { userId: In(userIds) },
            relations: ['user'],
        });

        console.log(`Found ${students.length} demo students:`);
        for (const s of students) {
            console.log(` - ${s.user?.firstName} ${s.user?.lastName} (${s.user?.email}) [studentId=${s.id}]`);
        }

        const studentIds = students.map((s) => s.id);

        await AppDataSource.transaction(async (manager) => {
            if (studentIds.length > 0) {
                for (const { label, entity } of DEPENDENT_ENTITIES) {
                    const res = await manager.getRepository(entity).delete({ studentId: In(studentIds) });
                    if (res.affected && res.affected > 0) {
                        console.log(`  Deleted ${res.affected} rows from ${label}`);
                    }
                }
                const stuRes = await manager.getRepository(Student).delete({ id: In(studentIds) });
                console.log(`  Deleted ${stuRes.affected || 0} rows from students`);
            }

            const rtRes = await manager.getRepository(RefreshToken).delete({ userId: In(userIds) });
            if (rtRes.affected && rtRes.affected > 0) {
                console.log(`  Deleted ${rtRes.affected} rows from refresh_tokens`);
            }

            const usrRes = await manager.getRepository(User).delete({ id: In(userIds) });
            console.log(`  Deleted ${usrRes.affected || 0} rows from users`);
        });

        console.log('Demo students deleted successfully.');
    } finally {
        await AppDataSource.destroy();
    }
}

run().catch((err) => {
    console.error('Delete failed:', err);
    process.exit(1);
});
