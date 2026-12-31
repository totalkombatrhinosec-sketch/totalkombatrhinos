import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiChevronLeft, FiChevronRight, FiUsers } from 'react-icons/fi';
import {
    addDays,
    addMonths,
    addWeeks,
    eachDayOfInterval,
    endOfMonth,
    format,
    isSameDay,
    startOfMonth,
    startOfWeek,
    subDays,
    subMonths,
    subWeeks,
} from 'date-fns';
import { es } from 'date-fns/locale';
import { ClassGroup } from '../../../../services/classes.service';

interface Props {
    classes: ClassGroup[];
}

const WEEKDAY_NAMES = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];

export const ClassesCalendarView: React.FC<Props> = ({ classes }) => {
    const navigate = useNavigate();
    const [viewMode, setViewMode] = useState<'mes' | 'semana' | 'dia'>('semana');
    const [currentDate, setCurrentDate] = useState<Date>(new Date());

    const parseTime = (t: string) => {
        const [h, m] = t.split(':').map(Number);
        return h + (m || 0) / 60;
    };

    const getLevelColors = (level: string) => {
        const l = (level || '').toLowerCase();
        if (l.includes('novato') || l.includes('princip')) return 'bg-white border border-gray-200/90 border-l-[var(--theme-obsidian)] text-gray-900';
        if (l.includes('interm')) return 'bg-white border border-amber-200/90 border-l-[var(--theme-gold)] text-gray-900';
        if (l.includes('avanz')) return 'bg-white border border-red-200/90 border-l-[var(--theme-primary)] text-gray-900';
        if (l.includes('compet')) return 'bg-gradient-to-br from-[#0e0b0d] to-[#2b090f] border border-[var(--theme-gold)]/30 border-l-[var(--theme-gold)] text-white';
        return 'bg-white border border-gray-200/90 border-l-gray-400 text-gray-900';
    };

    // Dynamic hour range so late/early schedules always show up on the grid
    const { minHour, hours } = useMemo(() => {
        let minH = 16;
        let maxH = 22;
        classes.forEach((cls) => {
            const st = cls.scheduleTemplate?.startTime;
            const et = cls.scheduleTemplate?.endTime;
            if (st) minH = Math.min(minH, Math.floor(parseTime(st.slice(0, 5))));
            if (et) maxH = Math.max(maxH, Math.ceil(parseTime(et.slice(0, 5))));
        });
        minH = Math.max(0, minH);
        maxH = Math.min(23, Math.max(minH + 1, maxH));
        const arr: string[] = [];
        for (let h = minH; h <= maxH; h++) {
            arr.push(`${String(h).padStart(2, '0')}:00`);
        }
        return { minHour: minH, hours: arr };
    }, [classes]);

    const HOUR_HEIGHT = 50;

    const handlePrev = () => {
        if (viewMode === 'dia') setCurrentDate((d) => subDays(d, 1));
        else if (viewMode === 'mes') setCurrentDate((d) => subMonths(d, 1));
        else setCurrentDate((d) => subWeeks(d, 1));
    };

    const handleNext = () => {
        if (viewMode === 'dia') setCurrentDate((d) => addDays(d, 1));
        else if (viewMode === 'mes') setCurrentDate((d) => addMonths(d, 1));
        else setCurrentDate((d) => addWeeks(d, 1));
    };

    const handleToday = () => {
        setCurrentDate(new Date());
    };

    const headerTitleRaw = format(currentDate, 'MMMM yyyy', { locale: es });
    const headerTitle = headerTitleRaw.charAt(0).toUpperCase() + headerTitleRaw.slice(1);

    const visibleDates = useMemo(() => {
        if (viewMode === 'dia') {
            return [currentDate];
        }
        const weekStart = startOfWeek(currentDate, { weekStartsOn: 1 });
        return Array.from({ length: 6 }, (_, i) => addDays(weekStart, i));
    }, [currentDate, viewMode]);

    const monthDates = useMemo(() => {
        const start = startOfMonth(currentDate);
        const end = endOfMonth(currentDate);
        return eachDayOfInterval({ start, end });
    }, [currentDate]);

    const eventsByWeekday = useMemo(() => {
        const map: Record<string, any[]> = {};
        classes.forEach((cls) => {
            if (!cls.scheduleTemplate) return;
            const st = cls.scheduleTemplate.startTime.slice(0, 5);
            const et = cls.scheduleTemplate.endTime.slice(0, 5);
            const dur = parseTime(et) - parseTime(st);
            (cls.scheduleTemplate.daysOfWeek || []).forEach((dayName, idx) => {
                if (!map[dayName]) map[dayName] = [];
                map[dayName].push({
                    id: `${cls.id}-${idx}`,
                    classId: cls.id,
                    time: st,
                    duration: dur > 0 ? dur : 1,
                    title: cls.name,
                    level: cls.level,
                    color: getLevelColors(cls.level),
                    location: cls.location,
                    enrolled: cls.enrolled || 0,
                });
            });
        });
        return map;
    }, [classes]);

    return (
        <div className="theme-card-luxury overflow-hidden flex flex-col relative">
            <span className="pointer-events-none absolute top-0 left-0 h-[2.5px] w-32 bg-gradient-to-r from-[var(--theme-primary)] via-[var(--theme-gold)] to-transparent z-30" aria-hidden="true" />
            {/* Header del Calendario */}
            <div className="px-5 py-2.5 border-b border-gray-100 flex flex-wrap justify-between items-center gap-3 bg-gray-50/40 shrink-0">
                <div className="flex items-center gap-4">
                    <h2 className="text-xl font-extrabold text-gray-900 flex items-center gap-2">
                        <span className="w-1 h-5 rounded-full bg-[var(--theme-primary)]" />
                        <span>{headerTitle}</span>
                    </h2>
                    <div className="flex gap-1">
                        <button
                            type="button"
                            onClick={handlePrev}
                            aria-label="Anterior"
                            className="p-1.5 rounded-lg border border-gray-200 text-gray-500 hover:border-[var(--theme-gold)]/70 hover:text-[var(--theme-primary)] bg-white transition-colors"
                        >
                            <FiChevronLeft />
                        </button>
                        <button
                            type="button"
                            onClick={handleToday}
                            className="px-3 py-1.5 rounded-lg border border-gray-200 text-gray-700 text-xs font-bold hover:border-[var(--theme-gold)]/70 hover:text-[var(--theme-primary)] bg-white transition-colors"
                        >
                            Hoy
                        </button>
                        <button
                            type="button"
                            onClick={handleNext}
                            aria-label="Siguiente"
                            className="p-1.5 rounded-lg border border-gray-200 text-gray-500 hover:border-[var(--theme-gold)]/70 hover:text-[var(--theme-primary)] bg-white transition-colors"
                        >
                            <FiChevronRight />
                        </button>
                    </div>
                </div>

                <div className="flex bg-white p-1 rounded-xl border border-gray-200/80 shadow-sm gap-1">
                    <button
                        type="button"
                        onClick={() => setViewMode('mes')}
                        className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${viewMode === 'mes' ? 'bg-gradient-to-r from-[var(--theme-primary)] to-[var(--theme-primary-dark)] text-white shadow-sm' : 'text-gray-500 hover:text-gray-800 hover:bg-gray-50'}`}
                    >
                        Mes
                    </button>
                    <button
                        type="button"
                        onClick={() => setViewMode('semana')}
                        className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${viewMode === 'semana' ? 'bg-gradient-to-r from-[var(--theme-primary)] to-[var(--theme-primary-dark)] text-white shadow-sm' : 'text-gray-500 hover:text-gray-800 hover:bg-gray-50'}`}
                    >
                        Semana
                    </button>
                    <button
                        type="button"
                        onClick={() => setViewMode('dia')}
                        className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${viewMode === 'dia' ? 'bg-gradient-to-r from-[var(--theme-primary)] to-[var(--theme-primary-dark)] text-white shadow-sm' : 'text-gray-500 hover:text-gray-800 hover:bg-gray-50'}`}
                    >
                        Día
                    </button>
                </div>
            </div>

            {viewMode === 'mes' ? (
                <div className="flex-1 overflow-auto p-4 bg-gray-50/30">
                    <div className="grid grid-cols-7 gap-2 mb-2 text-center text-[11px] font-bold uppercase text-gray-400">
                        {['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'].map((d) => (
                            <div key={d}>{d}</div>
                        ))}
                    </div>
                    <div className="grid grid-cols-7 gap-2">
                        {Array.from({ length: monthDates[0].getDay() }).map((_, idx) => (
                            <div key={`pad-${idx}`} className="min-h-[96px] rounded-xl bg-gray-50/50 border border-dashed border-gray-100" />
                        ))}
                        {monthDates.map((dateObj) => {
                            const weekdayName = WEEKDAY_NAMES[dateObj.getDay()];
                            const dayEvents = eventsByWeekday[weekdayName] || [];
                            const isToday = isSameDay(dateObj, new Date());
                            return (
                                <div
                                    key={dateObj.toISOString()}
                                    className={`min-h-[96px] rounded-xl border p-2 bg-white flex flex-col gap-1 ${
                                        isToday ? 'border-[var(--theme-primary)] ring-1 ring-[var(--theme-primary)]/20' : 'border-gray-100'
                                    }`}
                                >
                                    <span className={`text-xs font-bold ${isToday ? 'text-[var(--theme-primary)]' : 'text-gray-700'}`}>
                                        {format(dateObj, 'd')}
                                    </span>
                                    <div className="space-y-1 overflow-y-auto max-h-16">
                                        {dayEvents.map((evt) => (
                                            <button
                                                key={evt.id}
                                                type="button"
                                                onClick={() => navigate(`/club/courses/${evt.classId}`)}
                                                className={`w-full text-left px-1.5 py-0.5 rounded text-[10px] font-semibold truncate border-l-2 ${evt.color}`}
                                            >
                                                {evt.time} {evt.title}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            ) : (
                <div className="flex-1 overflow-auto bg-gray-50/30 flex">
                    {/* Columna de Horas */}
                    <div className="w-16 border-r border-gray-100 bg-white sticky left-0 z-20">
                        <div className="h-10 border-b border-gray-100"></div>
                        {hours.map((hour) => (
                            <div key={hour} className="border-b border-gray-100 flex items-start justify-center pt-1" style={{ height: `${HOUR_HEIGHT}px` }}>
                                <span className="text-[10px] font-bold text-gray-400">{hour}</span>
                            </div>
                        ))}
                    </div>

                    {/* Columnas de Días */}
                    <div className={`flex-1 flex ${viewMode === 'semana' ? 'min-w-[800px]' : ''}`}>
                        {visibleDates.map((dateObj) => {
                            const weekdayName = WEEKDAY_NAMES[dateObj.getDay()];
                            const dayShort = format(dateObj, 'EEE', { locale: es });
                            const dayNum = format(dateObj, 'd');
                            const isToday = isSameDay(dateObj, new Date());
                            const dayEvents = eventsByWeekday[weekdayName] || [];

                            return (
                                <div key={dateObj.toISOString()} className="flex-1 border-r border-gray-100 relative min-w-[120px]">
                                    {/* Cabecera del día */}
                                    <div className={`h-10 border-b sticky top-0 z-10 flex flex-col items-center justify-center ${isToday ? 'bg-gradient-to-b from-red-50 to-amber-50/40 border-b-2 border-b-[var(--theme-primary)]' : 'bg-white border-gray-100'}`}>
                                        <span className={`text-[9px] uppercase font-bold leading-none ${isToday ? 'text-[var(--theme-primary)]' : 'text-gray-400'}`}>
                                            {dayShort}
                                        </span>
                                        <span className={`text-sm font-black leading-tight ${isToday ? 'text-[var(--theme-primary)]' : 'text-gray-700'}`}>
                                            {dayNum}
                                        </span>
                                    </div>

                                    {/* Celdas de horas para este día */}
                                    <div className="relative">
                                        {hours.map((hour) => (
                                            <div key={hour} className="border-b border-gray-100/50" style={{ height: `${HOUR_HEIGHT}px` }}></div>
                                        ))}

                                        {/* Eventos superpuestos */}
                                        {dayEvents.map((evt) => {
                                            const startVal = parseTime(evt.time);
                                            const topOffset = (startVal - minHour) * HOUR_HEIGHT;
                                            const height = Math.max(36, evt.duration * HOUR_HEIGHT);

                                            return (
                                                <div
                                                    key={evt.id}
                                                    onClick={() => navigate(`/club/courses/${evt.classId}`)}
                                                    className={`absolute left-1 right-1 px-2 py-1.5 rounded-lg border-l-4 shadow-sm cursor-pointer hover:shadow-md transition-shadow group overflow-hidden flex flex-col justify-between ${evt.color}`}
                                                    style={{ top: `${topOffset + 2}px`, height: `${height - 4}px` }}
                                                >
                                                    <div className="flex justify-between items-center gap-1.5 min-w-0">
                                                        <h4 className="font-bold text-[11px] leading-tight truncate">{evt.title}</h4>
                                                        <span className="text-[9px] font-black opacity-60 shrink-0">{evt.time}</span>
                                                    </div>
                                                    <div className="flex items-center justify-between gap-2 text-[10px] leading-tight opacity-75 min-w-0">
                                                        <span className="truncate">{evt.level}</span>
                                                        <span className="flex items-center gap-1 font-semibold shrink-0"><FiUsers className="text-[10px]" /> {evt.enrolled}</span>
                                                    </div>

                                                    {/* Hover Actions */}
                                                    <div className="absolute inset-0 bg-white/90 backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                                                        <button
                                                            type="button"
                                                            onClick={(e) => {
                                                                e.stopPropagation();
                                                                navigate(`/club/courses/${evt.classId}`);
                                                            }}
                                                            className="px-2 py-1 bg-[var(--theme-primary)] text-white rounded text-[10px] font-bold shadow-sm"
                                                        >
                                                            Ver
                                                        </button>
                                                        <button
                                                            type="button"
                                                            onClick={(e) => {
                                                                e.stopPropagation();
                                                                navigate(`/club/courses/${evt.classId}`);
                                                            }}
                                                            className="px-2 py-1 bg-white border border-gray-200 text-gray-700 rounded text-[10px] font-bold shadow-sm"
                                                        >
                                                            Editar
                                                        </button>
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            )}
        </div>
    );
};
