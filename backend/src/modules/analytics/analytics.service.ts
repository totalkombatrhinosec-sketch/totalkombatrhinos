
import { AppDataSource } from '../../config/database.config';
import { sqlDateFormat } from '../../utils/sqlDialect';
import { Student, StudentStatus } from '../../entities/student.entity';
import { Payment, PaymentStatus } from '../../entities/payment.entity';
import { Attendance, AttendanceStatus } from '../../entities/attendance.entity';
import { Club } from '../../entities/club.entity';
import { ClassGroup } from '../../entities/class-group.entity';
import { Exam, ExamStatus } from '../../entities/exam.entity';
import { StudentMembership } from '../../entities/student-membership.entity';
import { Expense } from '../../entities/expense.entity';
import { Between, In } from 'typeorm';
import { startOfMonth, endOfMonth, subMonths, subDays, startOfDay, endOfDay, format, addDays } from 'date-fns';
import { es } from 'date-fns/locale';

const BELT_COLORS: Record<string, string> = {
    'Blanco': '#e5e7eb',
    'Amarillo': '#facc15',
    'Naranja': '#f97316',
    'Verde': '#22c55e',
    'Azul': '#3b82f6',
    'Rojo': '#ef4444',
    'Negro': '#1f2937',
};

export class AnalyticsService {
    private studentRepo = AppDataSource.getRepository(Student);
    private paymentRepo = AppDataSource.getRepository(Payment);
    private attendanceRepo = AppDataSource.getRepository(Attendance);
    private clubRepo = AppDataSource.getRepository(Club);
    private classGroupRepo = AppDataSource.getRepository(ClassGroup);
    private examRepo = AppDataSource.getRepository(Exam);
    private membershipRepo = AppDataSource.getRepository(StudentMembership);

    // ─── CLUB ANALYTICS ───────────────────────────────────────────

