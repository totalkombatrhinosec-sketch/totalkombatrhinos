import React from 'react';
import { FiCalendar, FiUsers, FiTrendingUp, FiActivity, FiPieChart } from 'react-icons/fi';
import { ClassGroup } from '../../../../services/classes.service';

interface Props {
    classes: ClassGroup[];
}

export const ClassesMetrics: React.FC<Props> = ({ classes }) => {
    const activeClasses = classes.filter(c => c.status === 'Activa').length;
    
    const today = new Date().toLocaleDateString('es-ES', { weekday: 'long' });
    const todayCapitalized = today.charAt(0).toUpperCase() + today.slice(1);
    const classesToday = classes.filter(c => c.scheduleTemplate?.daysOfWeek.includes(todayCapitalized)).length;

    const totalCapacity = classes.reduce((acc, c) => acc + (c.capacity || 0), 0);
    const totalEnrolled = classes.reduce((acc, c) => acc + (c.enrolled || 0), 0);
    const capacityPercentage = totalCapacity > 0 ? Math.round((totalEnrolled / totalCapacity) * 100) : 0;

    return (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 mb-6">
            
            {/* Clases Activas */}
            <div className="theme-card-luxury p-4 flex flex-col justify-between min-w-0">
                <span className="pointer-events-none absolute top-0 left-0 h-[2.5px] w-20 bg-gradient-to-r from-[var(--theme-primary)] via-[var(--theme-gold)] to-transparent" aria-hidden="true" />
                <div>
                    <div className="flex items-center gap-2.5 mb-2.5">
                        <div className="theme-squircle-red w-9 h-9 rounded-xl text-white flex items-center justify-center -rotate-3 shrink-0">
                            <FiCalendar className="text-base" />
                        </div>
                        <h3 className="text-xs font-bold text-gray-500 leading-tight">Clases activas</h3>
                    </div>
                    <p className="text-2xl font-black text-gray-900 leading-snug">{activeClasses}</p>
                </div>
                <p className="text-[11px] text-emerald-600 font-semibold mt-2.5 pt-2 border-t border-gray-100 leading-snug">Total de clases creadas</p>
            </div>

            {/* Clases de hoy */}
            <div className="theme-card-luxury p-4 flex flex-col justify-between min-w-0">
                <span className="pointer-events-none absolute top-0 left-0 h-[2.5px] w-20 bg-gradient-to-r from-[var(--theme-gold)] via-[var(--theme-primary)] to-transparent" aria-hidden="true" />
                <div>
                    <div className="flex items-center gap-2.5 mb-2.5">
                        <div className="theme-squircle-gold w-9 h-9 rounded-xl text-gray-950 flex items-center justify-center -rotate-3 shrink-0">
                            <FiUsers className="text-base" />
                        </div>
                        <h3 className="text-xs font-bold text-gray-500 leading-tight">Clases de hoy</h3>
                    </div>
                    <p className="text-2xl font-black text-gray-900 leading-snug">{classesToday}</p>
                </div>
                <p className="text-[11px] text-gray-500 mt-2.5 pt-2 border-t border-gray-100 leading-snug capitalize">Programadas para {today}</p>
            </div>

            {/* Alumnos inscritos */}
            <div className="theme-card-luxury p-4 flex flex-col justify-between min-w-0">
                <span className="pointer-events-none absolute top-0 left-0 h-[2.5px] w-20 bg-gradient-to-r from-[var(--theme-obsidian)] via-[var(--theme-gold)] to-transparent" aria-hidden="true" />
                <div>
                    <div className="flex items-center gap-2.5 mb-2.5">
                        <div className="theme-squircle-dark w-9 h-9 rounded-xl text-white flex items-center justify-center -rotate-3 shrink-0">
                            <FiUsers className="text-base" />
                        </div>
                        <h3 className="text-xs font-bold text-gray-500 leading-tight">Alumnos inscritos</h3>
                    </div>
                    <p className="text-2xl font-black text-gray-900 leading-snug">{totalEnrolled}</p>
                </div>
                <p className="text-[11px] text-gray-500 mt-2.5 pt-2 border-t border-gray-100 leading-snug">En todas las clases</p>
            </div>

            {/* Promedio de asistencia */}
            <div className="theme-card-luxury p-4 flex flex-col justify-between min-w-0">
                <span className="pointer-events-none absolute top-0 left-0 h-[2.5px] w-20 bg-gradient-to-r from-[var(--theme-gold)] via-[var(--theme-primary)] to-transparent" aria-hidden="true" />
                <div>
                    <div className="flex items-center gap-2.5 mb-2.5">
                        <div className="theme-squircle-gold w-9 h-9 rounded-xl text-gray-950 flex items-center justify-center -rotate-3 shrink-0">
                            <FiTrendingUp className="text-base" />
                        </div>
                        <h3 className="text-xs font-bold text-gray-500 leading-tight">Promedio asistencia</h3>
                    </div>
                    <p className="text-2xl font-black text-gray-900 leading-snug">92%</p>
                </div>
                <p className="text-[11px] text-emerald-600 font-semibold mt-2.5 pt-2 border-t border-gray-100 leading-snug">+4% vs. semana anterior</p>
            </div>

            {/* Capacidad ocupada */}
            <div className="theme-card-luxury p-4 flex flex-col justify-between min-w-0">
                <span className="pointer-events-none absolute top-0 left-0 h-[2.5px] w-20 bg-gradient-to-r from-[var(--theme-primary)] via-[var(--theme-gold)] to-transparent" aria-hidden="true" />
                <div>
                    <div className="flex items-center gap-2.5 mb-2.5">
                        <div className="theme-squircle-red w-9 h-9 rounded-xl text-white flex items-center justify-center -rotate-3 shrink-0">
                            <FiPieChart className="text-base" />
                        </div>
                        <h3 className="text-xs font-bold text-gray-500 leading-tight">Capacidad ocupada</h3>
                    </div>
                    <p className="text-2xl font-black text-gray-900 leading-snug">{capacityPercentage}%</p>
                </div>
                <div className="mt-2.5 pt-2 border-t border-gray-100">
                    <div className="w-full bg-gray-100 rounded-full h-1.5 overflow-hidden">
                        <div className="bg-gradient-to-r from-[var(--theme-primary)] to-[var(--theme-gold)] h-1.5 rounded-full" style={{ width: `${capacityPercentage}%` }}></div>
                    </div>
                    <p className="text-[10px] text-gray-500 font-medium mt-1">{totalEnrolled} / {totalCapacity} cupos</p>
                </div>
            </div>

        </div>
    );
};
