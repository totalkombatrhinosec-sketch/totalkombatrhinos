import React, { useEffect, useState, useCallback } from 'react';
import { FiZap, FiCreditCard, FiAward } from 'react-icons/fi';
import { settingsService } from '../../../../services/settings.service';
import Swal from 'sweetalert2';

export const SubscriptionTab: React.FC = () => {
    const [sub, setSub] = useState<any>(null);
    const [isLoading, setIsLoading] = useState(true);

    const fetchSub = useCallback(async () => {
        setIsLoading(true);
        try {
            const data = await settingsService.getSubscription();
            setSub(data);
        } catch (error) {
            console.error('Error loading subscription:', error);
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchSub();
    }, [fetchSub]);

    const handleChangePlan = async () => {
        const { value: plan } = await Swal.fire({
            title: 'Cambiar Plan del Club',
            input: 'select',
            inputOptions: {
                BASIC: 'BASIC ($29/mes - 50 alumnos)',
                PRO: 'PRO ($49/mes - 200 alumnos)',
                ELITE: 'ELITE ($99/mes - 1000 alumnos)',
            },
            inputValue: sub?.planType || 'PRO',
            showCancelButton: true,
            confirmButtonText: 'Actualizar Plan',
            cancelButtonText: 'Cancelar',
            confirmButtonColor: '#e11d2a',
        });
        if (!plan) return;
        try {
            await settingsService.updatePlan(plan);
            Swal.fire({ icon: 'success', title: `Plan actualizado a ${plan}`, timer: 1400, showConfirmButton: false });
            fetchSub();
        } catch {
            Swal.fire('Error', 'No se pudo actualizar el plan', 'error');
        }
    };

    const activeStudents = sub?.activeStudents ?? 0;
    const maxStudents = sub?.limits?.students ?? 200;
    const studentPct = Math.min(100, Math.round((activeStudents / maxStudents) * 100));

    const staffCount = sub?.staffCount ?? 1;
    const maxStaff = sub?.limits?.staff ?? 5;
    const staffPct = Math.min(100, Math.round((staffCount / maxStaff) * 100));

    if (isLoading) {
        return (
            <div className="space-y-6 animate-pulse">
                <div className="bg-gray-200/80 p-8 rounded-2xl h-36" />
                <div className="bg-white p-8 rounded-2xl border border-gray-100 space-y-6">
                    <div className="h-5 w-40 rounded bg-gray-200" />
                    <div className="space-y-2">
                        <div className="h-4 w-32 rounded bg-gray-200" />
                        <div className="h-3 w-full rounded-full bg-gray-100" />
                    </div>
                    <div className="space-y-2">
                        <div className="h-4 w-32 rounded bg-gray-200" />
                        <div className="h-3 w-full rounded-full bg-gray-100" />
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Header Status */}
            <div className="theme-card-luxury relative overflow-hidden p-7 flex flex-col md:flex-row md:items-center justify-between gap-6">
                <span className="pointer-events-none absolute top-0 left-0 h-[2.5px] w-32 bg-gradient-to-r from-[var(--theme-primary)] via-[var(--theme-gold)] to-transparent" aria-hidden="true" />

                <div className="flex items-start gap-4">
                    <div className="theme-squircle-gold w-12 h-12 rounded-2xl text-gray-950 flex items-center justify-center -rotate-3 shrink-0">
                        <FiAward className="text-xl" />
                    </div>
                    <div>
                        <div className="flex items-center gap-2.5 mb-1">
                            <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">Plan Actual</span>
                            <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                                sub?.isActive
                                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200/70'
                                    : 'bg-red-50 text-red-700 border-red-200/70'
                            }`}>
                                {sub?.isActive ? 'Activa' : 'Inactiva'}
                            </span>
                        </div>
                        <h2 className="text-3xl font-black text-gray-900 mb-1">
                            {isLoading ? '...' : `Plan ${sub?.planType || 'ELITE'}`}
                        </h2>
                        <p className="text-sm text-gray-500">
                            Club <span className="font-bold text-gray-800">{sub?.clubName || ''}</span>
                        </p>
                    </div>
                </div>

                <div>
                    <button
                        onClick={handleChangePlan}
                        className="bg-gradient-to-r from-[var(--theme-primary)] to-[var(--theme-primary-dark)] hover:opacity-95 text-white px-6 py-3 rounded-xl font-bold text-sm shadow-sm transition-all flex items-center gap-2"
                    >
                        <FiCreditCard /> Cambiar Plan
                    </button>
                </div>
            </div>

            {/* Uso de Recursos */}
            <div className="theme-card-luxury relative overflow-hidden p-7">
                <span className="pointer-events-none absolute top-0 left-0 h-[2.5px] w-28 bg-gradient-to-r from-[var(--theme-primary)] via-[var(--theme-gold)] to-transparent" aria-hidden="true" />
                <h3 className="text-lg font-extrabold text-gray-900 mb-6 flex items-center gap-2">
                    <span className="w-1 h-4 rounded-full bg-[var(--theme-primary)]" />
                    <FiZap className="text-[var(--theme-primary)]" /> Límites de tu Plan
                </h3>

                <div className="space-y-6">
                    <div>
                        <div className="flex justify-between items-end mb-2">
                            <div>
                                <p className="font-bold text-gray-800">Alumnos Activos</p>
                                <p className="text-xs text-gray-500">Total de alumnos activos registrados.</p>
                            </div>
                            <span className="text-sm font-black text-[var(--theme-primary)]">{activeStudents} / {maxStudents}</span>
                        </div>
                        <div className="w-full h-3 bg-gray-100 rounded-full overflow-hidden">
                            <div className="h-full bg-gradient-to-r from-[var(--theme-primary)] to-[var(--theme-gold)] rounded-full transition-all" style={{ width: `${studentPct}%` }}></div>
                        </div>
                    </div>

                    <div>
                        <div className="flex justify-between items-end mb-2">
                            <div>
                                <p className="font-bold text-gray-800">Cuentas de Staff</p>
                                <p className="text-xs text-gray-500">Administradores e instructores con acceso.</p>
                            </div>
                            <span className="text-sm font-black text-emerald-600">{staffCount} / {maxStaff}</span>
                        </div>
                        <div className="w-full h-3 bg-gray-100 rounded-full overflow-hidden">
                            <div className="h-full bg-emerald-500 rounded-full transition-all" style={{ width: `${staffPct}%` }}></div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};
