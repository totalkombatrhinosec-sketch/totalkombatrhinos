import React, { useEffect, useState, useCallback, useMemo } from 'react';
import { FiSearch, FiCheck, FiX, FiSave, FiClock, FiUserPlus, FiCheckCircle, FiArrowRight, FiCalendar, FiChevronLeft, FiChevronRight } from 'react-icons/fi';
import { Link } from 'react-router-dom';
import { studentsService } from '../../../../services/students.service';
import { classesService, type ClassGroup } from '../../../../services/classes.service';
import { attendanceService } from '../../../../services/attendance.service';
import { AttendanceStatus } from '../../../../types/attendance.types';
import { format } from 'date-fns';
import Swal from 'sweetalert2';
import { SkeletonTableRows, BeltIcon } from '../../../../components/ui';
import { useDebounce } from '../../../../hooks/useDebounce';
import {
    formatMinutesCountdown,
    getLiveSession,
    getNextUpcomingSession,
    getScheduledSessionsForDate,
    getUniqueScheduleSlots,
    getWeekdayLabelEs,
    isTodayLocal,
} from '../../../../utils/scheduleMatcher';

interface Props {
    selectedDate?: string;
}

type FilterMode = 'AUTO' | 'GROUP' | 'SCHEDULE' | 'ALL';

