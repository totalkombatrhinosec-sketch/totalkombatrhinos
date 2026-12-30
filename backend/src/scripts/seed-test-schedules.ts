import 'reflect-metadata';
import { AppDataSource } from '../config/database.config';
import { Club } from '../entities/club.entity';
import { ScheduleTemplate } from '../entities/schedule-template.entity';
import { ClassGroup } from '../entities/class-group.entity';
import { ClassSchedule } from '../entities/class-schedule.entity';
import { Student } from '../entities/student.entity';
import { StudentClassGroup } from '../entities/student-class-group.entity';

async function run() {
    await AppDataSource.initialize();
    console.log('Connected to DB. Seeding test schedules and class groups...');

    const clubRepo = AppDataSource.getRepository(Club);
    const tplRepo = AppDataSource.getRepository(ScheduleTemplate);
    const groupRepo = AppDataSource.getRepository(ClassGroup);
    const schRepo = AppDataSource.getRepository(ClassSchedule);
    const studentRepo = AppDataSource.getRepository(Student);
    const enrRepo = AppDataSource.getRepository(StudentClassGroup);

    try {
        const clubs = await clubRepo.find({ take: 1 });
        if (clubs.length === 0) {
            throw new Error('No club found in database.');
        }
        const club = clubs[0];
        console.log(`Using club: ${club.name} (${club.id})`);

        const students = await studentRepo.find({
            where: { clubId: club.id },
            order: { createdAt: 'ASC' },
        });
        console.log(`Found ${students.length} students in club.`);

        // Definitions matched to Lunes 21:47 (local Ecuador UTC-5)
        const definitions = [
            {
                templateName: 'Tarde Infantil L-M-V',
                days: ['Lunes', 'Miércoles', 'Viernes'],
                startTime: '18:00:00',
                endTime: '19:30:00',
                groupName: 'Infantil (Prueba)',
                subtitle: 'Básico e intermedio',
                level: 'Blanco - Verde',
                beltColor: 'bg-amber-400',
                instructorName: 'Gustavo Palacios',
                instructorDegree: '3er Dan',
                capacity: 20,
                studentIndices: [0, 1],
            },
            {
                templateName: 'Noche Adultos L-M-V',
                days: ['Lunes', 'Miércoles', 'Viernes'],
                startTime: '21:15:00',
                endTime: '22:30:00',
                groupName: 'Adultos (Prueba)',
                subtitle: 'Horario activo ahora',
                level: 'Todos los niveles',
                beltColor: 'bg-red-600',
                instructorName: 'Gustavo Palacios',
                instructorDegree: '3er Dan',
                capacity: 25,
                studentIndices: [0, 1, 2, 3, 4],
            },
            {
                templateName: 'Combate Nocturno L-M-J',
                days: ['Lunes', 'Martes', 'Jueves'],
                startTime: '23:00:00',
                endTime: '23:55:00',
                groupName: 'Combate Élite (Prueba)',
                subtitle: 'Sparring y competencia',
                level: 'Azul - Negro',
                beltColor: 'bg-gray-900',
                instructorName: 'Gustavo Palacios',
                instructorDegree: '3er Dan',
                capacity: 16,
                studentIndices: [2, 3, 4],
            },
        ];

        for (const def of definitions) {
            // 1. ScheduleTemplate
            let tpl = await tplRepo.findOne({
                where: { clubId: club.id, name: def.templateName },
            });
            if (!tpl) {
                tpl = tplRepo.create({
                    clubId: club.id,
                    name: def.templateName,
                    daysOfWeek: def.days,
                    startTime: def.startTime,
                    endTime: def.endTime,
                });
                tpl = await tplRepo.save(tpl);
                console.log(`Created template: ${tpl.name}`);
            } else {
                tpl.daysOfWeek = def.days;
                tpl.startTime = def.startTime;
                tpl.endTime = def.endTime;
                tpl = await tplRepo.save(tpl);
                console.log(`Updated template: ${tpl.name}`);
            }

            // 2. ClassGroup
            let group = await groupRepo.findOne({
                where: { clubId: club.id, name: def.groupName },
            });
            if (!group) {
                group = groupRepo.create({
                    clubId: club.id,
                    name: def.groupName,
                    subtitle: def.subtitle,
                    level: def.level,
                    beltColor: def.beltColor,
                    instructorName: def.instructorName,
                    instructorDegree: def.instructorDegree,
                    capacity: def.capacity,
                    location: 'Dojo Central',
                    status: 'Activa',
                    scheduleTemplateId: tpl.id,
                });
                group = await groupRepo.save(group);
                console.log(`Created group: ${group.name}`);
            } else {
                group.scheduleTemplateId = tpl.id;
                group.status = 'Activa';
                group = await groupRepo.save(group);
                console.log(`Updated group: ${group.name}`);
            }

            // 3. ClassSchedule rows (synced with template)
            const existingSch = await schRepo.find({ where: { classGroupId: group.id } });
            if (existingSch.length === 0) {
                const rows = def.days.map((day) =>
                    schRepo.create({
                        classGroupId: group!.id,
                        dayOfWeek: day,
                        startTime: def.startTime,
                        endTime: def.endTime,
                    })
                );
                await schRepo.save(rows);
                console.log(`  Added ${rows.length} schedule rows for ${group.name}`);
            }

            // 4. Enroll students
            let addedCount = 0;
            for (const idx of def.studentIndices) {
                const stu = students[idx];
                if (!stu) continue;
                const existingEnr = await enrRepo.findOne({
                    where: { studentId: stu.id, classGroupId: group.id },
                });
                if (!existingEnr) {
                    const enr = enrRepo.create({
                        studentId: stu.id,
                        classGroupId: group.id,
                        status: 'ACTIVO',
                    });
                    await enrRepo.save(enr);
                    addedCount++;
                }
            }
            console.log(`  Enrolled ${addedCount} new students in ${group.name}`);
        }

        console.log('Test schedules & groups seeded successfully.');
    } finally {
        await AppDataSource.destroy();
    }
}

run().catch((err) => {
    console.error('Seed failed:', err);
    process.exit(1);
});