    async getClubDashboardMetrics(clubId: string, days: number = 30) {
        const today = new Date();
        const startOfCurrentMonth = days === 30 ? startOfMonth(today) : startOfDay(subDays(today, days - 1));
        const endOfCurrentMonth = days === 30 ? endOfMonth(today) : endOfDay(today);
        const lastMonthStart = startOfMonth(subMonths(today, 1));
        const lastMonthEnd = endOfMonth(subMonths(today, 1));
        const seriesDays = Math.min(Math.max(days, 7), 14);
        const sevenDaysAgo = startOfDay(subDays(today, seriesDays - 1));
        const todayEnd = endOfDay(today);
        const todayStart = startOfDay(today);
        const sevenDaysLater = addDays(today, 7);

        const [
            studentAgg,
            beltAgg,
            attendanceAgg,
            monthlyPayAgg,
            atRiskAgg,
            classesCount,
            classGroups,
            pendingExams,
            pendingPaymentsCount,
            expiringMembershipsCount,
            students7dAgg,
            attendances7dAgg,
            payments7dAgg,
            recentStudents,
            recentPaid,
            recentAtt,
        ] = await Promise.all([
            this.studentRepo.createQueryBuilder('s')
                .select('COUNT(s.id)', 'totalStudents')
                .addSelect(`COALESCE(SUM(CASE WHEN s.status = :activeStatus THEN 1 ELSE 0 END), 0)`, 'activeStudents')
                .addSelect(`COALESCE(SUM(CASE WHEN s.status = :activeStatus THEN s.points ELSE 0 END), 0)`, 'totalPoints')
                .addSelect(`COALESCE(SUM(CASE WHEN s.joinDate BETWEEN :mStart AND :mEnd THEN 1 ELSE 0 END), 0)`, 'newThisMonth')
                .addSelect(`COALESCE(SUM(CASE WHEN s.joinDate BETWEEN :lmStart AND :lmEnd THEN 1 ELSE 0 END), 0)`, 'newLastMonth')
                .addSelect(`COALESCE(SUM(CASE WHEN s.createdAt >= :sevenDaysAgo THEN 1 ELSE 0 END), 0)`, 'newStudents7d')
                .where('s.clubId = :clubId', { clubId })
                .setParameters({
                    activeStatus: StudentStatus.ACTIVE,
                    mStart: startOfCurrentMonth,
                    mEnd: endOfCurrentMonth,
                    lmStart: lastMonthStart,
                    lmEnd: lastMonthEnd,
                    sevenDaysAgo,
                })
                .getRawOne(),

            this.studentRepo.createQueryBuilder('s')
                .select(`COALESCE(s.beltLevel, 'Blanco')`, 'label')
                .addSelect('COUNT(s.id)', 'value')
                .where('s.clubId = :clubId', { clubId })
                .groupBy('1')
                .getRawMany(),

            this.attendanceRepo.createQueryBuilder('a')
                .select('COUNT(a.id)', 'totalMonth')
                .addSelect(`COALESCE(SUM(CASE WHEN a.status = :presentStatus THEN 1 ELSE 0 END), 0)`, 'presentMonth')
                .where('a.clubId = :clubId', { clubId })
                .andWhere('a.date BETWEEN :mStart AND :mEnd', { mStart: startOfCurrentMonth, mEnd: endOfCurrentMonth })
                .setParameter('presentStatus', AttendanceStatus.PRESENT)
                .getRawOne(),

            this.paymentRepo.createQueryBuilder('p')
                .select('COALESCE(SUM(p.amount), 0)', 'projected')
                .addSelect(`COALESCE(SUM(CASE WHEN p.status = :paidStatus THEN p.amount ELSE 0 END), 0)`, 'collected')
                .where('p.clubId = :clubId', { clubId })
                .andWhere('p.dueDate BETWEEN :mStart AND :mEnd', { mStart: startOfCurrentMonth, mEnd: endOfCurrentMonth })
                .setParameter('paidStatus', PaymentStatus.PAID)
                .getRawOne(),

            this.paymentRepo.createQueryBuilder('p')
                .select('COUNT(DISTINCT p.studentId)', 'atRiskCount')
                .where('p.clubId = :clubId', { clubId })
                .andWhere('p.status = :lateStatus', { lateStatus: PaymentStatus.LATE })
                .getRawOne(),

            this.classGroupRepo.count({ where: { clubId, status: 'Activa' } }),

            this.classGroupRepo.find({
                where: { clubId, status: 'Activa' },
                relations: ['scheduleTemplate'],
                take: 5,
                order: { createdAt: 'ASC' }
            }),

            this.examRepo.find({
                where: { clubId, status: ExamStatus.PENDING },
                select: ['id', 'date'],
                order: { date: 'ASC' }
            }),

            this.paymentRepo.count({ where: { clubId, status: PaymentStatus.PENDING } }),

            this.membershipRepo.count({
                where: {
                    clubId,
                    status: 'ACTIVO',
                    endDate: Between(today, sevenDaysLater)
                }
            }),

            this.studentRepo.createQueryBuilder('s')
                .select(sqlDateFormat('s.createdAt', 'day'), 'day')
                .addSelect('COUNT(s.id)', 'count')
                .where('s.clubId = :clubId', { clubId })
                .andWhere('s.createdAt BETWEEN :start AND :end', { start: sevenDaysAgo, end: todayEnd })
                .groupBy('1')
                .getRawMany(),

            this.attendanceRepo.createQueryBuilder('a')
                .select(sqlDateFormat('a.date', 'day'), 'day')
                .addSelect('COUNT(a.id)', 'count')
                .where('a.clubId = :clubId', { clubId })
                .andWhere('a.status = :presentStatus', { presentStatus: AttendanceStatus.PRESENT })
                .andWhere('a.date BETWEEN :start AND :end', { start: sevenDaysAgo, end: todayEnd })
                .groupBy('1')
                .getRawMany(),

            this.paymentRepo.createQueryBuilder('p')
                .select(sqlDateFormat('p.paidAt', 'day'), 'day')
                .addSelect('COALESCE(SUM(p.amount), 0)', 'total')
                .where('p.clubId = :clubId', { clubId })
                .andWhere('p.status = :paidStatus', { paidStatus: PaymentStatus.PAID })
                .andWhere('p.paidAt BETWEEN :start AND :end', { start: sevenDaysAgo, end: todayEnd })
                .groupBy('1')
                .getRawMany(),

            this.studentRepo.createQueryBuilder('s')
                .leftJoin('s.user', 'u')
                .select(['s.id', 's.createdAt', 'u.firstName', 'u.lastName'])
                .where('s.clubId = :clubId', { clubId })
                .orderBy('s.createdAt', 'DESC')
                .take(2)
                .getMany(),

            this.paymentRepo.createQueryBuilder('p')
                .leftJoin('p.student', 's')
                .leftJoin('s.user', 'u')
                .select(['p.id', 'p.amount', 'p.paidAt', 'p.createdAt', 's.id', 'u.firstName', 'u.lastName'])
                .where('p.clubId = :clubId', { clubId })
                .andWhere('p.status = :paidStatus', { paidStatus: PaymentStatus.PAID })
                .orderBy('p.paidAt', 'DESC')
                .take(2)
                .getMany(),

            this.attendanceRepo.createQueryBuilder('a')
                .leftJoin('a.student', 's')
                .leftJoin('s.user', 'u')
                .select(['a.id', 'a.createdAt', 's.id', 'u.firstName', 'u.lastName'])
                .where('a.clubId = :clubId', { clubId })
                .orderBy('a.createdAt', 'DESC')
                .take(2)
                .getMany(),
        ]);

        const totalStudentsAll = Number(studentAgg?.totalStudents || 0);
        const activeStudentsCount = Number(studentAgg?.activeStudents || 0);
        const totalPoints = Number(studentAgg?.totalPoints || 0);
        const newStudentsThisMonth = Number(studentAgg?.newThisMonth || 0);
        const newStudentsLastMonth = Number(studentAgg?.newLastMonth || 0);
        const newStudents7d = Number(studentAgg?.newStudents7d || 0);

        const attendanceCount = Number(attendanceAgg?.presentMonth || 0);
        const totalAttendancesMonth = Number(attendanceAgg?.totalMonth || 0);
        const avgAttendancePerStudent = activeStudentsCount > 0 ? (attendanceCount / activeStudentsCount).toFixed(1) : 0;
        const attendancePercentage = totalAttendancesMonth > 0
            ? Math.round((attendanceCount / totalAttendancesMonth) * 100)
            : 0;

        const projectedIncome = Number(monthlyPayAgg?.projected || 0);
        const collectedIncome = Number(monthlyPayAgg?.collected || 0);
        const atRiskCount = Number(atRiskAgg?.atRiskCount || 0);

        const growthRate = newStudentsLastMonth > 0
            ? ((newStudentsThisMonth - newStudentsLastMonth) / newStudentsLastMonth) * 100
            : 100;

        const avgPoints = activeStudentsCount > 0 ? (totalPoints / activeStudentsCount).toFixed(0) : 0;

        const beltDistribution = beltAgg.map((row) => {
            const value = Number(row.value || 0);
            return {
                label: row.label,
                value,
                percentage: totalStudentsAll > 0 ? `${((value / totalStudentsAll) * 100).toFixed(1)}%` : '0%',
                color: BELT_COLORS[row.label] || '#6c5ce7'
            };
        });

        const upcomingClasses = classGroups.map(cg => ({
            id: cg.id,
            name: cg.name,
            belt: cg.level || cg.subtitle || 'Todos los niveles',
            beltColor: cg.beltColor || 'bg-purple-500',
            instructor: cg.instructorName || 'Instructor del Club',
            location: cg.location || 'Dojo Central',
            timeStart: cg.scheduleTemplate?.startTime || '17:00',
            timeEnd: cg.scheduleTemplate?.endTime || '18:00',
        }));

        const upcomingExamsCount = pendingExams.filter(e => new Date(e.date) >= todayStart).length;

        const stuDayMap = new Map(students7dAgg.map(r => [r.day, Number(r.count || 0)]));
        const attDayMap = new Map(attendances7dAgg.map(r => [r.day, Number(r.count || 0)]));
        const payDayMap = new Map(payments7dAgg.map(r => [r.day, Number(r.total || 0)]));

        let attendances7dCount = 0;
        let payments7dTotal = 0;
        const dailySeries = Array.from({ length: seriesDays }).map((_, idx) => {
            const day = subDays(today, seriesDays - 1 - idx);
            const dayStr = format(day, 'yyyy-MM-dd');
            const attDay = attDayMap.get(dayStr) || 0;
            const payDay = payDayMap.get(dayStr) || 0;
            const stuDay = stuDayMap.get(dayStr) || 0;
            attendances7dCount += attDay;
            payments7dTotal += payDay;
            return {
                label: format(day, 'd MMM', { locale: es }),
                attendances: attDay,
                payments: payDay,
                students: stuDay
            };
        });

        const recentActivities = [
            ...recentStudents.map(s => ({
                id: `stu-${s.id}`,
                type: 'student',
                title: 'Alumno registrado',
                desc: s.user ? `${s.user.firstName} ${s.user.lastName}` : 'Nuevo alumno',
                timestamp: s.createdAt
            })),
            ...recentPaid.map(p => ({
                id: `pay-${p.id}`,
                type: 'payment',
                title: 'Pago recibido',
                desc: `${p.student?.user ? `${p.student.user.firstName} ${p.student.user.lastName}` : 'Alumno'} - $${Number(p.amount).toFixed(2)}`,
                timestamp: p.paidAt || p.createdAt
            })),
            ...recentAtt.map(a => ({
                id: `att-${a.id}`,
                type: 'attendance',
                title: 'Asistencia registrada',
                desc: a.student?.user ? `${a.student.user.firstName} ${a.student.user.lastName}` : 'Alumno',
                timestamp: a.createdAt
            }))
        ]
            .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
            .slice(0, 5);

        return {
            totalStudents: totalStudentsAll,
            activeStudents: activeStudentsCount,
            classesCount,
            attendancePercentage,
            attendanceRate: avgAttendancePerStudent,
            upcomingExamsCount,
            financials: {
                projected: projectedIncome,
                collected: collectedIncome,
                currency: 'USD'
            },
            atRiskCount,
            growthHeader: {
                newStudents: newStudentsThisMonth,
                rate: growthRate.toFixed(1)
            },
            avgPoints,
            beltDistribution,
            upcomingClasses,
            reminders: {
                upcomingExamsCount,
                nextExamDate: pendingExams[0]?.date || null,
                expiringMembershipsCount,
                pendingPaymentsCount,
                pendingExamsCount: pendingExams.length
            },
            activitySummary: {
                newStudents7d,
                classesCount,
                attendances7d: attendances7dCount,
                payments7d: payments7dTotal,
                dailySeries
            },
            recentActivities
        };
    }

