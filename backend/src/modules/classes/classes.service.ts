import { AppDataSource } from '../../config/database.config';
import { ClassGroup } from '../../entities/class-group.entity';
import { ClassSchedule } from '../../entities/class-schedule.entity';
import { ScheduleTemplate } from '../../entities/schedule-template.entity';
import { Attendance, AttendanceStatus } from '../../entities/attendance.entity';
import { subDays } from 'date-fns';
import { CreateClassGroupDto } from './classes.dto';

export class ClassesService {
    private groupRepo = AppDataSource.getRepository(ClassGroup);

    async getAll(clubId: string) {
        const thirtyDaysAgo = subDays(new Date(), 30);

        const [groups, attendanceByStudent] = await Promise.all([
            this.groupRepo.find({
                where: { clubId },
                relations: ['scheduleTemplate', 'schedules', 'students'],
                order: { createdAt: 'DESC' }
            }),
            AppDataSource.getRepository(Attendance).createQueryBuilder('a')
                .select('a.studentId', 'studentId')
                .addSelect('COUNT(a.id)', 'total')
                .addSelect(`COALESCE(SUM(CASE WHEN a.status IN (:...presentStatuses) THEN 1 ELSE 0 END), 0)`, 'present')
                .where('a.clubId = :clubId', { clubId })
                .andWhere('a.date >= :thirtyDaysAgo', { thirtyDaysAgo })
                .setParameter('presentStatuses', [AttendanceStatus.PRESENT, AttendanceStatus.LATE])
                .groupBy('a.studentId')
                .getRawMany(),
        ]);

        const attMap = new Map(
            attendanceByStudent.map((r) => [
                r.studentId,
                { total: Number(r.total || 0), present: Number(r.present || 0) }
            ])
        );

        // Map to include active enrolled count and recent attendance rate
        return groups.map(group => {
            const activeStudents = (group.students || []).filter((s: any) => s.status === 'ACTIVO');
            let totalRecords = 0;
            let presentCount = 0;
            for (const s of activeStudents) {
                const stats = attMap.get(s.studentId);
                if (stats) {
                    totalRecords += stats.total;
                    presentCount += stats.present;
                }
            }
            const attendanceRate = totalRecords > 0
                ? Math.round((presentCount / totalRecords) * 100)
                : null;

            return {
                ...group,
                enrolled: activeStudents.length,
                attendanceRate,
                students: undefined
            };
        });
    }

    private normalizeTime(t?: string): string {
        if (!t) return '18:00:00';
        const parts = t.trim().split(':');
        const hh = (parts[0] || '00').padStart(2, '0');
        const mm = (parts[1] || '00').padStart(2, '0');
        const ss = (parts[2] || '00').padStart(2, '0');
        return `${hh}:${mm}:${ss}`;
    }

    async create(clubId: string, payload: CreateClassGroupDto) {
        return await AppDataSource.transaction(async transactionalEntityManager => {
            const group = new ClassGroup();
            group.clubId = clubId;
            group.name = payload.name;
            group.subtitle = payload.subtitle || '';
            group.level = payload.level || '';
            group.beltColor = payload.beltColor || '';
            group.instructorName = payload.instructorName || '';
            group.instructorDegree = payload.instructorDegree || '';
            group.capacity = payload.capacity;
            group.location = payload.location || 'Dojo Central';
            group.status = 'Activa';

            const hasInlineSchedule =
                Array.isArray(payload.daysOfWeek) &&
                payload.daysOfWeek.length > 0 &&
                !!payload.startTime &&
                !!payload.endTime;

            if (hasInlineSchedule) {
                const startNorm = this.normalizeTime(payload.startTime);
                const endNorm = this.normalizeTime(payload.endTime);
                const tpl = transactionalEntityManager.create(ScheduleTemplate, {
                    clubId,
                    name: payload.name,
                    daysOfWeek: payload.daysOfWeek!,
                    startTime: startNorm,
                    endTime: endNorm,
                });
                const savedTpl = await transactionalEntityManager.save(ScheduleTemplate, tpl);
                group.scheduleTemplateId = savedTpl.id;
            } else if (payload.scheduleTemplateId) {
                group.scheduleTemplateId = payload.scheduleTemplateId;
            }

            const savedGroup = await transactionalEntityManager.save(ClassGroup, group);

            if (hasInlineSchedule) {
                const startNorm = this.normalizeTime(payload.startTime);
                const endNorm = this.normalizeTime(payload.endTime);
                const rows = payload.daysOfWeek!.map((dayOfWeek) =>
                    transactionalEntityManager.create(ClassSchedule, {
                        classGroupId: savedGroup.id,
                        dayOfWeek,
                        startTime: startNorm,
                        endTime: endNorm,
                    })
                );
                await transactionalEntityManager.save(ClassSchedule, rows);
            }

            return savedGroup;
        });
    }

