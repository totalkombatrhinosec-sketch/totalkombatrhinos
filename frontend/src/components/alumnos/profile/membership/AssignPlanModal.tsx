import React, { useState, useEffect } from 'react';
import { FiX, FiCheckCircle } from 'react-icons/fi';
import { membershipsService, MembershipPlan } from '../../../../services/memberships.service';
import Swal from 'sweetalert2';

interface AssignPlanModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSave: () => void;
    studentId: string;
}

export const AssignPlanModal: React.FC<AssignPlanModalProps> = ({ isOpen, onClose, onSave, studentId }) => {
    const [plans, setPlans] = useState<MembershipPlan[]>([]);
    const [selectedPlanId, setSelectedPlanId] = useState<string>('');
    const [isLoading, setIsLoading] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        if (isOpen) {
            const fetchPlans = async () => {
                setIsLoading(true);
                try {
                    const response = await membershipsService.getPlans();
                    setPlans(response.data);
                    if (response.data.length > 0) {
                        setSelectedPlanId(response.data[0].id);
                    }
                } catch (error) {
                    console.error('Error fetching plans:', error);
                } finally {
                    setIsLoading(false);
                }
            };
            fetchPlans();
        }
    }, [isOpen]);

    if (!isOpen) return null;

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedPlanId) return;

        setIsSubmitting(true);
        try {
            await membershipsService.assignPlan({
                studentId,
                planId: selectedPlanId,
                startDate: new Date().toISOString().split('T')[0] // Today
            });
            Swal.fire({ icon: 'success', title: 'Plan asignado', toast: true, position: 'top-end', showConfirmButton: false, timer: 3000 });
            onSave();
            onClose();
        } catch (error) {
            console.error('Error assigning plan:', error);
            Swal.fire({ icon: 'error', title: 'Error', text: 'No se pudo asignar el plan.' });
        } finally {
            setIsSubmitting(false);
        }
    };

    const selectedPlan = plans.find(p => p.id === selectedPlanId);

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/50 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="bg-white rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden flex flex-col max-h-[90vh] border border-gray-100">
                <div className="h-1 w-full bg-gradient-to-r from-[var(--theme-primary)] via-[var(--theme-gold)] to-[var(--theme-obsidian)]" />
                <div className="flex justify-between items-center p-5 border-b border-gray-100 bg-gray-50/50">
                    <h2 className="text-xl font-extrabold text-gray-900">
                        Cambiar Membresía
                    </h2>
                    <button onClick={onClose} className="text-gray-400 hover:text-gray-600 hover:bg-gray-100 p-2 rounded-full transition-colors">
                        <FiX className="text-xl" />
                    </button>
                </div>

                <div className="p-6 overflow-y-auto">
                    {isLoading ? (
                        <div className="space-y-3 animate-pulse py-2">
                            {[1, 2, 3].map((i) => (
                                <div key={i} className="p-4 rounded-xl border border-gray-100 flex items-center justify-between">
                                    <div className="space-y-2">
                                        <div className="h-4 w-36 rounded bg-gray-200" />
                                        <div className="h-3 w-48 rounded bg-gray-100" />
                                    </div>
                                    <div className="h-5 w-16 rounded bg-gray-200" />
                                </div>
                            ))}
                        </div>
                    ) : plans.length === 0 ? (
                        <div className="text-center py-10">
                            <p className="text-gray-500 mb-2">No hay planes creados en el catálogo.</p>
                            <p className="text-sm text-gray-400">Ve a Taekwondo {'>'} Membresías para crear planes.</p>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            <label className="block text-sm font-semibold text-gray-700">Selecciona el nuevo plan para el alumno:</label>
                            <div className="grid grid-cols-1 gap-3">
                                {plans.map(plan => (
                                    <div 
                                        key={plan.id}
                                        onClick={() => setSelectedPlanId(plan.id)}
                                        className={`border-2 rounded-xl p-4 cursor-pointer transition-all ${
                                            selectedPlanId === plan.id 
                                            ? 'border-[var(--theme-primary)] bg-red-50/40' 
                                            : 'border-gray-100 hover:border-gray-300'
                                        }`}
                                    >
                                        <div className="flex justify-between items-start mb-2">
                                            <h3 className="font-bold text-gray-800">{plan.name}</h3>
                                            <span className="font-black text-[var(--theme-primary)]">${Number(plan.price).toFixed(2)}</span>
                                        </div>
                                        <div className="text-xs text-gray-500 flex items-center gap-2">
                                            <span>Cobro {plan.billingCycle}</span>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            {selectedPlan && selectedPlan.benefits && selectedPlan.benefits.length > 0 && (
                                <div className="mt-4 p-4 bg-gray-50 rounded-xl border border-gray-100">
                                    <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Beneficios que obtendrá:</p>
                                    <ul className="space-y-2">
                                        {selectedPlan.benefits.map((b, i) => (
                                            <li key={i} className="flex items-start gap-2 text-sm text-gray-600">
                                                <FiCheckCircle className="text-green-500 mt-0.5" />
                                                <span>{b}</span>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            )}
                        </div>
                    )}
                </div>

                <div className="p-5 border-t border-gray-100 flex justify-end gap-3 bg-gray-50">
                    <button
                        type="button"
                        onClick={onClose}
                        className="px-5 py-2.5 rounded-xl font-medium text-gray-600 hover:bg-gray-200 transition-colors"
                        disabled={isSubmitting}
                    >
                        Cancelar
                    </button>
                    <button
                        type="button"
                        onClick={handleSubmit}
                        disabled={isSubmitting || plans.length === 0}
                        className="px-6 py-2.5 bg-gradient-to-r from-[var(--theme-primary)] to-[var(--theme-primary-dark)] hover:brightness-110 text-white rounded-xl font-semibold shadow-md shadow-red-600/20 transition-all disabled:opacity-50"
                    >
                        {isSubmitting ? 'Asignando...' : 'Asignar Plan'}
                    </button>
                </div>
            </div>
        </div>
    );
};