    // ─── STUDENT ANALYTICS ────────────────────────────────────────

    async getStudentDashboardMetrics(userId: string) {
        const student = await this.studentRepo.findOne({
            where: { userId },
            relations: ['user']
        });

        if (!student) {
            return {
                points: 0,
                beltLevel: 'Sin asignar',
                attendanceCount: 0,
                nextPaymentDate: null,
                nextPaymentAmount: 0
            };
        }

        const attendanceCount = await this.attendanceRepo.count({
            where: { studentId: student.id, status: AttendanceStatus.PRESENT }
        });

        const nextPayment = await this.paymentRepo.findOne({
            where: [
                { studentId: student.id, status: PaymentStatus.PENDING },
                { studentId: student.id, status: PaymentStatus.LATE }
            ],
            order: { dueDate: 'ASC' }
        });

        return {
            points: student.points || 0,
            beltLevel: student.beltLevel || 'Blanco',
            attendanceCount,
            nextPaymentDate: nextPayment?.dueDate || null,
            nextPaymentAmount: nextPayment ? Number(nextPayment.amount) : 0
        };
    }

    // ─── ADMIN SAAS ANALYTICS ─────────────────────────────────────

    async getAdminDashboardMetrics() {
        const [activeClubs, globalStudents, clubs, topClubsQuery] = await Promise.all([
            this.clubRepo.count({ where: { isActive: true } }),
            this.studentRepo.count({ where: { status: StudentStatus.ACTIVE } }),
            this.clubRepo.find({ where: { isActive: true }, select: ['id', 'planType'] }),
            this.studentRepo.createQueryBuilder('student')
                .select('student.clubId')
                .addSelect('COUNT(student.id)', 'count')
                .where('student.status = :status', { status: StudentStatus.ACTIVE })
                .groupBy('student.clubId')
                .orderBy('count', 'DESC')
                .limit(5)
                .getRawMany(),
        ]);

        let saasRevenue = 0;
        const planPrices: Record<string, number> = { 'BASIC': 29, 'PRO': 49, 'ELITE': 99 };
        clubs.forEach(club => {
            saasRevenue += planPrices[club.planType] || 0;
        });

        const clubIds = topClubsQuery.map(item => item.student_clubId).filter(Boolean);
        const topClubEntities = clubIds.length > 0
            ? await this.clubRepo.find({ where: { id: In(clubIds) }, select: ['id', 'name'] })
            : [];
        const clubNameMap = new Map(topClubEntities.map(c => [c.id, c.name]));

        const topClubs = topClubsQuery.map(item => ({
            name: clubNameMap.get(item.student_clubId) || 'Unknown Club',
            studentCount: parseInt(item.count)
        }));

        return {
            activeClubs,
            globalStudents,
            saasRevenue,
            topClubs
        };
    }

