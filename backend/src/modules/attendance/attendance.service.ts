
import { AppDataSource } from '../../config/database.config';
import { sqlDateFormat } from '../../utils/sqlDialect';
import { Attendance, AttendanceStatus } from '../../entities/attendance.entity';
import { PointsService } from '../points/points.service';
import { PointTransactionType } from '../../entities/point-transaction.entity';
import { CreateAttendanceDto, BatchAttendanceDto } from './attendance.dto';
import { AppError } from '../../utils/app-error';
import { In, IsNull } from 'typeorm';
import { format, subDays, startOfMonth, endOfMonth } from 'date-fns';
import { es } from 'date-fns/locale';
import { Student } from '../../entities/student.entity';
import { StudentClassGroup } from '../../entities/student-class-group.entity';
import { ClassGroup } from '../../entities/class-group.entity';

const WEEKDAY_NAMES_ES = ['domingo', 'lunes', 'martes', 'miercoles', 'jueves', 'viernes', 'sabado'];

function normalizeDayEs(day?: string): string {
    return (day || '')
        .trim()
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '');
}

function parseHHmmToMinutes(timeStr?: string): number | null {
    if (!timeStr) return null;
    const parts = timeStr.trim().split(':');
    const hh = Number(parts[0]);
    const mm = Number(parts[1] || 0);
    if (Number.isNaN(hh) || Number.isNaN(mm)) return null;
    return hh * 60 + mm;
}

export class AttendanceService {
    private attendanceRepo = AppDataSource.getRepository(Attendance);
    private pointsService = new PointsService();

    async register(data: CreateAttendanceDto, clubId: string): Promise<Attendance> {
        const student = await AppDataSource.getRepository(Student).findOne({
            where: { id: data.studentId, clubId }
        });
        if (!student) {
            throw new AppError('Student not found in club', 404);
        }

        // Al usar new Date(data.date), Node.js (Ecuador) transforma el UTC Midnight a la noche del día anterior.
        // Como la DB espera tipo 'date' (YYYY-MM-DD), es más seguro pasar el string directo.
        const dateString = data.date.split('T')[0];

        // Check for duplicate attendance for this student on this date (scoped by classGroupId when provided)
        const existing = await this.attendanceRepo.findOne({
            where: {
                studentId: data.studentId,
                clubId,
                date: dateString as any,
                classGroupId: data.classGroupId ? data.classGroupId : IsNull(),
            }
        });

        if (existing) {
            throw new AppError('Attendance already registered for this student on this date', 400);
        }

        const status = data.status || AttendanceStatus.PRESENT;
        const pointsEarned =
            status === AttendanceStatus.PRESENT ? 5 : status === AttendanceStatus.LATE ? 3 : 0;

        const attendance = this.attendanceRepo.create({
            studentId: data.studentId,
            clubId,
            classGroupId: data.classGroupId || null,
            date: dateString as any,
            status,
            pointsEarned
        });

        const savedAttendance = await this.attendanceRepo.save(attendance);

        // Add points when earned (PRESENT / LATE)
        if (savedAttendance.pointsEarned > 0) {
            await this.pointsService.addPoints(
                data.studentId,
                clubId,
                PointTransactionType.ATTENDANCE,
                savedAttendance.pointsEarned
            );
        }

        return savedAttendance;
    }

