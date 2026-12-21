import React, { useEffect, useState } from 'react';
import { FiUsers, FiUserCheck, FiUserX, FiUser } from 'react-icons/fi';
import { studentsService } from '../../services/students.service';

interface Props {
    total?: number;
}

export const StudentSummaryWidget: React.FC<Props> = ({ total }) => {
    const [summary, setSummary] = useState({ total: total ?? 0, active: 0, inactive: 0, trial: 0 });
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        setIsLoading(true);
        studentsService.getSummary()
            .then(setSummary)
            .catch(() => {})
            .finally(() => setIsLoading(false));
    }, [total]);

    return (
        <div className="theme-card-luxury p-5 sm:p-6">
            <span
                className="pointer-events-none absolute top-0 left-0 h-[2.5px] w-24 bg-gradient-to-r from-[var(--theme-gold)] via-[var(--theme-primary)] to-transparent"
                aria-hidden="true"
            />
            <h3 className="text-base font-extrabold text-gray-900 mb-5 flex items-center gap-2.5">
                <span className="w-1 h-5 rounded-full bg-[var(--theme-primary)]" />
                <span>Resumen de Alumnos</span>
            </h3>

            {isLoading ? (
                <div className="space-y-3.5 animate-pulse">
                    {[1, 2, 3, 4].map((i) => (
                        <div key={i} className="flex items-center justify-between">
                            <div className="flex items-center space-x-3">
                                <div className="w-8 h-8 rounded-xl bg-gray-200/80 shrink-0" />
                                <div className="h-3.5 w-28 rounded bg-gray-200/80" />
                            </div>
                            <div className="h-5 w-7 rounded bg-gray-200" />
                        </div>
                    ))}
                </div>
            ) : (
                <div className="space-y-3.5">
                <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3 text-sm text-gray-700">
                        <div className="theme-squircle-red w-8 h-8 rounded-xl text-white flex items-center justify-center -rotate-3 shrink-0">
                            <FiUsers className="text-sm" />
                        </div>
                        <span className="font-semibold">Total de alumnos</span>
                    </div>
                    <span className="text-base font-extrabold text-gray-900">{total !== undefined ? total : summary.total}</span>
                </div>

                <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3 text-sm text-gray-700">
                        <div className="theme-squircle-gold w-8 h-8 rounded-xl text-white flex items-center justify-center -rotate-3 shrink-0">
                            <FiUserCheck className="text-sm" />
                        </div>
                        <span className="font-semibold">Activos</span>
                    </div>
                    <span className="text-base font-extrabold text-[#b47b16]">{summary.active}</span>
                </div>

                <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3 text-sm text-gray-700">
                        <div className="theme-squircle-dark w-8 h-8 rounded-xl text-white flex items-center justify-center -rotate-3 shrink-0">
                            <FiUserX className="text-sm" />
                        </div>
                        <span className="font-semibold">Inactivos</span>
                    </div>
                    <span className="text-base font-extrabold text-gray-800">{summary.inactive}</span>
                </div>

                <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3 text-sm text-gray-700">
                        <div className="theme-squircle-red w-8 h-8 rounded-xl text-white flex items-center justify-center -rotate-3 shrink-0">
                            <FiUser className="text-sm" />
                        </div>
                        <span className="font-semibold">En prueba</span>
                    </div>
                    <span className="text-base font-extrabold text-[var(--theme-primary)]">{summary.trial}</span>
                </div>
                </div>
            )}
        </div>
    );
};
