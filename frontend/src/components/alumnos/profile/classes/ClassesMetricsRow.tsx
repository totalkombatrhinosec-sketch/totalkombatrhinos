import React from 'react';
import { FiClock, FiUsers, FiActivity, FiCalendar } from 'react-icons/fi';
import { StudentClassGroup } from '../../../../services/students.service';

interface Props {
    classes?: StudentClassGroup[];
}

export const ClassesMetricsRow: React.FC<Props> = ({ classes = [] }) => {
    // Frecuencia Semanal
    const allDays = new Set<string>();
    classes.forEach(c => {
        c.classGroup?.scheduleTemplate?.daysOfWeek?.forEach((d: string) => allDays.add(d));
    });
    const daysArray = Array.from(allDays);
    const classesCount = classes.length > 0 ? daysArray.length : 0;
    
    // Grupo Principal
    const mainGroup = classes.length > 0 ? classes[0].classGroup : null;
    
    // Next Class Helper
    const todayStr = new Date().toLocaleDateString('es-ES', { weekday: 'long' });
    const todayCap = todayStr.charAt(0).toUpperCase() + todayStr.slice(1);
    
    let nextClassStr = 'Sin clases hoy';
    let nextClassTime = 'N/A';
    
    if (mainGroup?.scheduleTemplate?.daysOfWeek?.includes(todayCap)) {
        nextClassStr = 'Hoy';
        nextClassTime = `A las ${mainGroup.scheduleTemplate.startTime.slice(0,5)} hrs`;
    }

    return (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-6 mt-5">

            <div className="theme-card-luxury p-4 flex flex-col justify-between min-w-0">
                <span className="pointer-events-none absolute top-0 left-0 h-[2.5px] w-20 bg-gradient-to-r from-[var(--theme-primary)] via-[var(--theme-gold)] to-transparent" aria-hidden="true" />
                <div>
                    <div className="flex items-center gap-2.5 mb-2.5">
                        <div className="theme-squircle-red w-9 h-9 rounded-xl text-white flex items-center justify-center -rotate-3 shrink-0">
                            <FiClock className="text-base" />
                        </div>
                        <h3 className="text-xs font-bold text-gray-500 leading-tight">Frecuencia semanal</h3>
                    </div>
                    <p className="text-xl font-black text-gray-900 leading-snug truncate">{classesCount} clases</p>
                </div>
                <p className="text-[11px] text-gray-500 mt-2.5 pt-2 border-t border-gray-100 leading-snug truncate">{daysArray.join(', ') || 'Sin horario'}</p>
            </div>

            <div className="theme-card-luxury p-4 flex flex-col justify-between min-w-0">
                <span className="pointer-events-none absolute top-0 left-0 h-[2.5px] w-20 bg-gradient-to-r from-[var(--theme-gold)] via-[var(--theme-primary)] to-transparent" aria-hidden="true" />
                <div>
                    <div className="flex items-center gap-2.5 mb-2.5">
                        <div className="theme-squircle-gold w-9 h-9 rounded-xl text-gray-950 flex items-center justify-center -rotate-3 shrink-0">
                            <FiUsers className="text-base" />
                        </div>
                        <h3 className="text-xs font-bold text-gray-500 leading-tight">Grupo principal</h3>
                    </div>
                    <p className="text-lg font-black text-gray-900 leading-snug truncate">{mainGroup?.name || 'No asignado'}</p>
                </div>
                <p className="text-[11px] text-gray-500 mt-2.5 pt-2 border-t border-gray-100 leading-snug truncate">Profesor: {mainGroup?.instructorName || 'N/A'}</p>
            </div>

            <div className="theme-card-luxury p-4 flex flex-col justify-between min-w-0">
                <span className="pointer-events-none absolute top-0 left-0 h-[2.5px] w-20 bg-gradient-to-r from-[var(--theme-obsidian)] via-[var(--theme-gold)] to-transparent" aria-hidden="true" />
                <div>
                    <div className="flex items-center gap-2.5 mb-2.5">
                        <div className="theme-squircle-dark w-9 h-9 rounded-xl text-white flex items-center justify-center -rotate-3 shrink-0">
                            <FiActivity className="text-base" />
                        </div>
                        <h3 className="text-xs font-bold text-gray-500 leading-tight">Intensidad</h3>
                    </div>
                    <p className="text-lg font-black text-gray-900 leading-snug truncate">{mainGroup?.level || 'N/A'}</p>
                </div>
                <p className="text-[11px] text-gray-500 mt-2.5 pt-2 border-t border-gray-100 leading-snug truncate">Cinturones: {mainGroup?.beltColor || 'Todos'}</p>
            </div>

            <div className="theme-card-luxury p-4 flex flex-col justify-between min-w-0">
                <span className="pointer-events-none absolute top-0 left-0 h-[2.5px] w-20 bg-gradient-to-r from-[var(--theme-gold)] via-[var(--theme-obsidian)] to-transparent" aria-hidden="true" />
                <div>
                    <div className="flex items-center gap-2.5 mb-2.5">
                        <div className="theme-squircle-red w-9 h-9 rounded-xl text-white flex items-center justify-center -rotate-3 shrink-0">
                            <FiCalendar className="text-base" />
                        </div>
                        <h3 className="text-xs font-bold text-gray-500 leading-tight">Siguiente clase</h3>
                    </div>
                    <p className="text-lg font-black text-gray-900 leading-snug truncate">{nextClassStr}</p>
                </div>
                <p className="text-[11px] text-gray-500 mt-2.5 pt-2 border-t border-gray-100 leading-snug truncate">{nextClassTime}</p>
            </div>

        </div>
    );
};
