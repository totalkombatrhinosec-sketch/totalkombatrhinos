import React, { useState, useEffect } from 'react';
import { FiPlus, FiEdit2, FiTrash2, FiCheckCircle, FiAward } from 'react-icons/fi';
import { membershipsService, MembershipPlan } from '../../../../services/memberships.service';
import Swal from 'sweetalert2';
import { MembershipPlanModal } from './MembershipPlanModal';

export const MembershipsTab: React.FC = () => {
    const [plans, setPlans] = useState<MembershipPlan[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedPlan, setSelectedPlan] = useState<MembershipPlan | null>(null);

    const fetchPlans = async () => {
        setIsLoading(true);
        try {
            const response = await membershipsService.getPlans();
            setPlans(response.data);
        } catch (error) {
            console.error('Error fetching plans:', error);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchPlans();
    }, []);

    const handleDelete = async (id: string) => {
        const result = await Swal.fire({
            title: '¿Eliminar plan?',
            text: 'Este plan ya no estará disponible para nuevos alumnos.',
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#e74c3c',
            cancelButtonColor: '#95a5a6',
            confirmButtonText: 'Sí, eliminar',
            cancelButtonText: 'Cancelar'
        });

        if (result.isConfirmed) {
            try {
                await membershipsService.deletePlan(id);
                fetchPlans();
                Swal.fire({ icon: 'success', title: 'Plan eliminado', toast: true, position: 'top-end', showConfirmButton: false, timer: 3000 });
            } catch (error) {
                console.error('Error deleting plan:', error);
                Swal.fire({ icon: 'error', title: 'Error', text: 'No se pudo eliminar el plan.' });
            }
        }
    };

    return (
        <div className="flex flex-col h-full min-w-0 fade-in">
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h2 className="text-xl font-extrabold text-gray-900 flex items-center gap-2">
                        <span className="w-1 h-5 rounded-full bg-[var(--theme-primary)]" />
                        <span>Catálogo de Membresías</span>
                    </h2>
                    <p className="text-sm text-gray-500 mt-0.5">Crea y administra los planes que ofreces en tu academia.</p>
                </div>
                <button
                    onClick={() => { setSelectedPlan(null); setIsModalOpen(true); }}
                    className="bg-gradient-to-r from-[var(--theme-primary)] to-[var(--theme-primary-dark)] hover:brightness-110 text-white px-4 py-2.5 rounded-xl flex items-center gap-2 shadow-md shadow-red-600/20 transition-all font-bold text-sm"
                >
                    <FiPlus />
                    <span>Nuevo Plan</span>
                </button>
            </div>

            {isLoading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-pulse">
                    {[1, 2, 3].map(i => (
                        <div key={i} className="bg-gray-100 rounded-2xl h-64"></div>
                    ))}
                </div>
            ) : plans.length === 0 ? (
                <div className="theme-card-luxury p-12 text-center">
                    <span className="pointer-events-none absolute top-0 left-0 h-[2.5px] w-28 bg-gradient-to-r from-[var(--theme-primary)] via-[var(--theme-gold)] to-transparent" aria-hidden="true" />
                    <p className="text-gray-500 mb-4">No has creado ningún plan de membresía todavía.</p>
                    <button
                        onClick={() => { setSelectedPlan(null); setIsModalOpen(true); }}
                        className="bg-white border-2 border-dashed border-[var(--theme-primary)] text-[var(--theme-primary)] hover:bg-red-50 px-6 py-2.5 rounded-xl font-bold transition-colors"
                    >
                        Crear tu primer plan
                    </button>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {plans.map((plan, idx) => (
                        <div key={plan.id} className="theme-card-luxury p-6 flex flex-col h-full relative overflow-hidden group">
                            <span className="pointer-events-none absolute top-0 left-0 h-[2.5px] w-28 bg-gradient-to-r from-[var(--theme-primary)] via-[var(--theme-gold)] to-transparent" aria-hidden="true" />
                            
                            <div className="flex items-start justify-between gap-3 mb-4">
                                <div className="flex items-center gap-3 min-w-0">
                                    <div className={`${idx % 2 === 0 ? 'theme-squircle-red' : 'theme-squircle-gold'} w-11 h-11 shrink-0`}>
                                        <FiAward className="text-lg" />
                                    </div>
                                    <div className="min-w-0">
                                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-amber-50 text-amber-700 border border-amber-200/70 mb-1">
                                            Membresía
                                        </span>
                                        <h3 className="text-lg font-extrabold text-gray-900 truncate">{plan.name}</h3>
                                    </div>
                                </div>
                                <div className="flex gap-1.5 opacity-75 group-hover:opacity-100 transition-opacity shrink-0">
                                    <button onClick={() => { setSelectedPlan(plan); setIsModalOpen(true); }} className="p-2 bg-gray-50 hover:bg-blue-50 text-gray-500 hover:text-blue-600 rounded-xl border border-gray-200/70 transition-colors" title="Editar plan">
                                        <FiEdit2 size={14} />
                                    </button>
                                    <button onClick={() => handleDelete(plan.id)} className="p-2 bg-gray-50 hover:bg-red-50 text-gray-500 hover:text-red-600 rounded-xl border border-gray-200/70 transition-colors" title="Eliminar plan">
                                        <FiTrash2 size={14} />
                                    </button>
                                </div>
                            </div>

                            <div className="rounded-2xl bg-gradient-to-br from-red-50/50 via-white to-amber-50/40 border border-red-100/70 px-4 py-3 mb-5 flex items-baseline gap-1.5">
                                <span className="text-3xl font-black text-[var(--theme-primary)]">${Number(plan.price).toFixed(2)}</span>
                                <span className="text-gray-500 text-sm font-semibold">/{plan.billingCycle.toLowerCase()}</span>
                            </div>

                            <div className="flex-1">
                                <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">Beneficios Incluidos</p>
                                <ul className="space-y-3">
                                    {plan.benefits?.length > 0 ? plan.benefits.map((benefit, idx) => (
                                        <li key={idx} className="flex items-start gap-2 text-sm text-gray-600">
                                            <FiCheckCircle className="text-green-500 mt-0.5 flex-shrink-0" />
                                            <span>{benefit}</span>
                                        </li>
                                    )) : (
                                        <li className="text-sm text-gray-400 italic">Sin beneficios detallados</li>
                                    )}
                                </ul>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            <MembershipPlanModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onSave={fetchPlans}
                plan={selectedPlan}
            />
        </div>
    );
};
