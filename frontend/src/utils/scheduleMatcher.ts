import { format } from 'date-fns';

export type SessionPhase = 'EN_CURSO' | 'PROXIMA' | 'FINALIZADA' | 'PROGRAMADA';

export interface ScheduledSession {
    classGroup: any;
    classGroupId: string;
    name: string;
    startTime: string; // HH:mm
    endTime: string;   // HH:mm
    startMinutes: number;
    endMinutes: number;
    phase: SessionPhase;
    enrolled: number;
}

const WEEKDAY_NAMES_ES = [
    'domingo',
    'lunes',
    'martes',
    'miercoles',
    'jueves',
    'viernes',
    'sabado',
];

export function normalizeDay(day?: string): string {
    return (day || '')
        .trim()
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '');
}

export function getWeekdayNameEs(dateStr: string): string {
    const clean = (dateStr || '').split('T')[0];
    const [y, m, d] = clean.split('-').map(Number);
    const localDate = y && m && d ? new Date(y, m - 1, d, 12, 0, 0) : new Date();
    return WEEKDAY_NAMES_ES[localDate.getDay()];
}

export function getWeekdayLabelEs(dateStr: string): string {
    const key = getWeekdayNameEs(dateStr);
    const labels: Record<string, string> = {
        domingo: 'Domingo',
        lunes: 'Lunes',
        martes: 'Martes',
        miercoles: 'Miércoles',
        jueves: 'Jueves',
        viernes: 'Viernes',
        sabado: 'Sábado',
    };
    return labels[key] || key;
}

export function parseTimeToMinutes(timeStr?: string): number | null {
    if (!timeStr) return null;
    const parts = timeStr.trim().split(':');
    const hh = Number(parts[0]);
    const mm = Number(parts[1] || 0);
    if (Number.isNaN(hh) || Number.isNaN(mm)) return null;
    return hh * 60 + mm;
}

export function formatTimeShort(timeStr?: string): string {
    if (!timeStr) return '--:--';
    const parts = timeStr.trim().split(':');
    if (parts.length < 2) return timeStr;
    return `${parts[0].padStart(2, '0')}:${parts[1].padStart(2, '0')}`;
}

export function isTodayLocal(dateStr: string): boolean {
    const clean = (dateStr || '').split('T')[0];
    return clean === format(new Date(), 'yyyy-MM-dd');
}

/**
 * Matches all active class groups that have a scheduled session on the given date's weekday.
 * Uses local browser time (not UTC) and a ±toleranceMinutes window for EN_CURSO.
 */
