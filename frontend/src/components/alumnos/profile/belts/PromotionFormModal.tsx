import React, { useState, useEffect } from 'react';
import { FiX, FiAward, FiCalendar, FiFileText, FiChevronDown } from 'react-icons/fi';
import { format } from 'date-fns';
import { beltsService, Belt } from '../../../../services/belts.service';
import { BeltIcon } from '../../../ui';
import { PremiumSelect } from '../../../ui/PremiumSelect';

interface PromotionFormModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSubmit: (data: { toBeltName: string; date: string; notes?: string }) => Promise<void>;
    currentBelt: string;
}

export const PromotionFormModal: React.FC<PromotionFormModalProps> = ({ isOpen, onClose, onSubmit, currentBelt }) => {
    const [selectedBelt, setSelectedBelt] = useState('');
    const [date, setDate] = useState(format(new Date(), 'yyyy-MM-dd'));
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
        if (!selectedBelt) return;

        setIsSubmitting(true);
        try {
            await onSubmit({
                toBeltName: selectedBelt,
                date,
                notes
            });
            onClose();
        } catch (error) {
            console.error('Error submitting promotion:', error);
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="fixed inset-0 z-[1000] flex items-center justify-center p-4 bg-slate-900/45 backdrop-blur-md animate-in fade-in duration-200">
            <div className="theme-card-luxury w-full max-w-md shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
                <span
                    className="pointer-events-none absolute top-0 left-0 h-[2.5px] w-28 bg-gradient-to-r from-[var(--theme-primary)] via-[var(--theme-gold)] to-transparent"
                    aria-hidden="true"
                />
                <div className="flex justify-between items-start p-5 border-b border-gray-100 bg-white">
                    <div>
                        <h2 className="text-lg font-extrabold text-gray-900 flex items-center gap-2.5 tracking-tight">
                            <span className="w-1 h-5 rounded-full bg-[var(--theme-primary)]" />
                            <span>Registrar Promoción</span>
                        </h2>
                        <div className="flex items-center gap-2 mt-1.5 pl-3.5">
                            <span className="text-xs text-gray-500">Cinturón actual:</span>
                            <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-gray-50 border border-gray-200/80 text-[11px] font-bold text-gray-800">
                                <BeltIcon color={currentBelt || 'Blanco'} className="w-4 h-1.5" />
                                {currentBelt || 'Blanco'}
                            </span>
                        </div>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Cerrar modal"
                        className="w-8 h-8 rounded-xl border border-gray-200 bg-gray-50 hover:bg-gray-100 text-gray-500 hover:text-gray-800 flex items-center justify-center transition-colors"
                    >
                        <FiX className="text-base" />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-4">
                    
                    {/* Nuevo Grado */}
                    <div>
                        <label className="text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                            <FiAward className="text-[var(--theme-primary)]" />
                            <span>Nuevo Grado (Cinturón)</span>
                        </label>
                        <div className="relative">
                            <PremiumSelect
                                value={selectedBelt}
                                onChange={(e) => setSelectedBelt(e.target.value)}
                                required
                                className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 pr-9 bg-gray-50/70 focus:bg-white focus:border-[var(--theme-primary)] focus:ring-2 focus:ring-[var(--theme-primary)]/20 transition-all outline-none appearance-none text-sm font-semibold text-gray-900 cursor-pointer"
                            >
                                <option value="" disabled>Selecciona el nuevo cinturón...</option>
                                {belts.map(belt => (
                                    <option key={belt.id} value={belt.name} disabled={belt.name === currentBelt}>
                                        {belt.name} {belt.name === currentBelt ? '(Actual)' : ''}
                                    </option>
                                ))}
                            </PremiumSelect>
                            <FiChevronDown className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm" />
                        </div>
                        {belts.length === 0 && (
                            <p className="text-xs text-[var(--theme-primary)] mt-1">
                                No hay cinturones configurados en el sistema. Configúralos en la sección Taekwondo.
                            </p>
                        )}
                    </div>

                    {/* Fecha */}
                    <div>
                        <label className="text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                            <FiCalendar className="text-[#b47b16]" />
                            <span>Fecha obtenida</span>
                        </label>
                        <input
                            type="date"
                            value={date}
                            onChange={(e) => setDate(e.target.value)}
                            required
                            className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 bg-gray-50/70 focus:bg-white focus:border-[var(--theme-primary)] focus:ring-2 focus:ring-[var(--theme-primary)]/20 transition-all outline-none text-sm font-semibold text-gray-900"
                        />
                    </div>

                    {/* Notas */}
                    <div>
                        <label className="text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                            <FiFileText className="text-gray-500" />
                            <span>Notas u observaciones <span className="text-gray-400 font-normal normal-case">(Opcional)</span></span>
                        </label>
                        <textarea
                            value={notes}
                            onChange={(e) => setNotes(e.target.value)}
                            rows={3}
                            placeholder="Ej. Promoción especial por torneo..."
                            className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 bg-gray-50/70 focus:bg-white focus:border-[var(--theme-primary)] focus:ring-2 focus:ring-[var(--theme-primary)]/20 transition-all outline-none text-sm text-gray-900 resize-none"
                        />
                    </div>

                </form>

                <div className="px-6 py-4 border-t border-gray-100 flex justify-end gap-2.5 bg-gray-50/60">
                    <button
                        type="button"
                        onClick={onClose}
                        className="px-4 py-2 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 text-sm font-semibold text-gray-600 transition-colors disabled:opacity-50"
                        disabled={isSubmitting}
                    >
                        Cancelar
                    </button>
                    <button
                        type="button"
                        onClick={handleSubmit}
                        disabled={isSubmitting || !selectedBelt || belts.length === 0}
                        className="theme-btn-primary hover:brightness-110 text-white px-5 py-2 rounded-xl text-sm font-bold transition-all disabled:opacity-50 flex items-center gap-2"
                    >
                        {isSubmitting ? 'Guardando...' : 'Guardar promoción'}
                    </button>
                </div>
            </div>
        </div>
    );
};