    async registerBatch(data: BatchAttendanceDto, clubId: string): Promise<Attendance[]> {
        const uniqueIds = Array.from(new Set(data.studentIds || [])).filter(Boolean);
        if (uniqueIds.length === 0) return [];

        const dateString = data.date.split('T')[0];
        const targetClassGroupId = data.classGroupId || null;

        const [validStudents, existingRecords] = await Promise.all([
            AppDataSource.getRepository(Student).find({
                where: { id: In(uniqueIds), clubId },
                select: ['id'],
            }),
            this.attendanceRepo.find({
                where: {
                    studentId: In(uniqueIds),
                    clubId,
                    date: dateString as any,
                    classGroupId: targetClassGroupId ? targetClassGroupId : IsNull(),
                },
            }),
        ]);

        const validSet = new Set(validStudents.map((s) => s.id));
        const existingMap = new Map(existingRecords.map((r) => [r.studentId, r]));

        const status = data.status || AttendanceStatus.PRESENT;
        const pointsEarned =
            status === AttendanceStatus.PRESENT ? 5 : status === AttendanceStatus.LATE ? 3 : 0;

        const results: Attendance[] = [];
        const pointDiffs: { studentId: string; diff: number }[] = [];

        await AppDataSource.transaction(async (manager) => {
            const toCreate: Attendance[] = [];
            const toUpdate: Attendance[] = [];

            for (const studentId of uniqueIds) {
                if (!validSet.has(studentId)) continue;
                const existing = existingMap.get(studentId);
                if (existing) {
                    if (existing.status !== status || existing.autoMarked) {
                        const prevPoints = Number(existing.pointsEarned || 0);
                        existing.status = status;
                        existing.pointsEarned = pointsEarned;
                        existing.autoMarked = false;
                        toUpdate.push(existing);
                        const diff = pointsEarned - prevPoints;
                        if (diff !== 0) {
                            pointDiffs.push({ studentId, diff });
                        }
                    } else {
                        results.push(existing);
                    }
                } else {
                    toCreate.push(
                        manager.create(Attendance, {
                            studentId,
                            clubId,
                            classGroupId: targetClassGroupId,
                            date: dateString as any,
                            status,
                            pointsEarned,
                            autoMarked: false,
                        })
                    );
                    if (pointsEarned > 0) {
                        pointDiffs.push({ studentId, diff: pointsEarned });
                    }
                }
            }

            if (toCreate.length > 0) {
                const savedCreated = await manager.save(Attendance, toCreate);
                results.push(...savedCreated);
            }
            if (toUpdate.length > 0) {
                const savedUpdated = await manager.save(Attendance, toUpdate);
                results.push(...savedUpdated);
            }
        });

        if (pointDiffs.length > 0) {
            await Promise.all(
                pointDiffs.map(({ studentId, diff }) =>
                    this.pointsService
                        .addPoints(studentId, clubId, PointTransactionType.ATTENDANCE, diff)
                        .catch((err) => console.warn(`Failed to adjust points for ${studentId}:`, err))
                )
            );
        }

        return results;
    }

