import React, { useState, useEffect, useMemo } from 'react';
import { MembershipMetricsRow } from './MembershipMetricsRow';
import { CurrentPlanDetails } from './CurrentPlanDetails';
import { MembershipHistoryTable } from './MembershipHistoryTable';
import { MembershipDocuments } from './MembershipDocuments';
import { AssignPlanModal } from './AssignPlanModal';
import { membershipsService, StudentMembership, MembershipPlan } from '../../../../services/memberships.service';
import { FiPauseCircle, FiPlayCircle, FiRepeat, FiArrowUpCircle } from 'react-icons/fi';
import Swal from 'sweetalert2';

interface StudentMembershipTabProps {
    studentId: string;
}

export const StudentMembershipTab: React.FC<StudentMembershipTabProps> = ({ studentId }) => {
    const [memberships, setMemberships] = useState<StudentMembership[]>([]);
    const [plans, setPlans] = useState<MembershipPlan[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isAssignModalOpen, setIsAssignModalOpen] = useState(false);
    const [preselectedPlanId, setPreselectedPlanId] = useState<string | null>(null);

    const fetchData = async () => {
        setIsLoading(true);
        try {
            const [membershipRes, plansRes] = await Promise.all([
                membershipsService.getStudentMemberships(studentId),
                membershipsService.getPlans()
            ]);
            setMemberships(membershipRes?.data || []);
            setPlans(plansRes?.data || []);
        } catch (error) {
            console.error('Error fetching memberships data:', error);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        if (studentId) {
            fetchData();
        }
    }, [studentId]);

    const activeMembership = memberships.find(m => m.status === 'ACTIVO' || m.status === 'PAUSADO');

    const recommendedPlan = useMemo(() => {
        if (!plans.length) return null;
        
        // Find plans that are active
        const availablePlans = plans.filter(p => p.isActive);
        
        if (!activeMembership || !activeMembership.plan) {
            // Recommend cheapest plan if no active plan
            return availablePlans.sort((a, b) => Number(a.price) - Number(b.price))[0] || null;
        }

        const currentPrice = Number(activeMembership.plan.price);
        
        // Find plans more expensive than current plan
        const upgradePlans = availablePlans.filter(p => Number(p.price) > currentPrice);
        
        if (upgradePlans.length === 0) return null; // Already on highest plan
        
        // Recommend the next immediate upgrade tier
        return upgradePlans.sort((a, b) => Number(a.price) - Number(b.price))[0];
    }, [plans, activeMembership]);

    const handleTogglePause = async () => {
        if (!activeMembership) return;
        const newStatus = activeMembership.status === 'ACTIVO' ? 'PAUSADO' : 'ACTIVO';
        
        const result = await Swal.fire({
            title: newStatus === 'PAUSADO' ? '¿Pausar membresía?' : '¿Reanudar membresía?',
            text: newStatus === 'PAUSADO' ? 'El alumno no tendrá acceso temporalmente.' : 'El alumno volverá a tener acceso activo.',
            icon: 'question',
            showCancelButton: true,
            confirmButtonText: 'Sí, continuar',
            cancelButtonText: 'Cancelar',
        });

        if (result.isConfirmed) {
            try {
                await membershipsService.updateStatus(activeMembership.id, newStatus);
                fetchData();
                Swal.fire({ icon: 'success', title: 'Estado actualizado', toast: true, position: 'top-end', showConfirmButton: false, timer: 3000 });
            } catch (error) {
                console.error('Error updating status:', error);
                Swal.fire({ icon: 'error', title: 'Error', text: 'No se pudo actualizar el estado.' });
            }
        }
    };

    const handleUpgradeClick = (planId: string) => {
        setPreselectedPlanId(planId);
        setIsAssignModalOpen(true);
    };

    return (
        <div className="flex flex-col h-full min-w-0">
            {/* Header & Actions */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-2 gap-4">
                <div>
                    <h2 className="text-2xl font-extrabold text-gray-900 tracking-tight flex items-center gap-2.5">
                        <span className="w-1.5 h-6 rounded-full bg-gradient-to-b from-[var(--theme-primary)] to-[var(--theme-gold)]" />
                        <span>Membresía</span>
                    </h2>
                    <p className="text-sm text-gray-500 mt-1">Gestión del plan activo y beneficios del alumno.</p>
                </div>
                
                <div className="flex items-center gap-3">
                    <button 
                        onClick={handleTogglePause}
                        disabled={!activeMembership}
                        className="bg-white border border-gray-200 hover:border-[var(--theme-gold)]/70 hover:bg-amber-50/30 text-gray-700 px-4 py-2.5 rounded-xl flex items-center gap-2 text-sm font-semibold transition-all shadow-sm disabled:opacity-50"
                    >
                        {activeMembership?.status === 'PAUSADO' ? <FiPlayCircle className="text-emerald-600" /> : <FiPauseCircle className="text-[var(--theme-primary)]" />}
                        <span>{activeMembership?.status === 'PAUSADO' ? 'Reanudar membresía' : 'Pausar membresía'}</span>
                    </button>
                    <button 
                        onClick={() => { setPreselectedPlanId(null); setIsAssignModalOpen(true); }}
                        className="bg-gradient-to-r from-[var(--theme-primary)] to-[var(--theme-primary-dark)] hover:brightness-110 text-white px-4 py-2.5 rounded-xl flex items-center gap-2 shadow-md shadow-red-600/20 transition-all font-semibold text-sm"
                    >
                        <FiRepeat />
                        <span>{activeMembership ? 'Cambiar plan' : 'Asignar plan'}</span>
                    </button>
                </div>
            </div>
            
            <MembershipMetricsRow membership={activeMembership} isLoading={isLoading} />
            
            <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 mt-6">
                <div className="xl:col-span-2 min-w-0 flex flex-col gap-6">
                    <CurrentPlanDetails membership={activeMembership} isLoading={isLoading} />
                    <MembershipHistoryTable memberships={memberships} isLoading={isLoading} />
                </div>
                <div className="xl:col-span-1 min-w-0 flex flex-col gap-6">
                    
                    {/* Tarjeta Promocional Upgrade */}
                    {recommendedPlan && !isLoading && (
                        <div className="bg-gradient-to-br from-[#0e0b0d] via-[#2b090f] to-[#6b0b12] border border-[var(--theme-gold)]/30 rounded-2xl shadow-lg p-6 text-white relative overflow-hidden">
                            <span className="pointer-events-none absolute top-0 left-0 right-0 h-[2.5px] bg-gradient-to-r from-[var(--theme-primary)] via-[var(--theme-gold)] to-transparent" aria-hidden="true" />
                            <div className="absolute -top-10 -right-10 w-32 h-32 bg-[var(--theme-gold)] opacity-15 rounded-full blur-2xl"></div>
                            <div className="absolute -bottom-10 -left-10 w-32 h-32 bg-[var(--theme-primary)] opacity-25 rounded-full blur-2xl"></div>
                            
                            <div className="relative z-10">
                                <div className="flex items-center gap-2 text-[var(--theme-gold)] mb-2">
                                    <FiArrowUpCircle />
                                    <span className="text-xs font-bold uppercase tracking-wider">Upgrade Recomendado</span>
                                </div>
                                <h3 className="text-lg font-extrabold mb-2">{recommendedPlan.name}</h3>
                                <p className="text-xs text-gray-200/90 mb-6 leading-relaxed">
                                    {activeMembership 
                                        ? `Por una diferencia en el precio, el alumno tendrá acceso a los beneficios de ${recommendedPlan.name}.` 
                                        : `Adquiere el ${recommendedPlan.name} y comienza a disfrutar de los beneficios.`}
                                </p>
                                <button 
                                    onClick={() => handleUpgradeClick(recommendedPlan.id)}
                                    className="w-full bg-gradient-to-r from-[var(--theme-gold-light)] to-[var(--theme-gold)] text-gray-950 font-bold py-2.5 rounded-xl text-sm hover:brightness-105 transition-all shadow-md"
                                >
                                    Hacer Upgrade a {recommendedPlan.name.split(' ')[0] || recommendedPlan.name}
                                </button>
                            </div>
                        </div>
                    )}

                    <MembershipDocuments studentId={studentId} />
                </div>
            </div>

            {isAssignModalOpen && (
                <AssignPlanModal 
                    isOpen={isAssignModalOpen}
                    onClose={() => {
                        setIsAssignModalOpen(false);
                        setPreselectedPlanId(null);
                    }}
                    onSave={fetchData}
                    studentId={studentId}
                    // Si el modal soportara preseleccionarlo se pasaría aquí, 
                    // pero al menos se abre
                />
            )}
        </div>
    );
};
