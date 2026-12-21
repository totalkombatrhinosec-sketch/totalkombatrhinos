import React, { useEffect, useState } from 'react';
import { FiCreditCard, FiLock, FiSettings, FiCheckCircle, FiSave, FiAlertTriangle } from 'react-icons/fi';
import Swal from 'sweetalert2';
import { settingsService } from '../../../../services/settings.service';

export const SettingsTab: React.FC = () => {
    const [clubId, setClubId] = useState<string | null>(null);

    // PayPhone State
    const [payPhoneToken, setPayPhoneToken] = useState('');
    const [payPhoneStoreId, setPayPhoneStoreId] = useState('');
    const [isEditingPayPhone, setIsEditingPayPhone] = useState(false);

    // Pricing State
    const [monthlyFee, setMonthlyFee] = useState('50.00');
    const [enrollmentFee, setEnrollmentFee] = useState('30.00');

    const [isLoading, setIsLoading] = useState(true);
    const [isSavingPrices, setIsSavingPrices] = useState(false);
    const [isSavingPayPhone, setIsSavingPayPhone] = useState(false);

    useEffect(() => {
        settingsService.getMyClub()
            .then((club) => {
                if (club) {
                    setClubId(club.id);
                    setMonthlyFee(club.monthlyFee !== undefined ? String(Number(club.monthlyFee).toFixed(2)) : '50.00');
                    setEnrollmentFee(club.enrollmentFee !== undefined ? String(Number(club.enrollmentFee).toFixed(2)) : '30.00');
                    setPayPhoneStoreId(club.payphoneStoreId || '');
                    setPayPhoneToken(club.payphoneToken || '');
                }
            })
            .catch((err) => console.error('Error loading finance settings:', err))
            .finally(() => setIsLoading(false));
    }, []);

    const handleSavePrices = async () => {
        if (!clubId) return;
        const mFee = Number(monthlyFee);
        const eFee = Number(enrollmentFee);
        if (!Number.isFinite(mFee) || mFee < 0 || !Number.isFinite(eFee) || eFee < 0) {
            Swal.fire('Valores inválidos', 'Ingresa montos numéricos válidos mayores o iguales a 0.', 'warning');
            return;
        }
        setIsSavingPrices(true);
        try {
            await settingsService.updateClub(clubId, {
                monthlyFee: mFee,
                enrollmentFee: eFee,
            });
            Swal.fire({
                icon: 'success',
                title: 'Precios guardados',
                timer: 1400,
                showConfirmButton: false,
            });
        } catch {
            Swal.fire('Error', 'No se pudieron guardar los precios por defecto.', 'error');
        } finally {
            setIsSavingPrices(false);
        }
    };

    const handleSavePayPhone = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!clubId) return;
        setIsSavingPayPhone(true);
        try {
            await settingsService.updateClub(clubId, {
                payphoneStoreId: payPhoneStoreId.trim(),
                payphoneToken: payPhoneToken.trim(),
            });
            setIsEditingPayPhone(false);
            Swal.fire({
                icon: 'success',
                title: 'Credenciales PayPhone guardadas',
                timer: 1400,
                showConfirmButton: false,
            });
        } catch {
            Swal.fire('Error', 'No se pudieron guardar las credenciales de PayPhone.', 'error');
        } finally {
            setIsSavingPayPhone(false);
        }
    };

    const isPayPhoneActive = Boolean(payPhoneStoreId.trim() && payPhoneToken.trim());

    if (isLoading) {
        return (
            <div className="space-y-6 max-w-5xl mx-auto animate-pulse">
                <div className="bg-white p-6 rounded-3xl border border-gray-100 h-24 flex items-center justify-between">
                    <div className="space-y-2">
                        <div className="h-5 w-48 rounded bg-gray-200" />
                        <div className="h-3.5 w-72 rounded bg-gray-100" />
                    </div>
                    <div className="h-9 w-28 rounded-xl bg-gray-200/80" />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="bg-white p-6 rounded-3xl border border-gray-100 h-64 space-y-4">
                        <div className="h-5 w-40 rounded bg-gray-200" />
                        <div className="h-10 w-full rounded-xl bg-gray-100" />
                        <div className="h-10 w-full rounded-xl bg-gray-100" />
                    </div>
                    <div className="bg-white p-6 rounded-3xl border border-gray-100 h-64 space-y-4">
                        <div className="h-5 w-40 rounded bg-gray-200" />
                        <div className="h-10 w-full rounded-xl bg-gray-100" />
                        <div className="h-10 w-full rounded-xl bg-gray-100" />
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-6 max-w-5xl mx-auto">

            {/* Header */}
            <div className="theme-card-luxury p-6 flex items-center justify-between">
                <span className="pointer-events-none absolute top-0 left-0 h-[2.5px] w-28 bg-gradient-to-r from-[var(--theme-primary)] via-[var(--theme-gold)] to-transparent" aria-hidden="true" />
                <div>
                    <h3 className="text-xl font-extrabold text-gray-900 flex items-center gap-2.5">
                        <span className="w-1 h-5 rounded-full bg-[var(--theme-primary)]" />
                        <FiSettings className="text-[var(--theme-primary)]" /> Ajustes Financieros
                    </h3>
                    <p className="text-sm text-gray-500 mt-1">Configura tus precios base y tus pasarelas de pago digitales.</p>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

                {/* Configuración de Precios Base */}
                <div className="theme-card-luxury p-6 flex flex-col">
                    <span className="pointer-events-none absolute top-0 left-0 h-[2.5px] w-24 bg-gradient-to-r from-[var(--theme-obsidian)] via-[var(--theme-gold)] to-transparent" aria-hidden="true" />
                    <div className="mb-6 border-b border-gray-100 pb-4">
                        <h4 className="text-lg font-extrabold text-gray-900 flex items-center gap-2">
                            <span className="w-1 h-4 rounded-full bg-[var(--theme-obsidian)]" />
                            <span>Precios por Defecto</span>
                        </h4>
                        <p className="text-xs text-gray-500 mt-1">Estos precios se aplicarán al registrar nuevos alumnos o mensualidades.</p>
                    </div>

                    <div className="space-y-5 flex-1">
                        <div>
                            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">Mensualidad Estándar ($)</label>
                            <input
                                type="number"
                                step="0.01"
                                min="0"
                                value={monthlyFee}
                                onChange={(e) => setMonthlyFee(e.target.value)}
                                className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-gray-900 font-bold focus:outline-none focus:ring-2 focus:ring-[var(--theme-primary)]/20 focus:border-[var(--theme-primary)] transition-all"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">Costo de Matrícula ($)</label>
                            <input
                                type="number"
                                step="0.01"
                                min="0"
                                value={enrollmentFee}
                                onChange={(e) => setEnrollmentFee(e.target.value)}
                                className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-gray-900 font-bold focus:outline-none focus:ring-2 focus:ring-[var(--theme-primary)]/20 focus:border-[var(--theme-primary)] transition-all"
                            />
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={handleSavePrices}
                        disabled={isSavingPrices}
                        className="mt-6 w-full bg-gray-900 hover:bg-gray-800 disabled:opacity-60 text-white font-bold py-2.5 rounded-xl transition-colors flex items-center justify-center gap-2"
                    >
                        <FiSave /> {isSavingPrices ? 'Guardando...' : 'Guardar Precios'}
                    </button>
                </div>

                {/* Integración PayPhone */}
                <div className="theme-card-luxury p-6 relative overflow-hidden flex flex-col">
                    <span className="pointer-events-none absolute top-0 left-0 h-[2.5px] w-24 bg-gradient-to-r from-[var(--theme-gold)] via-[var(--theme-primary)] to-transparent" aria-hidden="true" />
                    {/* Decorative PayPhone element */}
                    <div className="absolute -right-6 -top-6 w-24 h-24 bg-amber-50 rounded-full flex items-center justify-center opacity-60 pointer-events-none">
                        <FiCreditCard className="text-4xl text-[var(--theme-gold)]" />
                    </div>

                    <div className="mb-6 border-b border-gray-100 pb-4 relative z-10">
                        <div className="flex items-center gap-2">
                            <h4 className="text-lg font-extrabold text-gray-900 flex items-center gap-2">
                                <span className="w-1 h-4 rounded-full bg-[var(--theme-gold)]" />
                                <span>Pasarela PayPhone</span>
                            </h4>
                            <span
                                className={`px-2 py-0.5 text-[10px] font-black uppercase rounded-full border ${
                                    isPayPhoneActive ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-gray-100 text-gray-500 border-gray-200'
                                }`}
                            >
                                {isPayPhoneActive ? 'Activa' : 'Sin configurar'}
                            </span>
                        </div>
                        <p className="text-xs text-gray-500 mt-1">Habilita el cobro con tarjetas de crédito/débito a tus alumnos.</p>
                    </div>

                    <form onSubmit={handleSavePayPhone} className="space-y-5 flex-1 relative z-10">

                        <div className="bg-amber-50/60 border border-amber-200/80 p-3 rounded-xl flex gap-3 text-xs text-amber-900 mb-2">
                            <FiAlertTriangle className="text-xl shrink-0 text-[var(--theme-gold-dark)]" />
                            <p>Tus credenciales de PayPhone son sensibles. Nunca compartas tu Token con nadie.</p>
                        </div>

                        <div>
                            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">Store ID</label>
                            <input
                                type="text"
                                value={payPhoneStoreId}
                                onChange={(e) => setPayPhoneStoreId(e.target.value)}
                                disabled={!isEditingPayPhone}
                                placeholder="Ej: store_892374"
                                className="w-full px-4 py-2.5 bg-white border border-gray-200 rounded-xl text-gray-900 font-mono text-sm focus:outline-none focus:border-[var(--theme-primary)] focus:ring-2 focus:ring-[var(--theme-primary)]/15 disabled:bg-gray-50 disabled:text-gray-500 transition-all"
                            />
                        </div>

                        <div>
                            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2 flex items-center gap-1">
                                <FiLock className="text-[var(--theme-primary)]" /> Authorization Token
                            </label>
                            <input
                                type={isEditingPayPhone ? 'text' : 'password'}
                                value={payPhoneToken}
                                onChange={(e) => setPayPhoneToken(e.target.value)}
                                disabled={!isEditingPayPhone}
                                placeholder="Ingresa tu token de PayPhone..."
                                className="w-full px-4 py-2.5 bg-white border border-gray-200 rounded-xl text-gray-900 font-mono text-sm focus:outline-none focus:border-[var(--theme-primary)] focus:ring-2 focus:ring-[var(--theme-primary)]/15 disabled:bg-gray-50 disabled:text-gray-500 transition-all"
                            />
                        </div>

                        <div className="pt-4 mt-auto">
                            {!isEditingPayPhone ? (
                                <button
                                    type="button"
                                    onClick={() => setIsEditingPayPhone(true)}
                                    className="w-full bg-amber-50 hover:bg-amber-100/80 border border-amber-200 text-amber-900 font-bold py-2.5 rounded-xl transition-colors text-sm"
                                >
                                    Editar Credenciales
                                </button>
                            ) : (
                                <div className="flex gap-2">
                                    <button
                                        type="button"
                                        onClick={() => setIsEditingPayPhone(false)}
                                        className="flex-1 bg-white border border-gray-200 hover:bg-gray-50 text-gray-700 font-bold py-2.5 rounded-xl transition-colors text-sm"
                                    >
                                        Cancelar
                                    </button>
                                    <button
                                        type="submit"
                                        disabled={isSavingPayPhone}
                                        className="flex-[2] bg-gradient-to-r from-[var(--theme-primary)] to-[var(--theme-primary-dark)] hover:brightness-110 disabled:opacity-60 text-white font-bold py-2.5 rounded-xl transition-all text-sm flex items-center justify-center gap-2 shadow-md shadow-red-600/20"
                                    >
                                        <FiCheckCircle /> {isSavingPayPhone ? 'Guardando...' : 'Guardar PayPhone'}
                                    </button>
                                </div>
                            )}
                        </div>
                    </form>
                </div>

            </div>
        </div>
    );
};
