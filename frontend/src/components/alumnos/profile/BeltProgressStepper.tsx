import React, { useEffect, useState } from 'react';
import { beltsService, type Belt } from '../../../services/belts.service';
import { BeltIcon } from '../../ui';

interface BeltProgressStepperProps {
    currentBelt?: string;
}

const DEFAULT_BELT_STEPS: Array<{ name: string; kup: string }> = [
    { name: 'Blanco', kup: '10º Kup' },
    { name: 'Amarillo', kup: '8º Kup' },
    { name: 'Verde', kup: '6º Kup' },
    { name: 'Azul', kup: '4º Kup' },
    { name: 'Rojo', kup: '2º Kup' },
    { name: 'Negro', kup: '1º Dan' },
];

export const BeltProgressStepper: React.FC<BeltProgressStepperProps> = ({ currentBelt = 'Blanco' }) => {
    const [belts, setBelts] = useState<Belt[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        setIsLoading(true);
        beltsService.getAll()
            .then(res => {
                const sorted = [...(res.data || [])].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
                setBelts(sorted);
            })
            .catch(() => setBelts([]))
            .finally(() => setIsLoading(false));
    }, []);

    const steps = belts.length > 0
        ? belts.map(b => ({ name: b.name, kup: b.kup || '—' }))
        : DEFAULT_BELT_STEPS;

    const normalizedCurrent = (currentBelt || 'Blanco').toLowerCase().trim();
    const matchedIdx = steps.findIndex(b => b.name.toLowerCase().trim() === normalizedCurrent);
    const currentIndex = matchedIdx >= 0 ? matchedIdx : 0;
    const progressPct = steps.length > 0 ? Math.round(((currentIndex + 1) / steps.length) * 100) : 0;
    const remaining = Math.max(0, steps.length - 1 - currentIndex);
    const finalBeltName = steps[steps.length - 1]?.name || 'Cinturón Negro';

    return (
        <div className="theme-card-luxury p-6 mb-6">
            <span
                className="pointer-events-none absolute top-0 left-0 h-[2.5px] w-28 bg-gradient-to-r from-[var(--theme-primary)] via-[var(--theme-gold)] to-transparent"
                aria-hidden="true"
            />
            <h3 className="text-base font-extrabold text-gray-900 mb-1 flex items-center gap-2.5">
                <span className="w-1 h-5 rounded-full bg-[var(--theme-primary)]" />
                <span>Progreso de Taekwondo</span>
            </h3>
            <p className="text-xs text-gray-500 mb-6 pl-3.5">
                Grado actual: <span className="font-semibold text-gray-800 capitalize">{currentBelt || steps[currentIndex]?.name}</span>
            </p>

            {isLoading ? (
                <div className="animate-pulse space-y-6">
                    <div className="flex items-center justify-between gap-3 px-2 py-3 overflow-hidden">
                        {[1, 2, 3, 4, 5, 6].map((i) => (
                            <div key={i} className="flex flex-col items-center gap-2 shrink-0 min-w-[76px]">
                                <div className="w-12 h-8 rounded-xl bg-gray-200/80" />
                                <div className="h-3 w-14 rounded bg-gray-200" />
                                <div className="h-2.5 w-10 rounded bg-gray-100" />
                            </div>
                        ))}
                    </div>
                    <div className="space-y-2">
                        <div className="flex justify-between">
                            <div className="h-3 w-24 rounded bg-gray-200" />
                            <div className="h-3 w-10 rounded bg-gray-200" />
                        </div>
                        <div className="h-2.5 w-full rounded-full bg-gray-200/80" />
                    </div>
                </div>
            ) : (
                <>
                    {/* Responsive Luxury Belt Pedestals (1 row on wide desktop, balanced wrap on smaller screens) */}
                    <div className="flex flex-wrap gap-2.5 mb-7">
                        {steps.map((step, idx) => {
                            const isCurrent = idx === currentIndex;
                            const isCompleted = idx < currentIndex;
                            const isFuture = idx > currentIndex;
                            return (
                                <div
                                    key={`${step.name}-${idx}`}
                                    className={`relative flex-1 min-w-[94px] min-h-[88px] flex flex-col items-center justify-center text-center px-2 py-3 rounded-2xl border transition-all ${
                                        isCurrent
                                            ? 'bg-white border-[var(--theme-primary)]/50 shadow-[0_6px_18px_rgba(220,38,38,0.12)] ring-2 ring-[var(--theme-primary)]/15 -translate-y-0.5'
                                            : isCompleted
                                                ? 'bg-gradient-to-b from-white to-amber-50/30 border-[#d49a2a]/35 shadow-2xs'
                                                : 'bg-gray-50/60 border-gray-100 opacity-55'
                                    }`}
                                >
                                    {isCurrent && (
                                        <span className="absolute -top-2 px-2 py-0.5 rounded-full bg-gradient-to-r from-[#b91c1c] to-[#dc2626] text-[8px] font-extrabold uppercase tracking-wider text-white shadow-xs">
                                            Actual
                                        </span>
                                    )}
                                    {isCompleted && (
                                        <span className="absolute top-1.5 right-1.5 w-3.5 h-3.5 rounded-full bg-emerald-500/15 text-emerald-600 flex items-center justify-center text-[9px] font-black">
                                            ✓
                                        </span>
                                    )}
                                    <div className="h-7 flex items-center justify-center mb-1.5">
                                        <BeltIcon
                                            color={step.name}
                                            className={`${isCurrent ? 'w-11 h-3.5' : 'w-9 h-2.5'} transform -rotate-12 drop-shadow-sm transition-transform`}
                                        />
                                    </div>
                                    <span className={`text-[11px] font-bold leading-tight ${isCurrent ? 'text-[var(--theme-primary)]' : isFuture ? 'text-gray-500' : 'text-gray-900'}`}>
                                        {step.name}
                                    </span>
                                    {step.kup && step.kup !== '—' && (
                                        <span className="text-[9px] text-gray-400 font-semibold mt-0.5">{step.kup}</span>
                                    )}
                                </div>
                            );
                        })}
                    </div>

                    {/* Progress Bar */}
                    <div>
                        <div className="flex justify-between items-end mb-2">
                            <span className="text-xs font-semibold text-gray-700">Progreso actual</span>
                            <span className="text-sm font-extrabold text-gray-900">{progressPct}%</span>
                        </div>
                        <div className="w-full h-2.5 bg-gray-100 rounded-full overflow-hidden">
                            <div
                                className="h-full bg-gradient-to-r from-[var(--theme-primary)] to-[var(--theme-gold)] rounded-full transition-all"
                                style={{ width: `${progressPct}%` }}
                            ></div>
                        </div>
                        <p className="text-xs text-gray-500 mt-2">
                            {remaining === 0
                                ? `¡Has alcanzado el grado máximo (${finalBeltName})!`
                                : `Faltan ${remaining} grado(s) para alcanzar ${finalBeltName}`}
                        </p>
                    </div>
                </>
            )}
        </div>
    );
};