export function getScheduledSessionsForDate(
    classes: any[],
    dateStr: string,
    toleranceMinutes: number = 0,
    now: Date = new Date()
): ScheduledSession[] {
    const targetDay = getWeekdayNameEs(dateStr);
    const isToday = isTodayLocal(dateStr);
    const nowMinutes = now.getHours() * 60 + now.getMinutes();

    const sessions: ScheduledSession[] = [];

    for (const cls of classes || []) {
        if (!cls) continue;
        if (cls.status && cls.status.toLowerCase() !== 'activa' && cls.status.toLowerCase() !== 'active') {
            continue;
        }

        const matchedSlots: { startTime: string; endTime: string; startMinutes: number; endMinutes: number }[] = [];

        // 1. Custom ClassSchedule rows
        if (Array.isArray(cls.schedules)) {
            for (const sch of cls.schedules) {
                if (normalizeDay(sch.dayOfWeek) === targetDay) {
                    const sMin = parseTimeToMinutes(sch.startTime);
                    const eMin = parseTimeToMinutes(sch.endTime);
                    if (sMin !== null && eMin !== null) {
                        matchedSlots.push({
                            startTime: formatTimeShort(sch.startTime),
                            endTime: formatTimeShort(sch.endTime),
                            startMinutes: sMin,
                            endMinutes: eMin,
                        });
                    }
                }
            }
        }

        // 2. ScheduleTemplate fallback / additional match
        const tpl = cls.scheduleTemplate;
        if (tpl) {
            const rawDays: string[] = Array.isArray(tpl.daysOfWeek)
                ? tpl.daysOfWeek
                : typeof tpl.daysOfWeek === 'string'
                    ? tpl.daysOfWeek.split(',')
                    : [];
            const hasDay = rawDays.some((d) => normalizeDay(d) === targetDay);
            if (hasDay) {
                const sMin = parseTimeToMinutes(tpl.startTime);
                const eMin = parseTimeToMinutes(tpl.endTime);
                if (sMin !== null && eMin !== null) {
                    const duplicate = matchedSlots.some(
                        (sl) => sl.startMinutes === sMin && sl.endMinutes === eMin
                    );
                    if (!duplicate) {
                        matchedSlots.push({
                            startTime: formatTimeShort(tpl.startTime),
                            endTime: formatTimeShort(tpl.endTime),
                            startMinutes: sMin,
                            endMinutes: eMin,
                        });
                    }
                }
            }
        }

        // Add each matched slot for this class
        for (const slot of matchedSlots) {
            let phase: SessionPhase = 'PROGRAMADA';
            if (isToday) {
                if (nowMinutes >= slot.startMinutes - toleranceMinutes && nowMinutes <= slot.endMinutes + toleranceMinutes) {
                    phase = 'EN_CURSO';
                } else if (nowMinutes < slot.startMinutes - toleranceMinutes) {
                    phase = 'PROXIMA';
                } else {
                    phase = 'FINALIZADA';
                }
            }

            sessions.push({
                classGroup: cls,
                classGroupId: cls.id,
                name: cls.name,
                startTime: slot.startTime,
                endTime: slot.endTime,
                startMinutes: slot.startMinutes,
                endMinutes: slot.endMinutes,
                phase,
                enrolled: Number(cls.enrolled ?? cls.students?.length ?? 0),
            });
        }
    }

    return sessions.sort((a, b) => a.startMinutes - b.startMinutes);
}

export interface UniqueScheduleSlot {
    key: string;       // e.g. "18:00-19:30"
    label: string;     // e.g. "18:00 – 19:30 (Adultos)"
    startTime: string;
    endTime: string;
    classGroupIds: string[];
}

/**
 * Returns ONLY a currently live (EN_CURSO) session.
 * Never falls back to PROXIMA or FINALIZADA so strict mode hides students when no class is live.
 */
export function getLiveSession(sessions: ScheduledSession[]): ScheduledSession | null {
    return sessions.find((s) => s.phase === 'EN_CURSO') || null;
}

/**
 * Extracts unique time slots across all active classes (from both schedules and scheduleTemplate)
 * so the Horario filter lets instructors pick any time range manually.
 */
export function getUniqueScheduleSlots(classes: any[]): UniqueScheduleSlot[] {
    const map = new Map<string, { startTime: string; endTime: string; classGroupIds: Set<string>; names: Set<string> }>();

    const register = (cls: any, startRaw?: string, endRaw?: string) => {
        const sMin = parseTimeToMinutes(startRaw);
        const eMin = parseTimeToMinutes(endRaw);
        if (sMin === null || eMin === null) return;
        const startTime = formatTimeShort(startRaw);
        const endTime = formatTimeShort(endRaw);
        const key = `${startTime}-${endTime}`;
        const existing = map.get(key) || { startTime, endTime, classGroupIds: new Set<string>(), names: new Set<string>() };
        existing.classGroupIds.add(cls.id);
        if (cls.name) existing.names.add(cls.name);
        map.set(key, existing);
    };

    for (const cls of classes || []) {
        if (!cls) continue;
        if (cls.status && cls.status.toLowerCase() !== 'activa' && cls.status.toLowerCase() !== 'active') {
            continue;
        }
        if (Array.isArray(cls.schedules)) {
            for (const sch of cls.schedules) {
                register(cls, sch.startTime, sch.endTime);
            }
        }
        if (cls.scheduleTemplate) {
            register(cls, cls.scheduleTemplate.startTime, cls.scheduleTemplate.endTime);
        }
    }

    return Array.from(map.entries())
        .map(([key, v]) => {
            const groupNames = Array.from(v.names).join(', ');
            return {
                key,
                startTime: v.startTime,
                endTime: v.endTime,
                classGroupIds: Array.from(v.classGroupIds),
                label: groupNames ? `${v.startTime}–${v.endTime} (${groupNames})` : `${v.startTime}–${v.endTime}`,
            };
        })
        .sort((a, b) => a.startTime.localeCompare(b.startTime));
}

