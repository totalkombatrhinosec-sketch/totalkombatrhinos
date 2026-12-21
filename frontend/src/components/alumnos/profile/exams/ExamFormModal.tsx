import React, { useState, useEffect } from 'react';
import { FiX, FiCheckCircle, FiCalendar, FiFileText, FiUser, FiPercent, FiAward } from 'react-icons/fi';
import { format } from 'date-fns';
import { beltsService, Belt } from '../../../../services/belts.service';
import { ExamStatus } from '../../../../types/taekwondo.types';
import { PremiumSelect } from '../../../ui/PremiumSelect';

interface ExamFormModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSubmit: (data: { 
        targetBeltId: string; 
        date: string; 
        status: ExamStatus; 
        score?: number; 
        evaluator?: string; 
        notes?: string 
    }) => Promise<void>;
}

export const ExamFormModal: React.FC<ExamFormModalProps> = ({ isOpen, onClose, onSubmit }) => {
    const [selectedBeltId, setSelectedBeltId] = useState('');
    const [date, setDate] = useState(format(new Date(), 'yyyy-MM-dd'));
    const [status, setStatus] = useState<ExamStatus>(ExamStatus.PASSED);
    const [score, setScore] = useState<number | ''>('');
    const [evaluator, setEvaluator] = useState('');
    const [notes, setNotes] = useState('');
    
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [belts, setBelts] = useState<Belt[]>([]);

    useEffect(() => {
        if (isOpen) {
            const fetchBelts = async () => {
                try {
                    const res = await beltsService.getAll();
                    const sorted = res.data.sort((a, b) => a.order - b.order);
                    setBelts(sorted);
                } catch (error) {
                    console.error('Error fetching belts:', error);
                }
            };
            fetchBelts();
        }
    }, [isOpen]);

    if (!isOpen) return null;

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedBeltId) return;

        setIsSubmitting(true);
        try {
            await onSubmit({
                targetBeltId: selectedBeltId,
                date,
                status,
                score: score !== '' ? Number(score) : undefined,
                evaluator: evaluator || undefined,
                notes: notes || undefined
            });
            onClose();
        } catch (error) {
            console.error('Error submitting exam:', error);
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/50 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="bg-white rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden flex flex-col max-h-[90vh] border border-gray-100">
                <div className="h-1 w-full bg-gradient-to-r from-[var(--theme-primary)] via-[var(--theme-gold)] to-[var(--theme-obsidian)]" />
                <div className="flex justify-between items-center p-5 border-b border-gray-100 bg-gray-50/50">
                    <div>
                        <h2 className="text-xl font-extrabold text-gray-900 flex items-center gap-2">
                            <FiCheckCircle className="text-[var(--theme-primary)]" />
                            Programar Examen
                        </h2>
                        <p className="text-xs text-gray-500 mt-1">Registra una nueva evaluación teórica o práctica.</p>
                    </div>
                    <button
                        onClick={onClose}
                        className="text-gray-400 hover:text-gray-600 hover:bg-gray-100 p-2 rounded-full transition-colors"
                    >
                        <FiX className="text-xl" />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-5">
                    
                    {/* Cinturón a evaluar y Fecha */}
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-1.5 flex items-center gap-1.5">
                                <FiAward className="text-gray-400" />
                                Grado a evaluar
                            </label>
                            <PremiumSelect
                                value={selectedBeltId}
                                onChange={(e) => setSelectedBeltId(e.target.value)}
                                required
                                className="w-full border border-gray-200 rounded-xl px-4 py-3 bg-gray-50/50 focus:bg-white focus:border-[#6c5ce7] focus:ring-4 focus:ring-[#6c5ce7]/10 transition-all outline-none appearance-none text-gray-800"
                            >
                                <option value="" disabled>Selecciona grado...</option>
                                {belts.map(belt => (
                                    <option key={belt.id} value={belt.id}>
                                        {belt.name}
                                    </option>
                                ))}
                            </PremiumSelect>
                        </div>
                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-1.5 flex items-center gap-1.5">
                                <FiCalendar className="text-gray-400" />
                                Fecha de examen
                            </label>
                            <input
                                type="date"
                                value={date}
                                onChange={(e) => setDate(e.target.value)}
                                required
                                className="w-full border border-gray-200 rounded-xl px-4 py-3 bg-gray-50/50 focus:bg-white focus:border-[var(--theme-primary)] focus:ring-4 focus:ring-[var(--theme-primary)]/10 transition-all outline-none text-gray-800"
                            />
                        </div>
                    </div>

                    {/* Estado y Puntaje */}
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-1.5 flex items-center gap-1.5">
                                <FiCheckCircle className="text-gray-400" />
                                Estado
                            </label>
                            <PremiumSelect
                                value={status}
                                onChange={(e) => setStatus(e.target.value as ExamStatus)}
                                required
                                className="w-full border border-gray-200 rounded-xl px-4 py-3 bg-gray-50/50 focus:bg-white focus:border-[#6c5ce7] focus:ring-4 focus:ring-[#6c5ce7]/10 transition-all outline-none appearance-none text-gray-800"
                            >
                                <option value={ExamStatus.PASSED}>Aprobado</option>
                                <option value={ExamStatus.FAILED}>Reprobado</option>
                                <option value={ExamStatus.PENDING}>Pendiente / Programado</option>
                            </PremiumSelect>
                        </div>
                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-1.5 flex items-center gap-1.5">
                                <FiPercent className="text-gray-400" />
                                Puntaje <span className="text-gray-400 font-normal">(Opcional)</span>
                            </label>
                            <input
                                type="number"
                                min="0"
                                max="100"
                                value={score}
                                onChange={(e) => setScore(e.target.value ? Number(e.target.value) : '')}
                                placeholder="Ej: 95"
                                className="w-full border border-gray-200 rounded-xl px-4 py-3 bg-gray-50/50 focus:bg-white focus:border-[var(--theme-primary)] focus:ring-4 focus:ring-[var(--theme-primary)]/10 transition-all outline-none text-gray-800"
                            />
                        </div>
                    </div>

                    {/* Evaluador */}
                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-1.5 flex items-center gap-1.5">
                            <FiUser className="text-gray-400" />
                            Evaluador / Sabonim <span className="text-gray-400 font-normal">(Opcional)</span>
                        </label>
                        <input
                            type="text"
                            value={evaluator}
                            onChange={(e) => setEvaluator(e.target.value)}
                            placeholder="Nombre del evaluador..."
                            className="w-full border border-gray-200 rounded-xl px-4 py-3 bg-gray-50/50 focus:bg-white focus:border-[var(--theme-primary)] focus:ring-4 focus:ring-[var(--theme-primary)]/10 transition-all outline-none text-gray-800"
                        />
                    </div>

                    {/* Notas */}
                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-1.5 flex items-center gap-1.5">
                            <FiFileText className="text-gray-400" />
                            Notas u observaciones <span className="text-gray-400 font-normal">(Opcional)</span>
                        </label>
                        <textarea
                            value={notes}
                            onChange={(e) => setNotes(e.target.value)}
                            rows={3}
                            placeholder="Ej. Excelente demostración de formas..."
                            className="w-full border border-gray-200 rounded-xl px-4 py-3 bg-gray-50/50 focus:bg-white focus:border-[var(--theme-primary)] focus:ring-4 focus:ring-[var(--theme-primary)]/10 transition-all outline-none text-gray-800 resize-none"
                        />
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
                        disabled={isSubmitting || !selectedBeltId}
                        className="px-6 py-2.5 bg-gradient-to-r from-[var(--theme-primary)] to-[var(--theme-primary-dark)] hover:brightness-110 text-white rounded-xl font-semibold shadow-md shadow-red-600/20 transition-all disabled:opacity-50 flex items-center gap-2"
                    >
                        {isSubmitting ? 'Guardando...' : 'Guardar examen'}
                    </button>
                </div>
            </div>
        </div>
    );
};
