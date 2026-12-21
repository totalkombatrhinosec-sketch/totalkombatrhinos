import React, { useState, useEffect } from 'react';
import { FiX, FiCheck, FiInfo } from 'react-icons/fi';

interface EvaluationModalProps {
    isOpen: boolean;
    onClose: () => void;
    candidate: any | null;
    onSave?: (data: { score: number; status: 'PASSED' | 'FAILED'; notes: string }) => Promise<void>;
}

export const EvaluationModal: React.FC<EvaluationModalProps> = ({ isOpen, onClose, candidate, onSave }) => {
    const [poomsae, setPoomsae] = useState(5);
    const [kyorugi, setKyorugi] = useState(5);
    const [kyokpa, setKyokpa] = useState(5);
    const [comments, setComments] = useState('');
    const [isSaving, setIsSaving] = useState(false);

    useEffect(() => {
        if (isOpen && candidate) {
            const baseScore = candidate.score ? Number(candidate.score) : 7;
            setPoomsae(baseScore);
            setKyorugi(baseScore);
            setKyokpa(baseScore);
            setComments(candidate.notes || '');
        }
    }, [isOpen, candidate]);

    if (!isOpen || !candidate) return null;

    const average = ((poomsae + kyorugi + kyokpa) / 3).toFixed(1);
    const isApproved = parseFloat(average) >= 7.0;

    const handleSave = async () => {
        if (onSave) {
            setIsSaving(true);
            try {
                await onSave({
                    score: Math.round(parseFloat(average)),
                    status: isApproved ? 'PASSED' : 'FAILED',
                    notes: comments
                });
            } finally {
                setIsSaving(false);
            }
        }
        onClose();
    };

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
            <div className="bg-white rounded-3xl w-full max-w-2xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
                
                {/* Header */}
                <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
                    <div>
                        <h2 className="text-xl font-bold text-gray-800">Evaluación Técnica</h2>
                        <p className="text-sm text-gray-500 mt-0.5">Asentar calificación para el examen en curso.</p>
                    </div>
                    <button onClick={onClose} className="p-2 text-gray-400 hover:bg-gray-200 hover:text-gray-700 rounded-full transition-colors">
                        <FiX className="text-xl" />
                    </button>
                </div>

                {/* Content */}
                <div className="p-6 flex-1 overflow-y-auto">
                    
                    {/* Candidate Info */}
                    <div className="flex items-center gap-4 p-4 bg-[var(--theme-primary)]/5 rounded-2xl border border-[var(--theme-primary)]/10 mb-8">
                        <div className="w-12 h-12 rounded-full bg-white flex items-center justify-center text-xl font-bold text-[var(--theme-primary)] shadow-sm">
                            {candidate.name.charAt(0)}
                        </div>
                        <div className="flex-1">
                            <h3 className="font-bold text-gray-900 text-lg">{candidate.name}</h3>
                            <div className="flex items-center gap-2 mt-1">
                                <span className="text-xs font-semibold text-gray-600 bg-white px-2 py-0.5 rounded shadow-sm">{candidate.currentBelt}</span>
                                <span className="text-gray-400">→</span>
                                <span className="text-xs font-bold text-gray-900 bg-white px-2 py-0.5 rounded shadow-sm">{candidate.targetBelt}</span>
                            </div>
                        </div>
                        <div className="text-right bg-white p-3 rounded-xl shadow-sm border border-gray-100">
                            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">Promedio</p>
                            <p className={`text-2xl font-black ${isApproved ? 'text-green-500' : 'text-red-500'}`}>{average}</p>
                        </div>
                    </div>

                    {/* Scoring Form */}
                    <div className="space-y-6">
                        
                        <div>
                            <div className="flex justify-between items-center mb-2">
                                <label className="text-sm font-bold text-gray-700 flex items-center gap-1.5">
                                    Poomsae (Formas)
                                    <span className="text-gray-400 group relative cursor-help">
                                        <FiInfo />
                                    </span>
                                </label>
                                <span className="text-[var(--theme-primary)] font-black">{poomsae}/10</span>
                            </div>
                            <input 
                                type="range" 
                                min="1" max="10" step="0.5"
                                value={poomsae} 
                                onChange={(e) => setPoomsae(parseFloat(e.target.value))}
                                className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-[var(--theme-primary)]"
                            />
                        </div>

                        <div>
                            <div className="flex justify-between items-center mb-2">
                                <label className="text-sm font-bold text-gray-700">Kyorugi (Combate)</label>
                                <span className="text-[var(--theme-primary)] font-black">{kyorugi}/10</span>
                            </div>
                            <input 
                                type="range" 
                                min="1" max="10" step="0.5"
                                value={kyorugi} 
                                onChange={(e) => setKyorugi(parseFloat(e.target.value))}
                                className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-[var(--theme-primary)]"
                            />
                        </div>

                        <div>
                            <div className="flex justify-between items-center mb-2">
                                <label className="text-sm font-bold text-gray-700">Kyokpa (Rompimientos)</label>
                                <span className="text-[var(--theme-primary)] font-black">{kyokpa}/10</span>
                            </div>
                            <input 
                                type="range" 
                                min="1" max="10" step="0.5"
                                value={kyokpa} 
                                onChange={(e) => setKyokpa(parseFloat(e.target.value))}
                                className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-[var(--theme-primary)]"
                            />
                        </div>

                        <div className="pt-4 border-t border-gray-100">
                            <label className="text-sm font-bold text-gray-700 block mb-2">Comentarios del Instructor</label>
                            <textarea 
                                rows={3}
                                value={comments}
                                onChange={(e) => setComments(e.target.value)}
                                placeholder="Aspectos a mejorar, notas sobre la actitud marcial..."
                                className="w-full p-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[var(--theme-primary)]/20 focus:border-[var(--theme-primary)] resize-none"
                            ></textarea>
                        </div>

                    </div>
                </div>

                {/* Footer Actions */}
                <div className="p-4 border-t border-gray-100 bg-gray-50 flex justify-end gap-3">
                    <button onClick={onClose} className="px-5 py-2.5 rounded-xl font-bold text-sm text-gray-600 hover:bg-gray-200 transition-colors">
                        Cancelar
                    </button>
                    <button onClick={handleSave} className="px-5 py-2.5 rounded-xl font-bold text-sm text-white bg-[var(--theme-primary)] hover:bg-[var(--theme-primary-dark)] shadow-[0_4px_12px_rgba(225,29,42,0.22)] transition-all flex items-center gap-2">
                        <FiCheck className="text-lg" /> Guardar Evaluación
                    </button>
                </div>

            </div>
        </div>
    );
};