    async getById(clubId: string, id: string) {
        const group = await this.groupRepo.findOne({
            where: { id, clubId },
            relations: ['scheduleTemplate', 'students', 'students.student', 'students.student.user']
        });
        if (!group) return null;

        const activeStudents = (group.students || []).filter(sc => sc.status === 'ACTIVO');
        return {
            ...group,
            enrolled: activeStudents.length,
            enrolledStudents: activeStudents.map(sc => ({
                enrollmentId: sc.id,
                enrolledAt: sc.enrolledAt,
                student: sc.student
            })),
            students: undefined
        };
    }

    async update(clubId: string, id: string, payload: Partial<CreateClassGroupDto> & { status?: string }) {
        return await AppDataSource.transaction(async manager => {
            const group = await manager.findOne(ClassGroup, { where: { id, clubId } });
            if (!group) return null;

            if (payload.name !== undefined) group.name = payload.name;
            if (payload.subtitle !== undefined) group.subtitle = payload.subtitle;
            if (payload.level !== undefined) group.level = payload.level;
            if (payload.beltColor !== undefined) group.beltColor = payload.beltColor;
            if (payload.instructorName !== undefined) group.instructorName = payload.instructorName;
            if (payload.instructorDegree !== undefined) group.instructorDegree = payload.instructorDegree;
            if (payload.capacity !== undefined) group.capacity = payload.capacity;
            if (payload.location !== undefined) group.location = payload.location;
            if (payload.status !== undefined) group.status = payload.status;
            if (payload.scheduleTemplateId !== undefined) group.scheduleTemplateId = payload.scheduleTemplateId;

            const hasInlineSchedule =
                Array.isArray(payload.daysOfWeek) &&
                payload.daysOfWeek.length > 0 &&
                !!payload.startTime &&
                !!payload.endTime;

            if (hasInlineSchedule) {
                const startNorm = this.normalizeTime(payload.startTime);
                const endNorm = this.normalizeTime(payload.endTime);

                if (group.scheduleTemplateId) {
                    const existingTpl = await manager.findOne(ScheduleTemplate, {
                        where: { id: group.scheduleTemplateId, clubId },
                    });
                    if (existingTpl) {
                        existingTpl.name = group.name;
                        existingTpl.daysOfWeek = payload.daysOfWeek!;
                        existingTpl.startTime = startNorm;
                        existingTpl.endTime = endNorm;
                        await manager.save(ScheduleTemplate, existingTpl);
                    }
                } else {
                    const tpl = manager.create(ScheduleTemplate, {
                        clubId,
                        name: group.name,
                        daysOfWeek: payload.daysOfWeek!,
                        startTime: startNorm,
                        endTime: endNorm,
                    });
                    const savedTpl = await manager.save(ScheduleTemplate, tpl);
                    group.scheduleTemplateId = savedTpl.id;
                }

                // Sync ClassSchedule rows
                await manager.delete(ClassSchedule, { classGroupId: group.id });
                const rows = payload.daysOfWeek!.map((dayOfWeek) =>
                    manager.create(ClassSchedule, {
                        classGroupId: group.id,
                        dayOfWeek,
                        startTime: startNorm,
                        endTime: endNorm,
                    })
                );
                await manager.save(ClassSchedule, rows);
            }

            return await manager.save(ClassGroup, group);
        });
    }

    async delete(clubId: string, id: string) {
        const group = await this.groupRepo.findOne({ where: { id, clubId } });
        if (!group) throw new Error('Class not found');
        await this.groupRepo.softRemove(group);
    }
}
