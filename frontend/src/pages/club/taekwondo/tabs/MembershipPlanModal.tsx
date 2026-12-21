import React, { useState, useEffect } from 'react';
import { FiX, FiTag, FiDollarSign, FiClock, FiPlus, FiTrash2 } from 'react-icons/fi';
import { membershipsService, MembershipPlan } from '../../../../services/memberships.service';
import Swal from 'sweetalert2';
import { PremiumSelect } from '../../../../components/ui/PremiumSelect';

interface MembershipPlanModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSave: () => void;
    plan: MembershipPlan | null;
}

export const MembershipPlanModal: React.FC<MembershipPlanModalProps> = ({ isOpen, onClose, onSave, plan }) => {
    const [name, setName] = useState('');
    const [price, setPrice] = useState<number | ''>('');
    const [billingCycle, setBillingCycle] = useState('Mensual');
    const [benefits, setBenefits] = useState<string[]>(['']);
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        if (isOpen) {
            if (plan) {
                setName(plan.name);
                setPrice(plan.price);
                setBillingCycle(plan.billingCycle);
                setBenefits(plan.benefits?.length ? plan.benefits : ['']);
            } else {
                setName('');
                setPrice('');
                setBillingCycle('Mensual');
                setBenefits(['']);
            }
        }
    }, [isOpen, plan]);

    if (!isOpen) return null;

    const handleBenefitChange = (index: number, value: string) => {
        const newBenefits = [...benefits];
        newBenefits[index] = value;
        setBenefits(newBenefits);
    };

    const addBenefit = () => setBenefits([...benefits, '']);
    
    const removeBenefit = (index: number) => {
        const newBenefits = benefits.filter((_, i) => i !== index);
        setBenefits(newBenefits.length ? newBenefits : ['']);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!name || price === '') return;

        setIsSubmitting(true);
        try {
            const payload = {
                name,
                price: Number(price),
                billingCycle,
                benefits: benefits.filter(b => b.trim() !== '') // Remove empty strings
            };

            if (plan) {
                await membershipsService.updatePlan(plan.id, payload);
                Swal.fire({ icon: 'success', title: 'Plan actualizado', toast: true, position: 'top-end', showConfirmButton: false, timer: 3000 });
            } else {
                await membershipsService.createPlan(payload);
                Swal.fire({ icon: 'success', title: 'Plan creado', toast: true, position: 'top-end', showConfirmButton: false, timer: 3000 });
            }
            onSave();
            onClose();
        } catch (error) {
            console.error('Error saving plan:', error);
            Swal.fire({ icon: 'error', title: 'Error', text: 'No se pudo guardar el plan.' });
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/40 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
                <div className="flex justify-between items-center p-5 border-b border-gray-100 bg-gray-50/50">
                    <h2 className="text-xl font-bold text-gray-800">
                        {plan ? 'Editar Plan' : 'Nuevo Plan'}
                    </h2>
                    <button onClick={onClose} className="text-gray-400 hover:text-gray-600 hover:bg-gray-100 p-2 rounded-full transition-colors">
                        <FiX className="text-xl" />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-5">
                    
                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-1.5 flex items-center gap-1.5">
                            <FiTag className="text-gray-400" />
                            Nombre del Plan
                        </label>
                        <input
                            type="text"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            required
                            placeholder="Ej. Plan Premium, Plan Infantil..."
                            className="w-full border border-gray-200 rounded-xl px-4 py-3 bg-gray-50/50 focus:bg-white focus:border-[var(--theme-primary)] focus:ring-4 focus:ring-[var(--theme-primary)]/10 transition-all outline-none text-gray-800"
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-1.5 flex items-center gap-1.5">
                                <FiDollarSign className="text-gray-400" />
                                Precio
                            </label>
                            <input
                                type="number"
                                min="0"
                                step="0.01"
                                value={price}
                                onChange={(e) => setPrice(e.target.value ? Number(e.target.value) : '')}
                                required
                                placeholder="Ej. 45.00"
                                className="w-full border border-gray-200 rounded-xl px-4 py-3 bg-gray-50/50 focus:bg-white focus:border-[var(--theme-primary)] focus:ring-4 focus:ring-[var(--theme-primary)]/10 transition-all outline-none text-gray-800"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-1.5 flex items-center gap-1.5">
                                <FiClock className="text-gray-400" />
                                Ciclo de cobro
                            </label>
                            <PremiumSelect
                                value={billingCycle}
                                onChange={(e) => setBillingCycle(e.target.value)}
                                className="w-full border border-gray-200 rounded-xl px-4 py-3 bg-gray-50/50 focus:bg-white focus:border-[var(--theme-primary)] focus:ring-4 focus:ring-[var(--theme-primary)]/10 transition-all outline-none text-gray-800"
                            >
                                <option value="Mensual">Mensual</option>
                                <option value="Trimestral">Trimestral</option>
                                <option value="Semestral">Semestral</option>
                                <option value="Anual">Anual</option>
                            </PremiumSelect>
                        </div>
                    </div>

                    <div>
                        <div className="flex justify-between items-center mb-1.5">
                            <label className="block text-sm font-semibold text-gray-700">
                                Beneficios incluidos
                            </label>
                        </div>
                        <div className="space-y-2">
                            {benefits.map((benefit, index) => (
                                <div key={index} className="flex items-center gap-2">
                                    <input
                                        type="text"
                                        value={benefit}
                                        onChange={(e) => handleBenefitChange(index, e.target.value)}
                                        placeholder="Ej. 3 clases por semana..."
                                        className="flex-1 border border-gray-200 rounded-xl px-4 py-2.5 text-sm bg-gray-50/50 focus:bg-white focus:border-[var(--theme-primary)] focus:ring-4 focus:ring-[var(--theme-primary)]/10 transition-all outline-none text-gray-800"
                                    />
                                    <button 
                                        type="button" 
                                        onClick={() => removeBenefit(index)}
                                        className="p-2.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                                    >
                                        <FiTrash2 />
                                    </button>
                                </div>
                            ))}
                        </div>
                        <button 
                            type="button" 
                            onClick={addBenefit}
                            className="mt-2 text-[13px] font-bold text-[var(--theme-primary)] hover:text-[var(--theme-primary-dark)] flex items-center gap-1"
                        >
                            <FiPlus /> Añadir beneficio
                        </button>
                    </div>

                </form>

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
                        disabled={isSubmitting || !name || price === ''}
                        className="px-6 py-2.5 bg-[var(--theme-primary)] hover:bg-[var(--theme-primary-dark)] text-white rounded-xl font-semibold shadow-md shadow-red-600/20 transition-all disabled:opacity-50"
                    >
                        {isSubmitting ? 'Guardando...' : 'Guardar Plan'}
                    </button>
                </div>
            </div>
        </div>
    );
};
