import React, { useState, useEffect } from 'react';
import { format } from 'date-fns';
import { FiClock, FiX } from 'react-icons/fi';
import Swal from 'sweetalert2';
import { TopNavLayout } from '../../../components/layout/TopNavLayout';
import { AttendanceOverviewTab } from './tabs/AttendanceOverviewTab';
import { AttendanceRegisterTab } from './tabs/AttendanceRegisterTab';
import { AttendanceScannerTab } from './tabs/AttendanceScannerTab';
import { AttendanceHistoryTab } from './tabs/AttendanceHistoryTab';
import { AttendanceReportsTab } from './tabs/AttendanceReportsTab';
import { useUrlTab } from '../../../hooks/useUrlTab';
import { useClubStore } from '../../../store/club.store';
import { useAuthStore } from '../../../store/auth.store';
import { settingsService } from '../../../services/settings.service';

const AttendanceDashboard: React.FC = () => {
    const [activeTab, setActiveTab] = useUrlTab<'general' | 'registro' | 'escaner' | 'historial' | 'reportes'>('general', ['general', 'registro', 'escaner', 'historial', 'reportes']);
    const [selectedDate] = useState(format(new Date(), 'yyyy-MM-dd'));

    const userRole = useAuthStore((s) => s.user?.role);
    const canConfigureTolerance = userRole === 'CLUB_OWNER' || userRole === 'CLUB_ADMIN';

    const clubDetails = useClubStore((s) => s.clubDetails);
    const fetchClubDetails = useClubStore((s) => s.fetchClubDetails);
    const lateToleranceMinutes =
        typeof clubDetails?.lateToleranceMinutes === 'number' ? clubDetails.lateToleranceMinutes : 15;

    const [isToleranceOpen, setIsToleranceOpen] = useState(false);
    const [toleranceInput, setToleranceInput] = useState<string>(String(lateToleranceMinutes));
    const [isSavingTolerance, setIsSavingTolerance] = useState(false);

    useEffect(() => {
        if (clubDetails?.lateToleranceMinutes === undefined) {
            fetchClubDetails();
        }
    }, [clubDetails?.lateToleranceMinutes, fetchClubDetails]);

    const openToleranceModal = () => {
        setToleranceInput(String(lateToleranceMinutes));
        setIsToleranceOpen(true);
    };

    const handleSaveTolerance = async (e: React.FormEvent) => {
        e.preventDefault();
        const parsed = parseInt(toleranceInput, 10);
        if (Number.isNaN(parsed) || parsed < 0 || parsed > 120) {
            Swal.fire('Valor inválido', 'Ingresa un número entero entre 0 y 120 minutos.', 'warning');
            return;
        }
        setIsSavingTolerance(true);
        try {
            let clubId = clubDetails?.id;
            if (!clubId) {
                const fetched = await settingsService.getMyClub(true);
                clubId = fetched?.id;
            }
            if (!clubId) {
                throw new Error('No se pudo identificar el club.');
            }
            await settingsService.updateClub(clubId, { lateToleranceMinutes: parsed });
            await fetchClubDetails(true);
            setIsToleranceOpen(false);
            Swal.fire({
                icon: 'success',
                title: parsed === 0 ? 'Sin tolerancia configurada' : `Tolerancia actualizada: ${parsed} min`,
                toast: true,
                position: 'top-end',
                showConfirmButton: false,
                timer: 2600,
            });
        } catch (error: any) {
            Swal.fire('Error', error?.response?.data?.message || 'No se pudo guardar la tolerancia.', 'error');
        } finally {
            setIsSavingTolerance(false);
        }
    };

    const previewMinutes = (() => {
        const n = parseInt(toleranceInput, 10);
        return Number.isNaN(n) || n < 0 ? 0 : Math.min(120, n);
    })();
    const previewTime = (() => {
        const total = 18 * 60 + previewMinutes;
        const h = Math.floor(total / 60) % 24;
        const m = total % 60;
        return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
    })();
    const previewLateTime = (() => {
        const total = 18 * 60 + previewMinutes + 1;
        const h = Math.floor(total / 60) % 24;
        const m = total % 60;
        return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
    })();

    const tabs = [
        { id: 'general', label: 'General' },
        { id: 'registro', label: 'Registro' },
        { id: 'escaner', label: 'Escáner QR' },
        { id: 'historial', label: 'Historial' },
        { id: 'reportes', label: 'Reportes' }
    ] as const;

    return (
        <TopNavLayout>
            <div className="flex flex-col min-h-[calc(100vh-120px)] bg-transparent">
                
                {/* Main Header */}
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
                    <div>
                        <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight flex items-center gap-3">
                            <span className="w-1.5 h-7 rounded-full bg-gradient-to-b from-[var(--theme-primary)] to-[var(--theme-gold)]" />
                            <span>Asistencia</span>
                        </h1>
                        <p className="text-sm text-gray-500 mt-1">Control y seguimiento de asistencia de alumnos.</p>
                    </div>

                    {canConfigureTolerance && (
                        <button
                            type="button"
                            onClick={openToleranceModal}
                            className="bg-white border border-gray-200 hover:border-[var(--theme-gold)]/70 hover:bg-amber-50/30 text-gray-800 px-4 py-2.5 rounded-xl flex items-center gap-2 text-sm font-semibold transition-all shadow-sm"
                            title="Configurar minutos de tolerancia para tardanza"
                        >
                            <FiClock className="text-[var(--theme-primary)]" />
                            <span>
                                {lateToleranceMinutes === 0 ? 'Sin tolerancia' : `Tolerancia: ${lateToleranceMinutes} min`}
                            </span>
                        </button>
                    )}
                </div>

                {/* Sub Navigation */}
                <div className="flex items-center gap-1 mb-6 border-b border-gray-200">
                    {tabs.map(tab => (
                        <button 
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id as any)}
                            className={`px-4 py-2 text-sm transition-colors ${
                                activeTab === tab.id 
                                    ? 'font-bold text-[var(--theme-primary)] border-b-2 border-[var(--theme-primary)]' 
                                    : 'font-medium text-gray-500 hover:text-gray-800'
                            }`}
                        >
                            {tab.label}
                        </button>
                    ))}
                </div>
                
                {/* Content Area */}
                <div className="flex-1 pb-10">
                    {activeTab === 'general' && <AttendanceOverviewTab selectedDate={selectedDate} />}
                    {activeTab === 'registro' && <AttendanceRegisterTab selectedDate={selectedDate} />}
                    
                    {activeTab === 'escaner' && <AttendanceScannerTab />}
                    {activeTab === 'historial' && <AttendanceHistoryTab />}
                    {activeTab === 'reportes' && <AttendanceReportsTab />}
                </div>
                
            </div>

            {/* Modal compacto de Tolerancia */}
            {isToleranceOpen && (
                <div
                    className="fixed inset-0 z-[999] flex items-center justify-center p-4 bg-gray-900/40 backdrop-blur-sm"
                    onClick={(e) => {
                        if (e.target === e.currentTarget) setIsToleranceOpen(false);
                    }}
                >
                    <div className="bg-white w-full max-w-sm rounded-2xl shadow-2xl overflow-hidden relative border border-gray-100">
                        <span
                            className="pointer-events-none absolute top-0 left-0 right-0 h-[3px] bg-gradient-to-r from-[var(--theme-primary)] via-[var(--theme-gold)] to-transparent"
                            aria-hidden="true"
                        />
                        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
                            <div className="flex items-center gap-2">
                                <span className="w-1 h-4 rounded-full bg-[var(--theme-primary)]" />
                                <h2 className="text-base font-extrabold text-gray-900">Tolerancia de Tardanza</h2>
                            </div>
                            <button
                                type="button"
                                onClick={() => setIsToleranceOpen(false)}
                                className="p-1.5 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded-full transition-colors"
                            >
                                <FiX className="text-lg" />
                            </button>
                        </div>

                        <form onSubmit={handleSaveTolerance} className="p-5 space-y-4">
                            <div>
                                <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                                    Minutos de tolerancia (0 a 120)
                                </label>
                                <input
                                    type="number"
                                    min={0}
                                    max={120}
                                    step={1}
                                    value={toleranceInput}
                                    onChange={(e) => setToleranceInput(e.target.value)}
                                    required
                                    className="w-full px-3.5 py-2.5 text-sm font-bold text-gray-900 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:border-[var(--theme-primary)] focus:ring-2 focus:ring-[var(--theme-primary)]/15 outline-none"
                                />
                            </div>

                            <div className="p-3 rounded-xl bg-amber-50/70 border border-amber-200/70 text-[11px] text-amber-900 leading-relaxed">
                                {previewMinutes === 0 ? (
                                    <span>
                                        <strong>Sin tolerancia:</strong> si una clase inicia a las <strong>18:00</strong>, desde las <strong>18:01</strong> se marcará como <strong>Tarde</strong>.
                                    </span>
                                ) : (
                                    <span>
                                        Si una clase inicia a las <strong>18:00</strong>: de <strong>18:00</strong> a <strong>{previewTime}</strong> será <strong>Presente</strong>, y desde <strong>{previewLateTime}</strong> será <strong>Tarde</strong>.
                                    </span>
                                )}
                            </div>

                            <div className="flex justify-end gap-2 pt-1">
                                <button
                                    type="button"
                                    onClick={() => setIsToleranceOpen(false)}
                                    disabled={isSavingTolerance}
                                    className="px-4 py-2 rounded-xl text-sm font-semibold text-gray-500 hover:bg-gray-100 transition-colors"
                                >
                                    Cancelar
                                </button>
                                <button
                                    type="submit"
                                    disabled={isSavingTolerance}
                                    className="px-5 py-2 rounded-xl text-sm font-bold text-white bg-gradient-to-r from-[var(--theme-primary)] to-[var(--theme-primary-dark)] hover:brightness-110 shadow-sm transition-all disabled:opacity-50"
                                >
                                    {isSavingTolerance ? 'Guardando...' : 'Guardar'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </TopNavLayout>
    );
};

export default AttendanceDashboard;
