import React from 'react';
import { FiCheckCircle } from 'react-icons/fi';
import { StudentMembership } from '../../../../services/memberships.service';

interface CurrentPlanDetailsProps {
    membership?: StudentMembership;
    isLoading?: boolean;
}

export const CurrentPlanDetails: React.FC<CurrentPlanDetailsProps> = ({ membership, isLoading }) => {
    if (isLoading) {
        return (
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 mb-6 animate-pulse">
                <div className="h-6 bg-gray-200 rounded w-1/3 mb-6"></div>
                <div className="space-y-4">
                    <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                    <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                </div>
            </div>
        );
    }

    if (!membership || !membership.plan) {
        return (
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 mb-6 text-center text-gray-500">
                El alumno no tiene ningún plan activo.
            </div>
        );
    }

    const { plan } = membership;

    return (
        <div className="theme-card-luxury p-6 mb-6">
            <span className="pointer-events-none absolute top-0 left-0 h-[2.5px] w-28 bg-gradient-to-r from-[var(--theme-primary)] via-[var(--theme-gold)] to-transparent" aria-hidden="true" />
            <div className="flex justify-between items-center mb-6">
                <h3 className="text-sm font-extrabold text-gray-900 flex items-center gap-2">
                    <span className="w-1 h-4 rounded-full bg-[var(--theme-primary)]" />
                    <span>Beneficios del {plan.name}</span>
                </h3>
                <span className="bg-red-50 text-[var(--theme-primary)] border border-red-100 font-bold px-3 py-1 rounded-full text-xs">
                    ${Number(plan.price).toFixed(2)} / {plan.billingCycle.toLowerCase()}
                </span>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-y-4 gap-x-8">
                {plan.benefits && plan.benefits.map((benefit, i) => (
                    <div key={i} className="flex items-start gap-3">
                        <FiCheckCircle className="text-green-500 mt-0.5 flex-shrink-0" />
                        <span className="text-sm text-gray-700">{benefit}</span>
                    </div>
                ))}
                {(!plan.benefits || plan.benefits.length === 0) && (
                    <span className="text-sm text-gray-400 italic">No hay beneficios detallados para este plan.</span>
                )}
            </div>
            
            <div className="mt-6 pt-6 border-t border-gray-100 flex items-center justify-between">
                <p className="text-xs text-gray-500 max-w-lg">
                    {membership.status === 'PAUSADO' 
                        ? 'Atención: Esta membresía se encuentra actualmente pausada.' 
                        : `Este plan se encuentra activo desde el ${new Date(membership.startDate).toLocaleDateString()}.`}
                </p>
            </div>
        </div>
    );
};