    // ─── CLUB PAYMENTS & FINANCE SUMMARY ──────────────────────────

    async getClubPaymentsSummary(clubId: string) {
        const today = new Date();
        const monthStart = startOfMonth(today);
        const monthEnd = endOfMonth(today);
        const sixMonthsStart = startOfMonth(subMonths(today, 5));
        const expenseRepo = AppDataSource.getRepository(Expense);

        const [payAgg, expAgg, incomeSeriesRaw, expenseSeriesRaw, overdueAlerts] = await Promise.all([
            this.paymentRepo.createQueryBuilder('p')
                .select('COUNT(p.id)', 'totalCount')
                .addSelect(`COALESCE(SUM(CASE WHEN p.status = :paidStatus AND p.paidAt BETWEEN :mStart AND :mEnd THEN p.amount ELSE 0 END), 0)`, 'monthlyIncome')
                .addSelect(`COALESCE(SUM(CASE WHEN p.status = :pendingStatus THEN p.amount ELSE 0 END), 0)`, 'totalPending')
                .addSelect(`COALESCE(SUM(CASE WHEN p.status = :lateStatus OR (p.status = :pendingStatus AND p.dueDate < :today) THEN 1 ELSE 0 END), 0)`, 'overdueCount')
                .where('p.clubId = :clubId', { clubId })
                .setParameters({
                    paidStatus: PaymentStatus.PAID,
                    pendingStatus: PaymentStatus.PENDING,
                    lateStatus: PaymentStatus.LATE,
                    mStart: monthStart,
                    mEnd: monthEnd,
                    today,
                })
                .getRawOne(),

            expenseRepo.createQueryBuilder('e')
                .select('COALESCE(SUM(e.amount), 0)', 'monthlyExpenses')
                .where('e.clubId = :clubId', { clubId })
                .andWhere('e.date BETWEEN :mStart AND :mEnd', { mStart: monthStart, mEnd: monthEnd })
                .getRawOne(),

            this.paymentRepo.createQueryBuilder('p')
                .select(sqlDateFormat('p.paidAt', 'month'), 'ym')
                .addSelect('COALESCE(SUM(p.amount), 0)', 'total')
                .where('p.clubId = :clubId', { clubId })
                .andWhere('p.status = :paidStatus', { paidStatus: PaymentStatus.PAID })
                .andWhere('p.paidAt BETWEEN :sixMonthsStart AND :mEnd', { sixMonthsStart, mEnd: monthEnd })
                .groupBy('1')
                .getRawMany(),

            expenseRepo.createQueryBuilder('e')
                .select(sqlDateFormat('e.date', 'month'), 'ym')
                .addSelect('COALESCE(SUM(e.amount), 0)', 'total')
                .where('e.clubId = :clubId', { clubId })
                .andWhere('e.date BETWEEN :sixMonthsStart AND :mEnd', { sixMonthsStart, mEnd: monthEnd })
                .groupBy('1')
                .getRawMany(),

            this.paymentRepo.createQueryBuilder('p')
                .leftJoin('p.student', 's')
                .leftJoin('s.user', 'u')
                .select(['p.id', 'p.amount', 'p.dueDate', 's.id', 'u.firstName', 'u.lastName'])
                .where('p.clubId = :clubId', { clubId })
                .andWhere('(p.status = :lateStatus OR (p.status = :pendingStatus AND p.dueDate < :today))', {
                    lateStatus: PaymentStatus.LATE,
                    pendingStatus: PaymentStatus.PENDING,
                    today,
                })
                .orderBy('p.dueDate', 'DESC')
                .take(5)
                .getMany(),
        ]);

        const totalCount = Number(payAgg?.totalCount || 0);
        const monthlyIncome = Number(payAgg?.monthlyIncome || 0);
        const monthlyExpenses = Number(expAgg?.monthlyExpenses || 0);
        const totalPending = Number(payAgg?.totalPending || 0);
        const overdueCount = Number(payAgg?.overdueCount || 0);
        const delinquencyRate = totalCount > 0 ? Math.round((overdueCount / totalCount) * 100) : 0;

        const incMap = new Map(incomeSeriesRaw.map(r => [r.ym, Number(r.total || 0)]));
        const expMap = new Map(expenseSeriesRaw.map(r => [r.ym, Number(r.total || 0)]));

        const monthlySeries = Array.from({ length: 6 }).map((_, idx) => {
            const m = subMonths(today, 5 - idx);
            const ym = format(m, 'yyyy-MM');
            return {
                month: format(m, 'MMM', { locale: es }),
                ingresos: incMap.get(ym) || 0,
                gastos: expMap.get(ym) || 0
            };
        });

        const alerts = overdueAlerts.map(p => ({
            id: p.id,
            student: p.student?.user ? `${p.student.user.firstName} ${p.student.user.lastName}` : 'Alumno',
            concept: (p as any).concept || 'Mensualidad',
            amount: Number(p.amount),
            dueDate: p.dueDate
        }));

        return {
            monthlyIncome,
            monthlyExpenses,
            netProfit: monthlyIncome - monthlyExpenses,
            totalPending,
            delinquencyRate,
            overdueCount,
            monthlySeries,
            alerts
        };
    }