export interface NextUpcomingSession {
    session: ScheduledSession;
    dateStr: string;
    dayLabel: string; // "Hoy", "Mañana", or weekday label
    isToday: boolean;
    opensAt: string;  // HH:mm (startMinutes - toleranceMinutes)
    minutesUntilOpen: number | null;
}

export function formatMinutesToTime(totalMinutes: number): string {
    const clamped = ((totalMinutes % 1440) + 1440) % 1440;
    const hh = String(Math.floor(clamped / 60)).padStart(2, '0');
    const mm = String(clamped % 60).padStart(2, '0');
    return `${hh}:${mm}`;
}

export function formatMinutesCountdown(totalMinutes: number): string {
    if (totalMinutes <= 0) return 'en menos de 1 min';
    const hours = Math.floor(totalMinutes / 60);
    const mins = totalMinutes % 60;
    if (hours === 0) return `en ${mins} min`;
    if (mins === 0) return `en ${hours} h`;
    return `en ${hours} h ${mins} min`;
}

/**
 * Finds the next upcoming session starting from today (PROXIMA),
 * or searches up to 7 days ahead in local time if no classes remain today.
 */
export function getNextUpcomingSession(
    classes: any[],
    toleranceMinutes: number = 0,
    now: Date = new Date()
): NextUpcomingSession | null {
    const nowMinutes = now.getHours() * 60 + now.getMinutes();

    for (let offset = 0; offset <= 7; offset++) {
        const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + offset, 12, 0, 0);
        const dateStr = format(d, 'yyyy-MM-dd');
        const sessions = getScheduledSessionsForDate(classes, dateStr, toleranceMinutes, now);

        if (offset === 0) {
            const upcomingToday = sessions.find((s) => s.phase === 'PROXIMA');
            if (upcomingToday) {
                const openMinutes = upcomingToday.startMinutes - toleranceMinutes;
                return {
                    session: upcomingToday,
                    dateStr,
                    dayLabel: 'Hoy',
                    isToday: true,
                    opensAt: formatMinutesToTime(openMinutes),
                    minutesUntilOpen: Math.max(0, openMinutes - nowMinutes),
                };
            }
        } else if (sessions.length > 0) {
            const first = sessions[0];
            const weekday = getWeekdayLabelEs(dateStr);
            const openMinutes = first.startMinutes - toleranceMinutes;
            return {
                session: first,
                dateStr,
                dayLabel: offset === 1 ? `Mañana (${weekday})` : weekday,
                isToday: false,
                opensAt: formatMinutesToTime(openMinutes),
                minutesUntilOpen: null,
            };
        }
    }

    return null;
}

/**
 * Picks the best default classGroupId for today:
 * 1) First EN_CURSO session
 * 2) First PROXIMA session
 * 3) Empty string ("Todos los alumnos") if none live/upcoming
 */
export function pickRecommendedSession(sessions: ScheduledSession[]): ScheduledSession | null {
    const live = sessions.find((s) => s.phase === 'EN_CURSO');
    if (live) return live;
    const upcoming = sessions.find((s) => s.phase === 'PROXIMA');
    if (upcoming) return upcoming;
    return null;
}
