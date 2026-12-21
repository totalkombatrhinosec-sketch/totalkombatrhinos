import React, { useMemo } from 'react';
import { FiClock, FiMapPin, FiInbox } from 'react-icons/fi';
import { StudentClassGroup } from '../../../../services/students.service';

interface Props {
    classes?: StudentClassGroup[];
    isLoading?: boolean;
}

export const WeeklyScheduleCard: React.FC<Props> = ({ classes = [], isLoading = false }) => {
    const schedule = useMemo(() => {
        const daysOrder = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];
        const builtSchedule = daysOrder.map(day => ({ day, hasClass: false, sessions: [] as any[] }));

        classes.forEach(enrollment => {
            const classGrp = enrollment.classGroup;
            if (!classGrp || !classGrp.scheduleTemplate) return;

            const t = classGrp.scheduleTemplate;
            t.daysOfWeek?.forEach((dayOfWeek: string) => {
                const dayObj = builtSchedule.find(d => d.day === dayOfWeek);
                if (dayObj) {
                    dayObj.hasClass = true;
                    dayObj.sessions.push({
                        time: `${t.startTime.substring(0, 5)} - ${t.endTime.substring(0, 5)}`,
                        name: classGrp.name,
                        instructor: classGrp.instructorName || 'No asignado'
                    });
                }
            });
        });

        // Sort sessions in each day by time
        builtSchedule.forEach(d => {
            d.sessions.sort((a, b) => a.time.localeCompare(b.time));
        });

        return builtSchedule;
    }, [classes]);

    return (
        <div className="theme-card-luxury p-6 flex flex-col min-w-0">
            <span className="pointer-events-none absolute top-0 left-0 h-[2.5px] w-28 bg-gradient-to-r from-[var(--theme-primary)] via-[var(--theme-gold)] to-transparent" aria-hidden="true" />
            <h3 className="text-sm font-extrabold text-gray-900 mb-6 flex items-center gap-2">
                <span className="w-1 h-4 rounded-full bg-[var(--theme-primary)]" />
                <span>Cronograma Semanal</span>
            </h3>
            
            {isLoading ? (
                <div className="space-y-3 animate-pulse flex-grow">
                    {[1, 2, 3].map((i) => (
                        <div key={i} className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-6 p-4 rounded-xl border border-gray-100 bg-gray-50/50">
                            <div className="h-4 w-20 rounded bg-gray-200" />
                            <div className="flex-1 space-y-2">
                                <div className="h-3.5 w-48 rounded bg-gray-200/80" />
                                <div className="h-3 w-32 rounded bg-gray-100" />
                            </div>
                        </div>
                    ))}
                </div>
            ) : schedule.every(d => !d.hasClass) ? (
                <div className="flex-grow flex flex-col items-center justify-center text-center p-8">
                    <div className="bg-gray-50 p-4 rounded-full mb-4">
                        <FiInbox className="text-3xl text-gray-400" />
                    </div>
                    <p className="text-sm font-semibold text-gray-700">Sin cronograma</p>
                    <p className="text-xs text-gray-500 mt-1 max-w-[200px]">El alumno no está asignado a ninguna clase o grupo.</p>
                </div>
            ) : (
                <div className="space-y-3 flex-grow">
                    {schedule.filter(d => d.hasClass).map((slot, i) => (
                        <div key={i} className="flex flex-col sm:flex-row sm:items-start gap-3 sm:gap-6 p-4 rounded-xl border border-gray-100 bg-gray-50/50 hover:bg-gray-50 transition-colors">
                            <div className="w-24 flex-shrink-0 font-bold text-sm text-[var(--theme-primary)] pt-1">
                                {slot.day}
                            </div>
                            
                            <div className="flex-grow space-y-3">
                                {slot.sessions.map((session, sIdx) => (
                                    <div key={sIdx} className={`flex flex-wrap items-center gap-x-6 gap-y-2 ${sIdx > 0 ? 'pt-3 border-t border-gray-200' : ''}`}>
                                        <span className="font-bold text-gray-800 text-sm min-w-[120px]">{session.name}</span>
                                        <div className="flex items-center gap-1.5 text-xs text-gray-600 bg-white px-2.5 py-1 rounded-md border border-gray-200 shadow-sm">
                                            <FiClock className="text-[var(--theme-primary)]" />
                                            <span className="font-medium">{session.time}</span>
                                        </div>
                                        <div className="flex items-center gap-2 text-xs text-gray-600">
                                            <img src={`https://ui-avatars.com/api/?name=${session.instructor.replace(' ', '+')}&background=random&size=20`} alt={session.instructor} className="w-5 h-5 rounded-full border border-gray-200" />
                                            <span className="font-medium">{session.instructor}</span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};
