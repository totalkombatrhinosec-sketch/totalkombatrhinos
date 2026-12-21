import React from 'react';
import { FiAward, FiUser } from 'react-icons/fi';
import type { ClassGroup } from '../../../../services/classes.service';

interface Props {
    classData?: ClassGroup | null;
}

export const ClassInstructorTab: React.FC<Props> = ({ classData }) => {
    return (
        <div className="theme-card-luxury p-6">
            <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-2xl bg-red-100 text-[var(--theme-primary)] flex items-center justify-center text-2xl">
                    <FiUser />
                </div>
                <div>
                    <h3 className="text-lg font-bold text-gray-900">{classData?.instructorName || 'Sin instructor asignado'}</h3>
                    <p className="text-sm text-gray-500 flex items-center gap-1.5 mt-1">
                        <FiAward className="text-[var(--theme-primary)]" /> {classData?.instructorDegree || 'Grado por definir'}
                    </p>
                </div>
            </div>
        </div>
    );
};
