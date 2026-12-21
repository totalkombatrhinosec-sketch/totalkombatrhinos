import React from 'react';
import { FiUsers, FiUserCheck, FiUserMinus } from 'react-icons/fi';

interface Props {
    data?: any;
}

export const RetentionReportTab: React.FC<Props> = ({ data }) => {
    const activeCount = data?.activeCount ?? 0;
    const newThisMonth = data?.newThisMonth ?? 0;
    const churnRate = data?.churnRate ?? 0;
    const inactiveCount = data?.inactiveCount ?? 0;
    const attendanceRate = data?.attendanceRate ?? 0;
    const atRisk = data?.atRiskStudents || [];

    return (
        <div className="space-y-6">
            {/* KPI Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="theme-card-luxury relative overflow-hidden p-5 flex flex-col justify-center">
                    <span className="pointer-events-none absolute top-0 left-0 h-[2.5px] w-20 bg-gradient-to-r from-[var(--theme-gold)] via-[var(--theme-primary)] to-transparent" aria-hidden="true" />
                    <div className="flex items-center gap-2.5 mb-2">
                        <div className="theme-squircle-gold w-9 h-9 rounded-xl text-gray-950 flex items-center justify-center -rotate-3 shrink-0">
                            <FiUsers />
                        </div>
                        <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">Total Activos</p>
                    </div>
                    <p className="text-3xl font-black text-gray-900">{activeCount}</p>
                    <p className="text-xs font-bold text-emerald-600 mt-1">+{newThisMonth} nuevos este mes</p>
                </div>

                <div className="theme-card-luxury relative overflow-hidden p-5 flex flex-col justify-center">
                    <span className="pointer-events-none absolute top-0 left-0 h-[2.5px] w-20 bg-gradient-to-r from-[var(--theme-primary)] via-[var(--theme-gold)] to-transparent" aria-hidden="true" />
                    <div className="flex items-center gap-2.5 mb-2">
                        <div className="theme-squircle-red w-9 h-9 rounded-xl text-white flex items-center justify-center -rotate-3 shrink-0">
                            <FiUserMinus />
                        </div>
                        <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">Tasa de Inactividad</p>
                    </div>
                    <p className="text-3xl font-black text-gray-900">{churnRate}%</p>
                    <p className="text-xs font-bold text-[var(--theme-primary)] mt-1">{inactiveCount} alumnos inactivos</p>
                </div>

                <div className="theme-card-luxury relative overflow-hidden p-5 flex flex-col justify-center">
                    <span className="pointer-events-none absolute top-0 left-0 h-[2.5px] w-20 bg-gradient-to-r from-[var(--theme-primary)] via-[var(--theme-gold)] to-transparent" aria-hidden="true" />
                    <div className="flex items-center gap-2.5 mb-2">
                        <div className="theme-squircle-dark w-9 h-9 rounded-xl text-[var(--theme-gold)] flex items-center justify-center -rotate-3 shrink-0">
                            <FiUserCheck />
                        </div>
                        <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">Asistencia Promedio</p>
                    </div>
                    <p className="text-3xl font-black text-gray-900">{attendanceRate}%</p>
                    <p className="text-xs font-bold text-gray-500 mt-1">Promedio mensual del club</p>
                </div>
            </div>

            {/* At Risk Students */}
            <div className="theme-card-luxury relative overflow-hidden">
                <span className="pointer-events-none absolute top-0 left-0 h-[2.5px] w-28 bg-gradient-to-r from-[var(--theme-primary)] via-[var(--theme-gold)] to-transparent" aria-hidden="true" />
                <div className="p-6 border-b border-gray-100 flex items-center justify-between bg-gray-50/40">
                    <h3 className="text-lg font-extrabold text-gray-900 flex items-center gap-2">
                        <span className="w-1 h-4 rounded-full bg-[var(--theme-primary)]" />
                        <span>Alumnos en Riesgo (Pagos Atrasados)</span>
                    </h3>
                    <span className="text-xs font-bold text-gray-600 bg-white border border-gray-200/80 px-3 py-1 rounded-full shadow-sm">
                        {atRisk.length} alumno{atRisk.length === 1 ? '' : 's'}
                    </span>
                </div>
                <div className="p-6">
                    {atRisk.length === 0 ? (
                        <p className="text-sm text-gray-400 py-6 text-center">No hay alumnos en riesgo registrados.</p>
                    ) : (
                        <div className="divide-y divide-gray-100">
                            {atRisk.map((st: any) => (
                                <div key={st.id} className="py-3.5 flex items-center justify-between hover:bg-red-50/20 px-2 rounded-xl transition-colors">
                                    <div>
                                        <p className="font-bold text-gray-900 text-sm">{st.name}</p>
                                        <p className="text-xs text-gray-400">Cinturón: {st.belt}</p>
                                    </div>
                                    <span className="font-extrabold text-[var(--theme-primary)] text-sm bg-red-50 border border-red-100 px-3 py-1 rounded-full">
                                        ${Number(st.debt).toFixed(2)}
                                    </span>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};
