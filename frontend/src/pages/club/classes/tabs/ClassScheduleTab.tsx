import React from 'react';
import { FiCalendar, FiClock, FiMapPin } from 'react-icons/fi';
import type { ClassGroup } from '../../../../services/classes.service';

interface Props {
    classData?: ClassGroup | null;
}

export const ClassScheduleTab: React.FC<Props> = ({ classData }) => {
    const tpl = classData?.scheduleTemplate;
    return (
        <div className="theme-card-luxury p-6 space-y-4">
            <h3 className="text-lg font-bold text-gray-900">Horario de Entrenamiento</h3>
            {tpl ? (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="p-4 rounded-xl bg-gray-50 border border-gray-100">
                        <p className="text-xs text-gray-500 flex items-center gap-1.5"><FiCalendar /> Días</p>
                        <p className="font-bold text-gray-800 mt-1">{tpl.days?.join(', ') || 'Sin días'}</p>
                    </div>
                    <div className="p-4 rounded-xl bg-gray-50 border border-gray-100">
                        <p className="text-xs text-gray-500 flex items-center gap-1.5"><FiClock /> Horario</p>
                        <p className="font-bold text-gray-800 mt-1">{tpl.startTime} - {tpl.endTime}</p>
                    </div>
                    <div className="p-4 rounded-xl bg-gray-50 border border-gray-100">
                        <p className="text-xs text-gray-500 flex items-center gap-1.5"><FiMapPin /> Ubicación</p>
                        <p className="font-bold text-gray-800 mt-1">{classData?.location || 'Dojo Central'}</p>
                    </div>
                </div>
            ) : (
                <p className="text-sm text-gray-400">Esta clase no tiene una plantilla de horario asignada.</p>
            )}
        </div>
    );
};