    async findAll(
        clubId: string,
        page: number = 1,
        limit: number = 10,
        date?: string,
        studentId?: string,
        filters?: { startDate?: string; endDate?: string; status?: string; search?: string; classGroupId?: string }
    ) {
        const query = this.attendanceRepo.createQueryBuilder('attendance')
            .leftJoinAndSelect('attendance.student', 'student')
            .leftJoin('student.user', 'user')
            .addSelect(['user.id', 'user.firstName', 'user.lastName', 'user.email', 'user.profileImage'])
            .where('attendance.clubId = :clubId', { clubId });

        if (date) {
            query.andWhere('attendance.date = :date', { date });
        }

        if (studentId) {
            query.andWhere('attendance.studentId = :studentId', { studentId });
        }

        if (filters?.classGroupId) {
            query.andWhere('attendance.classGroupId = :classGroupId', { classGroupId: filters.classGroupId });
        }

        if (filters?.startDate) {
            query.andWhere('attendance.date >= :startDate', { startDate: filters.startDate });
        }

        if (filters?.endDate) {
            query.andWhere('attendance.date <= :endDate', { endDate: filters.endDate });
        }

        if (filters?.status) {
            query.andWhere('attendance.status = :status', { status: filters.status });
        }

        if (filters?.search) {
            query.andWhere('(LOWER(user.firstName) LIKE LOWER(:search) OR LOWER(user.lastName) LIKE LOWER(:search))', {
                search: `%${filters.search}%`
            });
        }

        const [data, total] = await query
            .orderBy('attendance.date', 'DESC')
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

    async findAllForUser(userId: string, clubId: string, page: number = 1, limit: number = 10, date?: string) {
        // Resolve student
        const student = await AppDataSource.getRepository('Student').findOne({ where: { userId, clubId } });

        if (!student) {
            return {
                data: [],
                pagination: {
                    currentPage: page,
                    totalPages: 0,
                    totalItems: 0
                }
            };
        }

        return this.findAll(clubId, page, limit, date, (student as any).id);
    }

    async getStats(clubId: string, targetDate?: string, days: number = 7, reportType: string = 'general') {
        const baseDate = targetDate ? new Date(`${targetDate.split('T')[0]}T12:00:00`) : new Date();
        const todayStr = format(baseDate, 'yyyy-MM-dd');
        const monthStart = format(startOfMonth(baseDate), 'yyyy-MM-dd');
        const monthEnd = format(endOfMonth(baseDate), 'yyyy-MM-dd');
        const seriesDays = Math.min(days, 14);
        const rangeStart = format(subDays(baseDate, days - 1), 'yyyy-MM-dd');

        const [todayAgg, monthAgg, dailyAgg, studentCount, groupedRows] = await Promise.all([
            this.attendanceRepo.createQueryBuilder('a')
                .select('COUNT(a.id)', 'total')
                .addSelect(`COALESCE(SUM(CASE WHEN a.status = :presentStatus THEN 1 ELSE 0 END), 0)`, 'present')
                .addSelect(`COALESCE(SUM(CASE WHEN a.status = :absentStatus THEN 1 ELSE 0 END), 0)`, 'absent')
                .where('a.clubId = :clubId', { clubId })
                .andWhere('a.date = :todayStr', { todayStr })
                .setParameters({ presentStatus: AttendanceStatus.PRESENT, absentStatus: AttendanceStatus.ABSENT })
                .getRawOne(),

            this.attendanceRepo.createQueryBuilder('a')
                .select('COUNT(a.id)', 'total')
                .addSelect(`COALESCE(SUM(CASE WHEN a.status = :presentStatus THEN 1 ELSE 0 END), 0)`, 'present')
                .addSelect(`COALESCE(SUM(CASE WHEN a.status = :absentStatus THEN 1 ELSE 0 END), 0)`, 'absent')
                .where('a.clubId = :clubId', { clubId })
                .andWhere('a.date BETWEEN :monthStart AND :monthEnd', { monthStart, monthEnd })
                .setParameters({ presentStatus: AttendanceStatus.PRESENT, absentStatus: AttendanceStatus.ABSENT })
                .getRawOne(),

            this.attendanceRepo.createQueryBuilder('a')
                .select(sqlDateFormat('a.date', 'day'), 'day')
                .addSelect('COUNT(a.id)', 'total')
                .addSelect(`COALESCE(SUM(CASE WHEN a.status = :presentStatus THEN 1 ELSE 0 END), 0)`, 'present')
                .where('a.clubId = :clubId', { clubId })
                .andWhere('a.date BETWEEN :rangeStart AND :todayStr', { rangeStart, todayStr })
                .setParameter('presentStatus', AttendanceStatus.PRESENT)
                .groupBy('1')
                .getRawMany(),

            AppDataSource.getRepository(Student).count({ where: { clubId } }),

            (async (): Promise<{ label: string; present: number; absent: number; total: number; rate: number }[]> => {
                if (!reportType || reportType === 'general') return [];

                if (reportType === 'alumno') {
                    const rows = await this.attendanceRepo.createQueryBuilder('a')
                        .leftJoin('a.student', 's')
                        .leftJoin('s.user', 'u')
                        .select('a.studentId', 'studentId')
                        .addSelect(`COALESCE(CONCAT(u.firstName, ' ', u.lastName), 'Alumno')`, 'label')
                        .addSelect('COUNT(a.id)', 'total')
                        .addSelect(`COALESCE(SUM(CASE WHEN a.status IN (:...presentStatuses) THEN 1 ELSE 0 END), 0)`, 'present')
                        .where('a.clubId = :clubId', { clubId })
                        .andWhere('a.date BETWEEN :rangeStart AND :todayStr', { rangeStart, todayStr })
                        .setParameter('presentStatuses', [AttendanceStatus.PRESENT, AttendanceStatus.LATE])
                        .groupBy('a.studentId')
                        .addGroupBy('u.firstName')
                        .addGroupBy('u.lastName')
                        .getRawMany();

                    return rows.map((r) => {
                        const total = Number(r.total || 0);
                        const present = Number(r.present || 0);
                        return {
                            label: (r.label || 'Alumno').trim() || 'Alumno',
                            present,
                            absent: total - present,
                            total,
                            rate: total > 0 ? Math.round((present / total) * 100) : 0,
                        };
                    });
                }

                const [rangeRecords, enrollments] = await Promise.all([
                    this.attendanceRepo.createQueryBuilder('a')
                        .select(['a.studentId', 'a.status'])
                        .where('a.clubId = :clubId', { clubId })
                        .andWhere('a.date BETWEEN :rangeStart AND :todayStr', { rangeStart, todayStr })
                        .getMany(),
                    AppDataSource.getRepository(StudentClassGroup).createQueryBuilder('sc')
                        .innerJoinAndSelect('sc.classGroup', 'cg')
                        .where('sc.status = :status', { status: 'ACTIVO' })
                        .andWhere('cg.clubId = :clubId', { clubId })
                        .getMany(),
                ]);

                const studentClassesMap = new Map<string, any[]>();
                for (const enr of enrollments) {
                    const list = studentClassesMap.get(enr.studentId) || [];
                    list.push(enr.classGroup);
                    studentClassesMap.set(enr.studentId, list);
                }

                const map = new Map<string, { label: string; present: number; absent: number; total: number }>();
                for (const rec of rangeRecords) {
                    const groups = studentClassesMap.get(rec.studentId) || [];
                    const labels = groups.length > 0
                        ? groups.map((g) => {
                            if (reportType === 'instructor') return g.instructorName || 'Sin instructor';
                            if (reportType === 'grupo') return g.level || g.name;
                            return g.name;
                        })
                        : ['Sin clase asignada'];

                    for (const label of Array.from(new Set(labels))) {
                        const entry = map.get(label) || { label, present: 0, absent: 0, total: 0 };
                        entry.total += 1;
                        if (rec.status === AttendanceStatus.PRESENT || rec.status === AttendanceStatus.LATE) {
                            entry.present += 1;
                        } else {
                            entry.absent += 1;
                        }
                        map.set(label, entry);
                    }
                }
                return Array.from(map.values()).map((e) => ({
                    ...e,
                    rate: e.total > 0 ? Math.round((e.present / e.total) * 100) : 0,
                }));
            })(),
        ]);

        const todayTotal = Number(todayAgg?.total || 0);
        const todayPresent = Number(todayAgg?.present || 0);
        const todayAbsent = Number(todayAgg?.absent || 0);
        const todayRate = todayTotal > 0 ? Math.round((todayPresent / todayTotal) * 100) : 0;

        const monthTotal = Number(monthAgg?.total || 0);
        const monthPresent = Number(monthAgg?.present || 0);
        const monthAbsent = Number(monthAgg?.absent || 0);
        const monthRate = monthTotal > 0 ? Math.round((monthPresent / monthTotal) * 100) : 0;

        const dailyMap = new Map(dailyAgg.map((r) => [r.day, { total: Number(r.total || 0), present: Number(r.present || 0) }]));
        const dailySeries = Array.from({ length: seriesDays }).map((_, i) => {
            const d = subDays(baseDate, seriesDays - 1 - i);
            const dStr = format(d, 'yyyy-MM-dd');
            const stats = dailyMap.get(dStr) || { total: 0, present: 0 };
            const rate = stats.total > 0 ? Math.round((stats.present / stats.total) * 100) : 0;
            return {
                date: dStr,
                label: format(d, 'd MMM', { locale: es }),
                present: stats.present,
                absent: stats.total - stats.present,
                total: stats.total,
                rate
            };
        });

        return {
            today: {
                date: todayStr,
                total: todayTotal,
                present: todayPresent,
                absent: todayAbsent,
                rate: todayRate
            },
            month: {
                total: monthTotal,
                present: monthPresent,
                absent: monthAbsent,
                rate: monthRate
            },
            studentCount,
            dailySeries,
            groupedRows
        };
    }

    async updateStatus(id: string, clubId: string, status: AttendanceStatus): Promise<Attendance> {
        return await AppDataSource.transaction(async (manager) => {
            const record = await manager.findOne(Attendance, { where: { id, clubId } });
            if (!record) {
                throw new AppError('Attendance record not found', 404);
            }
            const previousPoints = Number(record.pointsEarned || 0);
            const newPoints =
                status === AttendanceStatus.PRESENT ? 5 : status === AttendanceStatus.LATE ? 3 : 0;
            const diff = newPoints - previousPoints;

            record.status = status;
            record.pointsEarned = newPoints;
            record.autoMarked = false;
            const saved = await manager.save(record);

            if (diff !== 0) {
                await this.pointsService.addPoints(
                    record.studentId,
                    clubId,
                    PointTransactionType.ATTENDANCE,
                    diff,
                    manager
                );
            }

            return saved;
        });
    }

    /**
     * Idempotent auto-close for finished classes on a given local date & HH:mm.
     * Any active enrolled student without an existing attendance record (PRESENT/LATE/EXCUSED/ABSENT)
     * in a class whose endTime + toleranceMinutes has passed is marked ABSENT (0 pts, autoMarked = true).
     */
    async autoCloseFinishedClasses(
        clubId: string,
        dateStr: string,
        currentTimeHHmm: string,
        toleranceMinutes: number = 0
    ): Promise<{ closedClasses: number; createdAbsences: number; closedClassIds: string[] }> {
        const cleanDate = (dateStr || '').split('T')[0];
        const [y, m, d] = cleanDate.split('-').map(Number);
        if (!y || !m || !d) {
            return { closedClasses: 0, createdAbsences: 0, closedClassIds: [] };
        }
        const localDate = new Date(y, m - 1, d, 12, 0, 0);
        const targetWeekday = WEEKDAY_NAMES_ES[localDate.getDay()];
        const nowMinutes = parseHHmmToMinutes(currentTimeHHmm);
        if (nowMinutes === null) {
            return { closedClasses: 0, createdAbsences: 0, closedClassIds: [] };
        }

        const groups = await AppDataSource.getRepository(ClassGroup).find({
            where: { clubId },
            relations: ['scheduleTemplate', 'schedules', 'students'],
        });

        const finishedGroups: ClassGroup[] = [];
        for (const group of groups) {
            if (group.status && group.status.toLowerCase() !== 'activa' && group.status.toLowerCase() !== 'active') {
                continue;
            }
            const endTimes: number[] = [];

            if (Array.isArray(group.schedules)) {
                for (const sch of group.schedules) {
                    if (normalizeDayEs(sch.dayOfWeek) === targetWeekday) {
                        const eMin = parseHHmmToMinutes(sch.endTime);
                        if (eMin !== null) endTimes.push(eMin);
                    }
                }
            }

            if (group.scheduleTemplate) {
                const tpl = group.scheduleTemplate;
                const rawDays: string[] = Array.isArray(tpl.daysOfWeek)
                    ? tpl.daysOfWeek
                    : typeof tpl.daysOfWeek === 'string'
                        ? String(tpl.daysOfWeek).split(',')
                        : [];
                if (rawDays.some((day) => normalizeDayEs(day) === targetWeekday)) {
                    const eMin = parseHHmmToMinutes(tpl.endTime);
                    if (eMin !== null) endTimes.push(eMin);
                }
            }

            if (endTimes.length === 0) continue;
            const latestEnd = Math.max(...endTimes);
            if (nowMinutes > latestEnd + toleranceMinutes) {
                finishedGroups.push(group);
            }
        }

        if (finishedGroups.length === 0) {
            return { closedClasses: 0, createdAbsences: 0, closedClassIds: [] };
        }

        let createdAbsences = 0;
        const closedClassIds: string[] = [];

        await AppDataSource.transaction(async (manager) => {
            for (const group of finishedGroups) {
                const activeStudentIds = Array.from(
                    new Set(
                        (group.students || [])
                            .filter((sc) => sc.status === 'ACTIVO' && sc.studentId)
                            .map((sc) => sc.studentId)
                    )
                );
                if (activeStudentIds.length === 0) continue;

                const existing = await manager.find(Attendance, {
                    where: {
                        clubId,
                        date: cleanDate as any,
                        classGroupId: group.id,
                    },
                    select: ['studentId'],
                });
                const existingSet = new Set(existing.map((r) => r.studentId));
                const missingIds = activeStudentIds.filter((id) => !existingSet.has(id));

                if (missingIds.length === 0) continue;

                const toInsert = missingIds.map((studentId) =>
                    manager.create(Attendance, {
                        studentId,
                        clubId,
                        classGroupId: group.id,
                        date: cleanDate as any,
                        status: AttendanceStatus.ABSENT,
                        pointsEarned: 0,
                        autoMarked: true,
                    })
                );
                await manager.save(Attendance, toInsert);
                createdAbsences += toInsert.length;
                closedClassIds.push(group.id);
            }
        });

        return {
            closedClasses: closedClassIds.length,
            createdAbsences,
            closedClassIds,
        };
    }

    async remove(id: string, clubId: string): Promise<void> {
        await AppDataSource.transaction(async (manager) => {
            const record = await manager.findOne(Attendance, { where: { id, clubId } });
            if (!record) {
                throw new AppError('Attendance record not found', 404);
            }
            const pointsToRevert = Number(record.pointsEarned || 0);
            if (pointsToRevert !== 0) {
                await this.pointsService.addPoints(
                    record.studentId,
                    clubId,
                    PointTransactionType.ATTENDANCE,
                    -pointsToRevert,
                    manager
                );
            }
            await manager.remove(record);
        });
    }
}