    // ─── CLUB CONSOLIDATED REPORTS ────────────────────────────────

    async getClubReports(clubId: string) {
        const [financial, clubMetrics, lateDebtRows, examAgg] = await Promise.all([
            this.getClubPaymentsSummary(clubId),
            this.getClubDashboardMetrics(clubId),
            this.paymentRepo.createQueryBuilder('p')
                .leftJoin('p.student', 's')
                .leftJoin('s.user', 'u')
                .select('p.studentId', 'id')
                .addSelect(`COALESCE(CONCAT(u.firstName, ' ', u.lastName), 'Alumno')`, 'name')
                .addSelect(`COALESCE(s.beltLevel, 'Blanco')`, 'belt')
                .addSelect('COALESCE(SUM(p.amount), 0)', 'debt')
                .where('p.clubId = :clubId', { clubId })
                .andWhere('p.status = :lateStatus', { lateStatus: PaymentStatus.LATE })
                .groupBy('p.studentId')
                .addGroupBy('u.firstName')
                .addGroupBy('u.lastName')
                .addGroupBy('s.beltLevel')
                .getRawMany(),
            this.examRepo.createQueryBuilder('e')
                .select('COUNT(e.id)', 'total')
                .addSelect(`COALESCE(SUM(CASE WHEN e.status != :pendingStatus THEN 1 ELSE 0 END), 0)`, 'evaluated')
                .addSelect(`COALESCE(SUM(CASE WHEN e.status = :passedStatus THEN 1 ELSE 0 END), 0)`, 'passed')
                .where('e.clubId = :clubId', { clubId })
                .setParameters({
                    pendingStatus: ExamStatus.PENDING,
                    passedStatus: ExamStatus.PASSED,
                })
                .getRawOne(),
        ]);

        const totalStudents = clubMetrics.totalStudents;
        const activeCount = clubMetrics.activeStudents;
        const inactiveCount = Math.max(0, totalStudents - activeCount);
        const churnRate = totalStudents > 0
            ? Number(((inactiveCount / totalStudents) * 100).toFixed(1))
            : 0;

        const totalExams = Number(examAgg?.total || 0);
        const evaluatedExams = Number(examAgg?.evaluated || 0);
        const passedExams = Number(examAgg?.passed || 0);
        const passRate = evaluatedExams > 0 ? Number(((passedExams / evaluatedExams) * 100).toFixed(1)) : 0;

        const atRiskStudents = lateDebtRows.map(r => ({
            id: r.id,
            name: (r.name || 'Alumno').trim() || 'Alumno',
            belt: r.belt || 'Blanco',
            debt: Number(r.debt || 0),
        }));

        return {
            financial,
            retention: {
                activeCount,
                inactiveCount,
                newThisMonth: clubMetrics.growthHeader.newStudents,
                churnRate,
                attendanceRate: clubMetrics.attendancePercentage,
                atRiskStudents
            },
            academic: {
                beltDistribution: clubMetrics.beltDistribution,
                totalStudents,
                passRate,
                totalExams,
                readyForExam: activeCount
            }
        };
    }
}