export const AttendanceRegisterTab: React.FC<Props> = ({ selectedDate }) => {
    const [date, setDate] = useState(selectedDate || format(new Date(), 'yyyy-MM-dd'));
    const [classes, setClasses] = useState<ClassGroup[]>([]);
    const [classesLoaded, setClassesLoaded] = useState(false);
    const [classesError, setClassesError] = useState(false);

    // Explicit filter mode: AUTO (strictly live session only), GROUP, SCHEDULE, or ALL (manual exception)
    const [filterMode, setFilterMode] = useState<FilterMode>('AUTO');
    const [selectedClassId, setSelectedClassId] = useState<string>('');
    const [selectedSlotKey, setSelectedSlotKey] = useState<string>('');

    const [search, setSearch] = useState('');
    const debouncedSearch = useDebounce(search, 300);
    const [students, setStudents] = useState<any[]>([]);
    const [enrollmentMeta, setEnrollmentMeta] = useState<Record<string, { groupName: string; enrolledAt?: string; scheduleLabel?: string }>>({});
    const [extraStudents, setExtraStudents] = useState<any[]>([]);
    const [statuses, setStatuses] = useState<Record<string, AttendanceStatus>>({});
    const [autoMarkedMap, setAutoMarkedMap] = useState<Record<string, boolean>>({});
    const [takenClassCounts, setTakenClassCounts] = useState<Record<string, number>>({});
    const [isLoading, setIsLoading] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [currentPage, setCurrentPage] = useState(1);
    const PAGE_SIZE = 10;
    const [now, setNow] = useState<Date>(() => new Date());

    // Guest / makeup student inline adder
    const [isAddingGuest, setIsAddingGuest] = useState(false);
    const [guestQuery, setGuestQuery] = useState('');
    const debouncedGuestQuery = useDebounce(guestQuery, 250);
    const [guestResults, setGuestResults] = useState<any[]>([]);

    useEffect(() => {
        if (selectedDate) setDate(selectedDate);
    }, [selectedDate]);

    // Refresh local clock every minute so EN_CURSO updates live
    useEffect(() => {
        const timer = setInterval(() => setNow(new Date()), 60_000);
        return () => clearInterval(timer);
    }, []);

    const loadClasses = useCallback(() => {
        setClassesError(false);
        classesService.getAll()
            .then(res => setClasses(res.data || []))
            .catch(() => setClassesError(true))
            .finally(() => setClassesLoaded(true));
    }, []);

    useEffect(() => {
        loadClasses();
    }, [loadClasses]);

    const scheduledSessions = useMemo(
        () => getScheduledSessionsForDate(classes, date, 0, now),
        [classes, date, now]
    );

    const uniqueSlots = useMemo(
        () => getUniqueScheduleSlots(classes),
        [classes]
    );

    const isViewingToday = isTodayLocal(date);
    const liveSession = useMemo(
        () => (isViewingToday ? getLiveSession(scheduledSessions) : null),
        [scheduledSessions, isViewingToday]
    );
    const nextUpcoming = useMemo(
        () => getNextUpcomingSession(classes, 0, now),
        [classes, now]
    );

    // Resolve which classGroupIds should actually be loaded under the current mode
    const resolvedClassGroupIds = useMemo<string[]>(() => {
        if (filterMode === 'GROUP' && selectedClassId) {
            return [selectedClassId];
        }
        if (filterMode === 'SCHEDULE' && selectedSlotKey) {
            const slot = uniqueSlots.find(s => s.key === selectedSlotKey);
            return slot ? slot.classGroupIds : [];
        }
        if (filterMode === 'AUTO' && liveSession) {
            return [liveSession.classGroupId];
        }
        return [];
    }, [filterMode, selectedClassId, selectedSlotKey, uniqueSlots, liveSession]);

    const activeSingleClassId = resolvedClassGroupIds.length === 1 ? resolvedClassGroupIds[0] : '';
    const shouldLoadStudents = filterMode === 'ALL' || resolvedClassGroupIds.length > 0;

    // Reset temporary guests when switching context
    useEffect(() => {
        setExtraStudents([]);
        setIsAddingGuest(false);
        setGuestQuery('');
        setCurrentPage(1);
    }, [date, filterMode, selectedClassId, selectedSlotKey]);

    useEffect(() => {
        setCurrentPage(1);
    }, [debouncedSearch]);

    const fetchTakenSummary = useCallback(async () => {
        try {
            const attRes = await attendanceService.getClubAttendance({ date, page: 1, limit: 500 });
            const counts: Record<string, number> = {};
            (attRes.data || []).forEach((a: any) => {
                if (a.classGroupId) {
                    counts[a.classGroupId] = (counts[a.classGroupId] || 0) + 1;
                }
            });
            setTakenClassCounts(counts);
        } catch {
            // silent
        }
    }, [date]);

    const fetchStudentsAndAttendance = useCallback(async () => {
        if (!classesLoaded) return;

        // STRICT RULE: when in AUTO mode with no live class, do NOT load any students
        if (!shouldLoadStudents) {
            setStudents([]);
            setStatuses({});
            setIsLoading(false);
            return;
        }

        setIsLoading(true);
        try {
            let stuList: any[] = [];
            const nextMeta: Record<string, { groupName: string; enrolledAt?: string; scheduleLabel?: string }> = {};
            if (filterMode === 'ALL') {
                const r = await studentsService.getAll({ page: 1, limit: 100, search: debouncedSearch || undefined });
                stuList = r.data || [];
            } else {
                const groupResponses = await Promise.all(
                    resolvedClassGroupIds.map(id => classesService.getById(id).catch(() => null))
                );
                const merged = new Map<string, any>();
                for (const res of groupResponses) {
                    if (!res) continue;
                    const cls = (res as any).data ?? res;
                    const tpl = cls.scheduleTemplate;
                    const scheduleLabel = tpl?.startTime && tpl?.endTime
                        ? `${tpl.startTime.slice(0, 5)}–${tpl.endTime.slice(0, 5)}`
                        : undefined;
                    const rawList = cls.enrolledStudents || cls.students || [];
                    for (const enr of rawList) {
                        const s = enr.student || enr;
                        if (!s) continue;
                        merged.set(s.id, s);
                        nextMeta[s.id] = {
                            groupName: cls.name,
                            enrolledAt: enr.enrolledAt,
                            scheduleLabel,
                        };
                    }
                }
                stuList = Array.from(merged.values());
                if (debouncedSearch.trim()) {
                    const q = debouncedSearch.trim().toLowerCase();
                    stuList = stuList.filter((s: any) => {
                        const name = `${s.firstName ?? s.user?.firstName ?? ''} ${s.lastName ?? s.user?.lastName ?? ''}`.toLowerCase();
                        return name.includes(q);
                    });
                }
            }
            setEnrollmentMeta(nextMeta);

            const attRes = await attendanceService.getClubAttendance({
                date,
                page: 1,
                limit: 500,
                ...(activeSingleClassId ? { classGroupId: activeSingleClassId } : {}),
            });

            setStudents(stuList);
            const existingMap: Record<string, AttendanceStatus> = {};
            const existingAutoMap: Record<string, boolean> = {};
            (attRes.data || []).forEach((a: any) => {
                existingMap[a.studentId] = a.status;
                if (a.autoMarked) existingAutoMap[a.studentId] = true;
            });
            setStatuses(existingMap);
            setAutoMarkedMap(existingAutoMap);
        } catch (error) {
            console.error('Error loading register list:', error);
        } finally {
            setIsLoading(false);
        }
    }, [classesLoaded, shouldLoadStudents, filterMode, resolvedClassGroupIds, activeSingleClassId, date, debouncedSearch]);

    useEffect(() => {
        fetchStudentsAndAttendance();
        fetchTakenSummary();
    }, [fetchStudentsAndAttendance, fetchTakenSummary]);

    // Auto-close finished classes (today) whenever tab loads or local clock ticks forward
    useEffect(() => {
        if (!classesLoaded || !isViewingToday) return;
        const hhmm = format(now, 'HH:mm');
        attendanceService.autoCloseFinished(date, hhmm, 0)
            .then((res) => {
                if (res && res.createdAbsences > 0) {
                    fetchStudentsAndAttendance();
                    fetchTakenSummary();
                }
            })
            .catch(() => {});
    }, [classesLoaded, isViewingToday, date, now.getMinutes(), fetchStudentsAndAttendance, fetchTakenSummary]);

    // Search club students for makeup / guest addition
    useEffect(() => {
        if (!isAddingGuest || !debouncedGuestQuery.trim()) {
            setGuestResults([]);
            return;
        }
        studentsService.getAll({ page: 1, limit: 8, search: debouncedGuestQuery.trim() })
            .then(r => setGuestResults(r.data || []))
            .catch(() => setGuestResults([]));
    }, [isAddingGuest, debouncedGuestQuery]);

    const displayedStudents = useMemo(() => {
        const baseIds = new Set(students.map(s => s.id));
        const uniqueExtras = extraStudents.filter(e => !baseIds.has(e.id));
        return [...students, ...uniqueExtras];
    }, [students, extraStudents]);

    const totalPages = Math.max(1, Math.ceil(displayedStudents.length / PAGE_SIZE));
    const safePage = Math.min(currentPage, totalPages);
    const paginatedStudents = useMemo(() => {
        const start = (safePage - 1) * PAGE_SIZE;
        return displayedStudents.slice(start, start + PAGE_SIZE);
    }, [displayedStudents, safePage]);
    const fromIndex = displayedStudents.length === 0 ? 0 : (safePage - 1) * PAGE_SIZE + 1;
    const toIndex = Math.min(safePage * PAGE_SIZE, displayedStudents.length);

    const selectSessionChip = (classGroupId: string) => {
        setSelectedClassId(classGroupId);
        setSelectedSlotKey('');
        setFilterMode('GROUP');
    };

    const resetToAuto = () => {
        setSelectedClassId('');
        setSelectedSlotKey('');
        setFilterMode('AUTO');
    };

    const toggleStatus = (studentId: string, status: AttendanceStatus) => {
        setStatuses(prev => ({ ...prev, [studentId]: status }));
        setAutoMarkedMap(prev => {
            if (!prev[studentId]) return prev;
            const next = { ...prev };
            delete next[studentId];
            return next;
        });
    };

    const handleMarkAllPresent = () => {
        const next: Record<string, AttendanceStatus> = { ...statuses };
        displayedStudents.forEach(s => {
            next[s.id] = AttendanceStatus.PRESENT;
        });
        setStatuses(next);
    };

    const handleAddGuestStudent = (student: any) => {
        setExtraStudents(prev => (prev.some(s => s.id === student.id) ? prev : [...prev, student]));
        setStatuses(prev => ({ ...prev, [student.id]: prev[student.id] || AttendanceStatus.PRESENT }));
        setGuestQuery('');
        setGuestResults([]);
        setIsAddingGuest(false);
    };

    const handleSaveBatch = async () => {
        const presentIds = displayedStudents
            .filter(s => statuses[s.id] === AttendanceStatus.PRESENT)
            .map(s => s.id);
        const lateIds = displayedStudents
            .filter(s => statuses[s.id] === AttendanceStatus.LATE)
            .map(s => s.id);
        const absentIds = displayedStudents
            .filter(s => statuses[s.id] === AttendanceStatus.ABSENT)
            .map(s => s.id);

        if (presentIds.length === 0 && lateIds.length === 0 && absentIds.length === 0) {
            Swal.fire('Atención', 'Marca al menos un alumno antes de guardar.', 'info');
            return;
        }

        setIsSaving(true);
        try {
            const classGroupId = activeSingleClassId || undefined;
            if (presentIds.length > 0) {
                await attendanceService.registerBatch(date, presentIds, AttendanceStatus.PRESENT, classGroupId);
            }
            if (lateIds.length > 0) {
                await attendanceService.registerBatch(date, lateIds, AttendanceStatus.LATE, classGroupId);
            }
            if (absentIds.length > 0) {
                await attendanceService.registerBatch(date, absentIds, AttendanceStatus.ABSENT, classGroupId);
            }
            Swal.fire({ icon: 'success', title: 'Asistencia guardada', timer: 1400, showConfirmButton: false });
            await Promise.all([fetchStudentsAndAttendance(), fetchTakenSummary()]);
        } catch (error: any) {
            Swal.fire('Error', error?.response?.data?.message || 'Error al guardar asistencia', 'error');
        } finally {
            setIsSaving(false);
        }
    };

    const presentCount = displayedStudents.filter(s => statuses[s.id] === AttendanceStatus.PRESENT).length;
    const lateCount = displayedStudents.filter(s => statuses[s.id] === AttendanceStatus.LATE).length;
    const absentCount = displayedStudents.filter(s => statuses[s.id] === AttendanceStatus.ABSENT).length;
    const unmarkedCount = Math.max(0, displayedStudents.length - presentCount - lateCount - absentCount);

    const weekdayLabel = getWeekdayLabelEs(date);
    const currentTimeLabel = format(now, 'HH:mm');
    const selectedClassObj = activeSingleClassId ? classes.find(c => c.id === activeSingleClassId) : null;
    const activeSession = activeSingleClassId ? scheduledSessions.find(s => s.classGroupId === activeSingleClassId) : null;

    const headerTitle = selectedClassObj ? selectedClassObj.name : 'Registro de Asistencia';

    return (
        <div className="space-y-4">
            {/* Unified Top Bar: Schedule Strip + Quick Actions (when loaded) */}
            <div className="theme-card-luxury relative overflow-hidden p-4 space-y-3.5">
                <span className="pointer-events-none absolute top-0 left-0 h-[2.5px] w-28 bg-gradient-to-r from-[var(--theme-primary)] via-[var(--theme-gold)] to-transparent" aria-hidden="true" />

                {/* Schedule Row */}
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-2">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-gray-400 mr-1.5 flex items-center gap-1.5">
                            <FiClock className="text-[var(--theme-primary)] text-xs" />
                            {isViewingToday ? `${weekdayLabel} · ${currentTimeLabel}` : weekdayLabel}
                        </span>

                        {!classesLoaded ? (
                            <div className="flex flex-wrap items-center gap-2 animate-pulse" aria-label="Cargando horarios...">
                                <div className="h-8 w-44 rounded-xl bg-gray-200/80" />
                                <div className="h-8 w-48 rounded-xl bg-gray-200/80" />
                                <div className="h-8 w-44 rounded-xl bg-gray-200/70" />
                            </div>
                        ) : scheduledSessions.length === 0 ? (
                            <span className="text-xs text-gray-500 bg-gray-50 border border-gray-200 rounded-lg px-3 py-1.5">
                                Sin clases programadas para {weekdayLabel.toLowerCase()}
                            </span>
                        ) : (
                            scheduledSessions.map((session) => {
                                const isSelected = activeSingleClassId === session.classGroupId && filterMode !== 'ALL';
                                const takenCount = takenClassCounts[session.classGroupId] || 0;

                                return (
                                    <button
                                        key={`${session.classGroupId}-${session.startTime}`}
                                        onClick={() => selectSessionChip(session.classGroupId)}
                                        className={`px-3 py-1.5 rounded-xl border text-left transition-all flex items-center gap-2 ${
                                            isSelected
                                                ? 'bg-gradient-to-r from-[var(--theme-primary)] to-[var(--theme-primary-dark)] text-white border-transparent shadow-sm'
                                                : session.phase === 'EN_CURSO'
                                                    ? 'bg-emerald-50/50 border-emerald-200 text-gray-800 hover:border-emerald-300'
                                                    : 'bg-gray-50/70 border-gray-200 text-gray-700 hover:bg-white hover:border-gray-300'
                                        }`}
                                    >
                                        <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                                            isSelected
                                                ? 'bg-white'
                                                : session.phase === 'EN_CURSO'
                                                    ? 'bg-emerald-500 animate-pulse'
                                                    : session.phase === 'PROXIMA'
                                                        ? 'bg-amber-400'
                                                        : 'bg-gray-300'
                                        }`} />
                                        <span className="text-xs font-bold whitespace-nowrap">{session.name}</span>
                                        <span className={`text-[11px] font-medium whitespace-nowrap ${isSelected ? 'text-white/80' : 'text-gray-400'}`}>
                                            {session.startTime}–{session.endTime}
                                        </span>
                                        <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-md whitespace-nowrap ${
                                            isSelected ? 'bg-white/20 text-white' : 'bg-white border border-gray-200 text-gray-500'
                                        }`}>
                                            {session.enrolled}
                                        </span>
                                        {takenCount > 0 && (
                                            <FiCheckCircle
                                                className={`text-xs shrink-0 ${isSelected ? 'text-white' : 'text-emerald-600'}`}
                                                title={`${takenCount} registrados`}
                                            />
                                        )}
                                    </button>
                                );
                            })
                        )}

                        {filterMode !== 'AUTO' && (
                            <button
                                onClick={resetToAuto}
                                className="px-2.5 py-1.5 rounded-lg text-[11px] font-semibold text-gray-500 hover:text-gray-800 hover:bg-gray-100 transition-colors"
                            >
                                Auto
                            </button>
                        )}
                    </div>
                </div>

                {/* Search + Primary Actions (only when students/class are loaded) */}
                {shouldLoadStudents && (
                    <div className="pt-3 border-t border-gray-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                        <div className="relative flex-1 min-w-0">
                            <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 text-sm" />
                            <input
                                type="text"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Buscar alumno en esta clase..."
                                className="w-full pl-9 pr-4 py-2 bg-gray-50/70 border border-gray-200 rounded-xl text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-[var(--theme-primary)]/15 focus:border-[var(--theme-primary)] transition-all"
                            />
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                            {activeSingleClassId && (
                                <button
                                    onClick={() => setIsAddingGuest(prev => !prev)}
                                    className="px-3.5 py-2 bg-white border border-gray-200 hover:border-gray-300 hover:bg-gray-50 text-gray-700 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors whitespace-nowrap"
                                >
                                    <FiUserPlus className="text-[var(--theme-primary)] text-sm" />
                                    Reposición
                                </button>
                            )}
                            <button
                                onClick={handleMarkAllPresent}
                                disabled={displayedStudents.length === 0}
                                className="px-3.5 py-2 bg-white border border-gray-200 hover:border-[var(--theme-gold)]/70 hover:bg-amber-50/30 text-gray-700 rounded-xl text-xs font-bold transition-all whitespace-nowrap disabled:opacity-45 disabled:cursor-not-allowed"
                            >
                                Todos Presentes
                            </button>
                            <button
                                onClick={handleSaveBatch}
                                disabled={isSaving || displayedStudents.length === 0}
                                className="px-4 py-2 bg-gradient-to-r from-[var(--theme-primary)] to-[var(--theme-primary-dark)] hover:brightness-110 text-white rounded-xl text-xs font-bold shadow-sm flex items-center gap-1.5 disabled:opacity-45 disabled:cursor-not-allowed transition-all whitespace-nowrap"
                            >
                                <FiSave />
                                <span>{isSaving ? 'Guardando...' : 'Guardar Asistencia'}</span>
                            </button>
                        </div>
                    </div>
                )}
            </div>

            {/* Loading Skeleton while fetching club schedules */}
            {!classesLoaded ? (
                <div className="theme-card-luxury relative overflow-hidden">
                    <span className="pointer-events-none absolute top-0 left-0 h-[2.5px] w-28 bg-gradient-to-r from-[var(--theme-primary)] via-[var(--theme-gold)] to-transparent z-20" aria-hidden="true" />
                    <div className="px-6 py-4 border-b border-gray-100 bg-gray-50/40 flex items-center justify-between animate-pulse">
                        <div className="space-y-1.5">
                            <div className="h-4 w-44 rounded bg-gray-200/90" />
                            <div className="h-3 w-32 rounded bg-gray-200/70" />
                        </div>
                        <div className="h-4 w-56 rounded bg-gray-200/70" />
                    </div>
                    <table className="w-full text-left border-collapse">
                        <tbody>
                            <SkeletonTableRows rows={5} columns={4} />
                        </tbody>
                    </table>
                </div>
            ) : !shouldLoadStudents ? (
                <div className="theme-card-luxury relative overflow-hidden p-12 sm:p-16 flex flex-col items-center justify-center text-center">
                    <span className="pointer-events-none absolute top-0 left-0 h-[2.5px] w-28 bg-gradient-to-r from-[var(--theme-primary)] via-[var(--theme-gold)] to-transparent" aria-hidden="true" />
                    <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-red-50 via-white to-amber-50 border border-amber-200/80 shadow-sm flex items-center justify-center mb-5 relative">
                        <span className="absolute -inset-1 rounded-[20px] bg-gradient-to-br from-[var(--theme-primary)]/10 to-[var(--theme-gold)]/15 -z-10" aria-hidden="true" />
                        <FiClock className="text-3xl text-[var(--theme-primary)]" />
                    </div>
                    <h3 className="text-xl font-extrabold text-gray-900 mb-2">
                        {isViewingToday
                            ? 'Sin clase en curso en este horario'
                            : `Selecciona un grupo u horario para el ${weekdayLabel}`}
                    </h3>
                    <p className="text-sm text-gray-500 max-w-md mb-6">
                        {isViewingToday
                            ? `Ahora es ${weekdayLabel} · ${currentTimeLabel}. No hay ningún grupo programado en este horario.`
                            : 'Para proteger el registro por horario, no se muestran alumnos automáticamente en fechas distintas a hoy.'}
                    </p>

                    {/* Next Upcoming Class Notice */}
                    {isViewingToday && nextUpcoming ? (
                        <div className="w-full max-w-lg mb-5 rounded-2xl border border-amber-200/80 bg-gradient-to-r from-amber-50/50 via-white to-red-50/40 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-left shadow-sm">
                            <div className="flex items-start gap-3">
                                <div className="w-10 h-10 rounded-xl bg-white border border-amber-200/80 flex items-center justify-center shrink-0 text-[var(--theme-primary)] shadow-sm">
                                    <FiCalendar className="text-lg" />
                                </div>
                                <div>
                                    <span className={`inline-block text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full mb-1 ${
                                        nextUpcoming.isToday
                                            ? 'bg-amber-100 text-amber-800'
                                            : 'bg-gray-100 text-gray-600'
                                    }`}>
                                        {nextUpcoming.isToday ? 'Próxima clase hoy' : 'Siguiente clase programada'}
                                    </span>
                                    <p className="text-sm font-extrabold text-gray-900 leading-tight">
                                        {nextUpcoming.session.name}
                                    </p>
                                    <p className="text-xs text-gray-600 mt-0.5">
                                        {nextUpcoming.dayLabel} · {nextUpcoming.session.startTime}–{nextUpcoming.session.endTime}
                                        {nextUpcoming.session.enrolled > 0 && ` · ${nextUpcoming.session.enrolled} alumnos`}
                                    </p>
                                    {nextUpcoming.isToday && nextUpcoming.minutesUntilOpen !== null && (
                                        <p className="text-[11px] font-semibold text-[var(--theme-primary)] mt-1">
                                            La lista se abrirá automáticamente {formatMinutesCountdown(nextUpcoming.minutesUntilOpen)} (a las {nextUpcoming.opensAt})
                                        </p>
                                    )}
                                </div>
                            </div>

                            {nextUpcoming.isToday && (
                                <button
                                    onClick={() => selectSessionChip(nextUpcoming.session.classGroupId)}
                                    className="px-4 py-2 rounded-xl bg-gradient-to-r from-[var(--theme-primary)] to-[var(--theme-primary-dark)] hover:brightness-110 text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-sm transition-all whitespace-nowrap shrink-0"
                                >
                                    Abrir lista ahora <FiArrowRight />
                                </button>
                            )}
                        </div>
                    ) : isViewingToday && classesError ? (
                        <div className="w-full max-w-lg mb-5 rounded-2xl border border-red-200 bg-red-50/50 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-left">
                            <div>
                                <p className="text-sm font-bold text-gray-800">No se pudieron cargar los horarios</p>
                                <p className="text-xs text-gray-500 mt-0.5">El servidor estaba reiniciando o sin conexión.</p>
                            </div>
                            <button
                                onClick={loadClasses}
                                className="px-4 py-2 rounded-xl bg-white border border-gray-200 hover:border-[var(--theme-primary)]/40 text-xs font-bold text-gray-800 flex items-center justify-center gap-1.5 shadow-sm whitespace-nowrap shrink-0"
                            >
                                Reintentar
                            </button>
                        </div>
                    ) : isViewingToday && uniqueSlots.length === 0 ? (
                        <div className="w-full max-w-lg mb-5 rounded-2xl border border-gray-200 bg-gray-50/70 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-left">
                            <div>
                                <p className="text-sm font-bold text-gray-800">Aún no hay horarios configurados</p>
                                <p className="text-xs text-gray-500 mt-0.5">Asigna días y horas a tus clases para activar la toma de lista automática.</p>
                            </div>
                            <Link
                                to="/club/classes"
                                className="px-4 py-2 rounded-xl bg-white border border-gray-200 hover:border-[var(--theme-primary)]/40 text-xs font-bold text-gray-800 flex items-center justify-center gap-1.5 shadow-sm whitespace-nowrap shrink-0"
                            >
                                Ir a Clases <FiArrowRight />
                            </Link>
                        </div>
                    ) : null}
                </div>
            ) : (
                /* Table Card */
                <div className="theme-card-luxury overflow-hidden flex flex-col relative">
                    <span className="pointer-events-none absolute top-0 left-0 h-[2.5px] w-28 bg-gradient-to-r from-[var(--theme-primary)] via-[var(--theme-gold)] to-transparent z-20" aria-hidden="true" />
                    {/* Header & Compact Summary */}
                    <div className="px-6 py-4 border-b border-gray-100 bg-gray-50/40 flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-3">
                            <span className="w-1 h-5 rounded-full bg-[var(--theme-primary)]" />
                            <div>
                                <div className="flex items-center gap-2">
                                    <h3 className="text-base font-extrabold text-gray-900">{headerTitle}</h3>
                                    {activeSession?.phase === 'EN_CURSO' && (
                                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-emerald-50 text-emerald-700 border border-emerald-200">
                                            En curso
                                        </span>
                                    )}
                                </div>
                                {activeSession && (
                                    <p className="text-xs text-gray-500">
                                        {weekdayLabel} · {activeSession.startTime} – {activeSession.endTime}
                                    </p>
                                )}
                            </div>
                        </div>
                        <div className="flex items-center gap-4 text-xs font-semibold text-gray-500">
                            <span><strong className="text-gray-900">{displayedStudents.length}</strong> alumnos</span>
                            <span className="h-3.5 w-px bg-gray-200" />
                            <span className="text-emerald-700"><strong>{presentCount}</strong> presentes</span>
                            {lateCount > 0 && (
                                <>
                                    <span className="h-3.5 w-px bg-gray-200" />
                                    <span className="text-amber-700"><strong>{lateCount}</strong> tarde</span>
                                </>
                            )}
                            <span className="h-3.5 w-px bg-gray-200" />
                            <span className="text-[var(--theme-primary)]"><strong>{absentCount}</strong> ausentes</span>
                            {unmarkedCount > 0 && (
                                <>
                                    <span className="h-3.5 w-px bg-gray-200" />
                                    <span><strong>{unmarkedCount}</strong> pendientes</span>
                                </>
                            )}
                        </div>
                    </div>

                    {/* Inline Guest / Makeup Student Adder */}
                    {isAddingGuest && activeSingleClassId && (
                        <div className="px-6 py-3 bg-amber-50/50 border-b border-amber-100 flex flex-col gap-2">
                            <div className="flex items-center gap-2">
                                <div className="relative flex-1 max-w-md">
                                    <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm" />
                                    <input
                                        type="text"
                                        value={guestQuery}
                                        onChange={(e) => setGuestQuery(e.target.value)}
                                        placeholder="Buscar alumno de otro grupo para reposición..."
                                        autoFocus
                                        className="w-full pl-9 pr-3 py-2 bg-white border border-amber-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-[var(--theme-gold)]/30"
                                    />
                                </div>
                                <button
                                    onClick={() => { setIsAddingGuest(false); setGuestQuery(''); }}
                                    className="p-2 text-gray-400 hover:text-gray-700 rounded-lg"
                                >
                                    <FiX />
                                </button>
                            </div>
                            {guestResults.length > 0 && (
                                <div className="flex flex-wrap gap-2">
                                    {guestResults.map(gs => {
                                        const gName = gs.user ? `${gs.user.firstName} ${gs.user.lastName}` : (gs.firstName || 'Alumno');
                                        const alreadyIn = displayedStudents.some(d => d.id === gs.id);
                                        return (
                                            <button
                                                key={gs.id}
                                                disabled={alreadyIn}
                                                onClick={() => handleAddGuestStudent(gs)}
                                                className="px-3 py-1.5 rounded-lg bg-white border border-gray-200 hover:border-[var(--theme-primary)] text-xs font-semibold text-gray-800 disabled:opacity-40 flex items-center gap-1.5 shadow-sm"
                                            >
                                                <FiUserPlus className="text-[var(--theme-primary)]" />
                                                <span>{gName}</span>
                                                {alreadyIn && <span className="text-[10px] text-gray-400">(en lista)</span>}
                                            </button>
                                        );
                                    })}
                                </div>
                            )}
                        </div>
                    )}

                    {/* List */}
                    <div className="flex-1 overflow-auto">
                        <table className="w-full text-left border-collapse min-w-[700px]">
                            <thead className="bg-white sticky top-0 z-10">
                                <tr className="border-b border-gray-100 text-[11px] uppercase tracking-wider text-gray-400 font-bold">
                                    <th className="py-3.5 pl-6 pr-4 w-[34%]">Alumno</th>
                                    <th className="py-3.5 px-4 w-[16%]">Cinturón</th>
                                    <th className="py-3.5 px-4 w-[24%]">Grupo y Horario</th>
                                    <th className="py-3.5 pl-4 pr-6 text-right w-[26%]">Asistencia</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100/80 text-sm">
                                {isLoading ? (
                                    <SkeletonTableRows rows={5} columns={4} />
                                ) : displayedStudents.length === 0 ? (
                                    <tr>
                                        <td colSpan={4} className="p-10 text-center text-gray-400">
                                            No hay alumnos inscritos en el grupo u horario seleccionado.
                                        </td>
                                    </tr>
                                ) : (
                                    paginatedStudents.map(student => {
                                        const name = student.user ? `${student.user.firstName} ${student.user.lastName}` : (student.firstName || 'Alumno');
                                        const initial = name.trim().charAt(0).toUpperCase() || 'A';
                                        const current = statuses[student.id];
                                        const isGuest = extraStudents.some(e => e.id === student.id) && !students.some(s => s.id === student.id);
                                        const meta = enrollmentMeta[student.id];
                                        return (
                                            <tr key={student.id} className="hover:bg-gray-50/70 transition-colors">
                                                <td className="py-3.5 pl-6 pr-4">
                                                    <div className="flex items-center gap-3">
                                                        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[var(--theme-primary)] to-[var(--theme-primary-dark)] text-white font-extrabold text-xs flex items-center justify-center shrink-0 shadow-sm">
                                                            {initial}
                                                        </div>
                                                        <div className="min-w-0">
                                                            <p className="font-bold text-gray-900 capitalize truncate flex items-center gap-1.5">
                                                                <span className="truncate">{name}</span>
                                                                {autoMarkedMap[student.id] && current === AttendanceStatus.ABSENT && (
                                                                    <span
                                                                        className="px-1.5 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider bg-gray-100 text-gray-500 border border-gray-200 shrink-0"
                                                                        title="Marcado ausente automáticamente al finalizar la clase"
                                                                    >
                                                                        Auto
                                                                    </span>
                                                                )}
                                                            </p>
                                                            <p className="text-[11px] text-gray-400 font-medium">
                                                                {student.customId ? `ID: ${student.customId}` : `ID: ${String(student.id).slice(0, 8)}`}
                                                            </p>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="py-3.5 px-4">
                                                    <span className="inline-flex items-center gap-2 px-2.5 py-1 rounded-lg text-[11px] font-semibold border border-gray-200 bg-white text-gray-700 capitalize">
                                                        <BeltIcon color={student.beltLevel || 'Blanco'} className="w-5 h-2" />
                                                        <span>{student.beltLevel || 'Blanco'}</span>
                                                    </span>
                                                </td>
                                                <td className="py-3.5 px-4">
                                                    {isGuest ? (
                                                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-amber-50 text-amber-700 border border-amber-200">
                                                            Reposición manual
                                                        </span>
                                                    ) : meta ? (
                                                        <div className="flex flex-col leading-snug">
                                                            <span className="text-xs font-bold text-gray-800 flex items-center gap-1.5">
                                                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
                                                                {meta.groupName}
                                                            </span>
                                                            <span className="text-[11px] text-gray-400 pl-3">
                                                                {weekdayLabel}{meta.scheduleLabel ? ` · ${meta.scheduleLabel}` : ''}
                                                            </span>
                                                        </div>
                                                    ) : (
                                                        <span className="text-xs text-gray-400">—</span>
                                                    )}
                                                </td>
                                                <td className="py-3.5 pl-4 pr-6 text-right">
                                                    <div className="inline-flex bg-white p-1 rounded-xl border border-gray-200/80 shadow-sm gap-1">
                                                        <button
                                                            onClick={() => toggleStatus(student.id, AttendanceStatus.PRESENT)}
                                                            className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1 transition-all ${
                                                                current === AttendanceStatus.PRESENT
                                                                    ? 'bg-emerald-600 text-white shadow-sm'
                                                                    : 'text-gray-500 hover:text-gray-800 hover:bg-gray-50'
                                                            }`}
                                                        >
                                                            <FiCheck /> Presente
                                                        </button>
                                                        <button
                                                            onClick={() => toggleStatus(student.id, AttendanceStatus.LATE)}
                                                            className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1 transition-all ${
                                                                current === AttendanceStatus.LATE
                                                                    ? 'bg-amber-500 text-white shadow-sm'
                                                                    : 'text-gray-500 hover:text-gray-800 hover:bg-gray-50'
                                                            }`}
                                                        >
                                                            <FiClock /> Tarde
                                                        </button>
                                                        <button
                                                            onClick={() => toggleStatus(student.id, AttendanceStatus.ABSENT)}
                                                            className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1 transition-all ${
                                                                current === AttendanceStatus.ABSENT
                                                                    ? 'bg-gradient-to-r from-[var(--theme-primary)] to-[var(--theme-primary-dark)] text-white shadow-sm'
                                                                    : 'text-gray-500 hover:text-gray-800 hover:bg-gray-50'
                                                            }`}
                                                        >
                                                            <FiX /> Ausente
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* Pagination Footer (10 students per page) */}
                    {displayedStudents.length > 0 && (
                        <div className="px-6 py-3.5 border-t border-gray-100 bg-gray-50/40 flex flex-col sm:flex-row items-center justify-between gap-3">
                            <p className="text-xs text-gray-500 font-medium">
                                Mostrando <strong className="text-gray-800">{fromIndex}–{toIndex}</strong> de <strong className="text-gray-800">{displayedStudents.length}</strong> alumnos
                            </p>
                            <div className="flex items-center gap-1.5">
                                <button
                                    onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                                    disabled={safePage === 1}
                                    className="px-3 py-1.5 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 text-gray-700 disabled:opacity-40 disabled:cursor-not-allowed transition-all text-xs flex items-center gap-1 font-semibold shadow-sm"
                                >
                                    <FiChevronLeft /> Anterior
                                </button>
                                <div className="flex items-center gap-1 px-1">
                                    {Array.from({ length: totalPages }, (_, i) => i + 1).map(pageNum => (
                                        <button
                                            key={pageNum}
                                            onClick={() => setCurrentPage(pageNum)}
                                            className={`w-7 h-7 rounded-lg text-xs font-bold transition-all ${
                                                safePage === pageNum
                                                    ? 'bg-gradient-to-r from-[var(--theme-primary)] to-[var(--theme-primary-dark)] text-white shadow-sm'
                                                    : 'bg-white border border-gray-200 text-gray-700 hover:bg-gray-50'
                                            }`}
                                        >
                                            {pageNum}
                                        </button>
                                    ))}
                                </div>
                                <button
                                    onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                                    disabled={safePage === totalPages}
                                    className="px-3 py-1.5 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 text-gray-700 disabled:opacity-40 disabled:cursor-not-allowed transition-all text-xs flex items-center gap-1 font-semibold shadow-sm"
                                >
                                    Siguiente <FiChevronRight />
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};
