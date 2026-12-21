import React, { useState } from 'react';
import { FiX, FiDollarSign, FiCalendar, FiTag } from 'react-icons/fi';
import { format } from 'date-fns';

interface PaymentFormModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSubmit: (data: { concept: string; amount: number; dueDate: string }) => Promise<void>;
}

export const PaymentFormModal: React.FC<PaymentFormModalProps> = ({ isOpen, onClose, onSubmit }) => {
    const [concept, setConcept] = useState('Mensualidad Octubre');
    const [amount, setAmount] = useState<number | ''>('');
    const [dueDate, setDueDate] = useState(format(new Date(), 'yyyy-MM-dd'));
    const [isSubmitting, setIsSubmitting] = useState(false);

    if (!isOpen) return null;

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!concept || amount === '') return;

        setIsSubmitting(true);
        try {
            await onSubmit({ concept, amount: Number(amount), dueDate });
            // Reset for next time
            setConcept('Mensualidad');
            setAmount('');
            onClose();
        } catch (error) {
            console.error('Error submitting payment:', error);
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/50 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl overflow-hidden flex flex-col max-h-[90vh] border border-gray-100">
                <div className="h-1 w-full bg-gradient-to-r from-[var(--theme-primary)] via-[var(--theme-gold)] to-[var(--theme-obsidian)]" />
                <div className="flex justify-between items-center p-5 border-b border-gray-100 bg-gray-50/50">
                    <div>
                        <h2 className="text-xl font-extrabold text-gray-900 flex items-center gap-2">
                            <FiDollarSign className="text-[var(--theme-primary)]" />
                            Registrar Cobro
                        </h2>
                        <p className="text-xs text-gray-500 mt-1">Crea un nuevo cargo pendiente para este alumno.</p>
                    </div>
                    <button
                        onClick={onClose}
                        className="text-gray-400 hover:text-gray-600 hover:bg-gray-100 p-2 rounded-full transition-colors"
                    >
                        <FiX className="text-xl" />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-5">
                    
                    {/* Concepto */}
                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-1.5 flex items-center gap-1.5">
                            <FiTag className="text-gray-400" />
                            Concepto
                        </label>
                        <input
                            type="text"
                            value={concept}
                            onChange={(e) => setConcept(e.target.value)}
                            required
                            placeholder="Ej. Mensualidad, Examen, Uniforme..."
                            className="w-full border border-gray-200 rounded-xl px-4 py-3 bg-gray-50/50 focus:bg-white focus:border-[var(--theme-primary)] focus:ring-4 focus:ring-[var(--theme-primary)]/10 transition-all outline-none text-gray-800"
                        />
                    </div>

                    {/* Monto y Fecha */}
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-1.5 flex items-center gap-1.5">
                                <FiDollarSign className="text-gray-400" />
                                Monto ($)
                            </label>
                            <input
                                type="number"
                                min="0"
                                step="0.01"
                                value={amount}
                                onChange={(e) => setAmount(e.target.value ? Number(e.target.value) : '')}
                                required
                                placeholder="Ej. 50.00"
                                className="w-full border border-gray-200 rounded-xl px-4 py-3 bg-gray-50/50 focus:bg-white focus:border-[var(--theme-primary)] focus:ring-4 focus:ring-[var(--theme-primary)]/10 transition-all outline-none text-gray-800"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-1.5 flex items-center gap-1.5">
                                <FiCalendar className="text-gray-400" />
                                Vencimiento
                            </label>
                            <input
                                type="date"
                                value={dueDate}
                                onChange={(e) => setDueDate(e.target.value)}
                                required
                                className="w-full border border-gray-200 rounded-xl px-4 py-3 bg-gray-50/50 focus:bg-white focus:border-[var(--theme-primary)] focus:ring-4 focus:ring-[var(--theme-primary)]/10 transition-all outline-none text-gray-800"
                            />
                        </div>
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
                        disabled={isSubmitting || !concept || amount === ''}
                        className="px-6 py-2.5 bg-gradient-to-r from-[var(--theme-primary)] to-[var(--theme-primary-dark)] hover:brightness-110 text-white rounded-xl font-semibold shadow-md shadow-red-600/20 transition-all disabled:opacity-50 flex items-center gap-2"
                    >
                        {isSubmitting ? 'Guardando...' : 'Generar cobro'}
                    </button>
                </div>
            </div>
        </div>
    );
};
