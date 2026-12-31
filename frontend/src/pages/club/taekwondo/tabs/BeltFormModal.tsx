import React, { useState, useEffect } from 'react';
import { FiX, FiAward, FiInfo } from 'react-icons/fi';
import type { Belt } from '../../../../services/belts.service';
import { PremiumSelect } from '../../../../components/ui/PremiumSelect';

interface BeltFormModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSubmit: (data: Partial<Belt>) => Promise<void>;
    onDelete?: () => Promise<void>;
    beltToEdit?: Belt | null;
}

const formatBeltName = (name: string): string =>
    name
        .trim()
        .toLowerCase()
        .replace(/(^|[\s/-])(\p{L})/gu, (_, sep: string, ch: string) => sep + ch.toUpperCase());

export const BeltFormModal: React.FC<BeltFormModalProps> = ({ isOpen, onClose, onSubmit, onDelete, beltToEdit }) => {
    const [formData, setFormData] = useState({
        name: '',
        order: 1,
        color: '#FFFFFF',
        secondaryColor: '',
        level: 'Novato',
        reqs: '',
        kup: ''
    });
    const [hasSecondaryColor, setHasSecondaryColor] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        if (beltToEdit) {
            setFormData({
                name: beltToEdit.name ? formatBeltName(beltToEdit.name) : '',
                order: beltToEdit.order || 1,
                color: beltToEdit.color || '#FFFFFF',
                secondaryColor: beltToEdit.secondaryColor || '',
                level: beltToEdit.level || 'Novato',
                reqs: beltToEdit.reqs || '',
                kup: beltToEdit.kup || ''
            });
            setHasSecondaryColor(!!beltToEdit.secondaryColor);
        } else {
            setFormData({
                name: '',
                order: 1,
                color: '#FFFFFF',
                secondaryColor: '',
                level: 'Novato',
                reqs: '',
                kup: ''
            });
            setHasSecondaryColor(false);
        }
    }, [beltToEdit, isOpen]);

    if (!isOpen) return null;

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);
        try {
            const submissionData = {
                ...formData,
                name: formatBeltName(formData.name),
            };
            if (!hasSecondaryColor) {
                submissionData.secondaryColor = '';
            }
            await onSubmit(submissionData);
            onClose();
        } catch (error) {
            console.error('Error saving belt:', error);
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/40 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
                <div className="flex justify-between items-center p-5 border-b border-gray-100 bg-gray-50/50">
                    <div>
                        <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
                            <FiAward className="text-[var(--theme-primary)]" />
                            {beltToEdit ? 'Editar Cinturón' : 'Nuevo Cinturón'}
                        </h2>
                    </div>
                    <button
                        onClick={onClose}
                        className="text-gray-400 hover:text-gray-600 hover:bg-gray-100 p-2 rounded-full transition-colors"
                    >
                        <FiX className="text-xl" />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-5">
                    <div className="grid grid-cols-2 gap-4">
                        <div className="col-span-2 sm:col-span-1">
                            <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                                Nombre del Cinturón
                            </label>
                            <input
                                type="text"
                                value={formData.name}
                                onChange={e => setFormData({ ...formData, name: e.target.value })}
                                required
                                placeholder="Ej. Blanco"
                                className="w-full border border-gray-200 rounded-xl px-4 py-2.5 focus:border-[var(--theme-primary)] focus:ring-4 focus:ring-[var(--theme-primary)]/10 outline-none"
                            />
                        </div>
                        <div className="col-span-2 sm:col-span-1">
                            <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                                Orden
                            </label>
                            <input
                                type="number"
                                min="1"
                                value={formData.order}
                                onChange={e => setFormData({ ...formData, order: parseInt(e.target.value) || 1 })}
                                required
                                className="w-full border border-gray-200 rounded-xl px-4 py-2.5 focus:border-[var(--theme-primary)] focus:ring-4 focus:ring-[var(--theme-primary)]/10 outline-none"
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="col-span-2 sm:col-span-1">
                            <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                                Color principal
                            </label>
                            <div className="flex gap-2">
                                <input
                                    type="color"
                                    value={formData.color}
                                    onChange={e => setFormData({ ...formData, color: e.target.value })}
                                    className="h-11 w-11 rounded-xl cursor-pointer border-0 p-0"
                                />
                                <input
                                    type="text"
                                    value={formData.color}
                                    onChange={e => setFormData({ ...formData, color: e.target.value })}
                                    className="flex-1 border border-gray-200 rounded-xl px-3 py-2.5 focus:border-[var(--theme-primary)] outline-none min-w-0 uppercase"
                                />
                            </div>
                        </div>
                        
                        <div className="col-span-2 sm:col-span-1">
                            <label className="block text-sm font-semibold text-gray-700 mb-1.5 flex items-center justify-between">
                                Color secundario
                                <label className="flex items-center gap-1.5 text-xs font-normal cursor-pointer text-[var(--theme-primary)]">
                                    <input 
                                        type="checkbox" 
                                        checked={hasSecondaryColor}
                                        onChange={e => setHasSecondaryColor(e.target.checked)}
                                        className="rounded border-gray-300 text-[var(--theme-primary)] focus:ring-[var(--theme-primary)]"
                                    />
                                    Habilitar
                                </label>
                            </label>
                            {hasSecondaryColor ? (
                                <div className="flex gap-2">
                                    <input
                                        type="color"
                                        value={formData.secondaryColor || '#FFFFFF'}
                                        onChange={e => setFormData({ ...formData, secondaryColor: e.target.value })}
                                        className="h-11 w-11 rounded-xl cursor-pointer border-0 p-0"
                                    />
                                    <input
                                        type="text"
                                        value={formData.secondaryColor}
                                        onChange={e => setFormData({ ...formData, secondaryColor: e.target.value })}
                                        className="flex-1 border border-gray-200 rounded-xl px-3 py-2.5 focus:border-[var(--theme-primary)] outline-none min-w-0 uppercase"
                                    />
                                </div>
                            ) : (
                                <div className="h-11 flex items-center px-4 rounded-xl border border-gray-200 bg-gray-50 text-gray-400 text-sm">
                                    Color único
                                </div>
                            )}
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="col-span-2 sm:col-span-1">
                            <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                                Nivel
                            </label>
                            <PremiumSelect
                                value={formData.level}
                                onChange={e => setFormData({ ...formData, level: e.target.value })}
                                className="w-full border border-gray-200 rounded-xl px-4 py-2.5 focus:border-[var(--theme-primary)] outline-none"
                            >
                                <option value="Novato">Novato</option>
                                <option value="Intermedio">Intermedio</option>
                                <option value="Avanzado">Avanzado</option>
                            </PremiumSelect>
                        </div>
                        <div className="col-span-2 sm:col-span-1">
                            <label className="block text-sm font-semibold text-gray-700 mb-1.5 flex items-center justify-between">
                                Grado (Kup/Dan)
                                <FiInfo className="text-gray-400" title="Ej. 10 Kup, 1 Dan" />
                            </label>
                            <input
                                type="text"
                                value={formData.kup}
                                onChange={e => setFormData({ ...formData, kup: e.target.value })}
                                placeholder="Ej. 10 Kup"
                                className="w-full border border-gray-200 rounded-xl px-4 py-2.5 focus:border-[var(--theme-primary)] outline-none"
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                            Requisitos
                        </label>
                        <input
                            type="text"
                            value={formData.reqs}
                            onChange={e => setFormData({ ...formData, reqs: e.target.value })}
                            placeholder="Ej. 3 meses"
                            className="w-full border border-gray-200 rounded-xl px-4 py-2.5 focus:border-[var(--theme-primary)] outline-none"
                        />
                    </div>
                </form>

                <div className="p-5 border-t border-gray-100 flex justify-between bg-gray-50 items-center">
                    <div>
                        {beltToEdit && onDelete && (
                            <button
                                type="button"
                                onClick={async () => {
                                    await onDelete();
                                    onClose();
                                }}
                                disabled={isSubmitting}
                                className="px-4 py-2 text-red-500 hover:bg-red-50 rounded-xl font-medium transition-colors text-sm"
                            >
                                Eliminar
                            </button>
                        )}
                    </div>
                    <div className="flex gap-3">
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
                            disabled={isSubmitting}
                            className="px-6 py-2.5 bg-[var(--theme-primary)] hover:bg-[var(--theme-primary-dark)] text-white rounded-xl font-semibold shadow-md shadow-red-600/20 transition-all disabled:opacity-50"
                        >
                            {isSubmitting ? 'Guardando...' : 'Guardar Cinturón'}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};
