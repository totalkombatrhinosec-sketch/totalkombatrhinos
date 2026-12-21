import React from 'react';
import { FiAward, FiCheckCircle, FiCalendar, FiRefreshCw } from 'react-icons/fi';
import { StudentMembership } from '../../../../services/memberships.service';
import { format, parseISO } from 'date-fns';
import { SkeletonMetricCard } from '../../../ui';

interface MembershipMetricsRowProps {
    membership?: StudentMembership;
    isLoading?: boolean;
}

export const MembershipMetricsRow: React.FC<MembershipMetricsRowProps> = ({ membership, isLoading }) => {
    if (isLoading) {
        return (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-6 mt-5">
                {[1, 2, 3, 4].map(i => <SkeletonMetricCard key={i} />)}
            </div>
        );
    }

    if (!membership || !membership.plan) {
        return (
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6 mt-5">
                <div className="md:col-span-4 theme-card-luxury h-24 flex items-center justify-center text-gray-500 font-medium text-sm">
                    <span className="pointer-events-none absolute top-0 left-0 h-[2.5px] w-28 bg-gradient-to-r from-[var(--theme-primary)] via-[var(--theme-gold)] to-transparent" aria-hidden="true" />
                    Sin membresía activa
                </div>
            </div>
        );
    }

    const { plan } = membership;
    const isPaused = membership.status === 'PAUSADO';

    return (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-6 mt-5">

            <div className="theme-card-luxury p-4 flex flex-col justify-between min-w-0">
                <span className="pointer-events-none absolute top-0 left-0 h-[2.5px] w-20 bg-gradient-to-r from-[var(--theme-primary)] via-[var(--theme-gold)] to-transparent" aria-hidden="true" />
                <div>
                    <div className="flex items-center gap-2.5 mb-2.5">
                        <div className="theme-squircle-red w-9 h-9 rounded-xl text-white flex items-center justify-center -rotate-3 shrink-0">
                            <FiAward className="text-base" />
                        </div>
                        <h3 className="text-xs font-bold text-gray-500 leading-tight">Plan actual</h3>
                    </div>
                    <p className="text-xl font-black text-gray-900 leading-snug truncate">{plan.name}</p>
                </div>
                <p className="text-[11px] text-gray-500 mt-2.5 pt-2 border-t border-gray-100 leading-snug truncate">Membresía del Club</p>
            </div>

            <div className="theme-card-luxury p-4 flex flex-col justify-between min-w-0">
                <span className="pointer-events-none absolute top-0 left-0 h-[2.5px] w-20 bg-gradient-to-r from-[var(--theme-gold)] via-[var(--theme-primary)] to-transparent" aria-hidden="true" />
                <div>
                    <div className="flex items-center gap-2.5 mb-2.5">
                        <div className={`${isPaused ? 'theme-squircle-gold text-gray-950' : 'theme-squircle-dark text-white'} w-9 h-9 rounded-xl flex items-center justify-center -rotate-3 shrink-0`}>
                            <FiCheckCircle className="text-base" />
                        </div>
                        <h3 className="text-xs font-bold text-gray-500 leading-tight">Estado</h3>
                    </div>
                    <p className="text-xl font-black text-gray-900 leading-snug truncate">{membership.status}</p>
                </div>
                <p className="text-[11px] text-gray-500 mt-2.5 pt-2 border-t border-gray-100 leading-snug truncate">
                    {isPaused ? 'Membresía pausada' : 'Sin restricciones'}
                </p>
            </div>

            <div className="theme-card-luxury p-4 flex flex-col justify-between min-w-0">
                <span className="pointer-events-none absolute top-0 left-0 h-[2.5px] w-20 bg-gradient-to-r from-[var(--theme-obsidian)] via-[var(--theme-gold)] to-transparent" aria-hidden="true" />
                <div>
                    <div className="flex items-center gap-2.5 mb-2.5">
                        <div className="theme-squircle-dark w-9 h-9 rounded-xl text-white flex items-center justify-center -rotate-3 shrink-0">
                            <FiCalendar className="text-base" />
                        </div>
                        <h3 className="text-xs font-bold text-gray-500 leading-tight">Vigencia</h3>
                    </div>
                    <p className="text-xl font-black text-gray-900 leading-snug truncate">
                        {membership.endDate ? format(parseISO(membership.endDate), 'dd/MM/yyyy') : 'Indefinido'}
                    </p>
                </div>
                <p className="text-[11px] text-gray-500 mt-2.5 pt-2 border-t border-gray-100 leading-snug truncate">
                    Desde: {format(parseISO(membership.startDate), 'dd/MM/yyyy')}
                </p>
            </div>

            <div className="theme-card-luxury p-4 flex flex-col justify-between min-w-0">
                <span className="pointer-events-none absolute top-0 left-0 h-[2.5px] w-20 bg-gradient-to-r from-[var(--theme-gold)] via-[var(--theme-obsidian)] to-transparent" aria-hidden="true" />
                <div>
                    <div className="flex items-center gap-2.5 mb-2.5">
                        <div className="theme-squircle-gold w-9 h-9 rounded-xl text-gray-950 flex items-center justify-center -rotate-3 shrink-0">
                            <FiRefreshCw className="text-base" />
                        </div>
                        <h3 className="text-xs font-bold text-gray-500 leading-tight">Ciclo de cobro</h3>
                    </div>
                    <p className="text-xl font-black text-gray-900 leading-snug truncate">{plan.billingCycle}</p>
                </div>
                <p className="text-[11px] text-gray-500 mt-2.5 pt-2 border-t border-gray-100 leading-snug truncate">Cargo recurrente</p>
            </div>

        </div>
    );
};
