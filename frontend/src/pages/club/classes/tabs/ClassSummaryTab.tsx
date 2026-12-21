import React from 'react';
import { FiUsers, FiClock, FiMapPin, FiAward } from 'react-icons/fi';
import type { ClassGroup } from '../../../../services/classes.service';

interface Props {
    classData?: ClassGroup | null;
}

export const ClassSummaryTab: React.FC<Props> = ({ classData }) => {
    const enrolled = classData?.enrolled ?? 0;
    const capacity = classData?.capacity ?? 20;
    const occupancy = capacity > 0 ? Math.round((enrolled / capacity) * 100) : 0;

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
                <div className="flex items-center gap-3 text-[var(--theme-primary)] mb-2">
                    <FiUsers className="text-xl" />
                    <span className="text-xs font-bold uppercase text-gray-500">Inscritos</span>
                </div>
                <p className="text-3xl font-bold text-gray-900">{enrolled} / {capacity}</p>
                <p className="text-xs text-gray-500 mt-1">{occupancy}% de ocupación</p>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
                <div className="flex items-center gap-3 text-blue-600 mb-2">
                    <FiClock className="text-xl" />
                    <span className="text-xs font-bold uppercase text-gray-500">Horario</span>
                </div>
                <p className="text-lg font-bold text-gray-900">
                    {classData?.scheduleTemplate
                        ? `${classData.scheduleTemplate.startTime} - ${classData.scheduleTemplate.endTime}`
                        : 'Sin horario'}
                </p>
                <p className="text-xs text-gray-500 mt-1">
                    {classData?.scheduleTemplate?.days?.join(', ') || 'Días por definir'}
                </p>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
                <div className="flex items-center gap-3 text-green-600 mb-2">
                    <FiMapPin className="text-xl" />
                    <span className="text-xs font-bold uppercase text-gray-500">Ubicación</span>
                </div>
                <p className="text-lg font-bold text-gray-900">{classData?.location || 'Dojo Central'}</p>
                <p className="text-xs text-gray-500 mt-1">{classData?.subtitle || 'Entrenamiento regular'}</p>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
                <div className="flex items-center gap-3 text-orange-600 mb-2">
                    <FiAward className="text-xl" />
                    <span className="text-xs font-bold uppercase text-gray-500">Nivel / Cinturones</span>
                </div>
                <p className="text-lg font-bold text-gray-900">{classData?.level || 'General'}</p>
                <p className="text-xs text-gray-500 mt-1">{classData?.beltColor || 'Todos'}</p>
            </div>
        </div>
    );
};
