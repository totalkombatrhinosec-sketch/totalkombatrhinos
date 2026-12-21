import React, { useEffect, useState, useCallback } from 'react';
import { FiUserPlus, FiShield, FiCheck, FiTrash2, FiX } from 'react-icons/fi';
import { settingsService } from '../../../../services/settings.service';
import { useAuthStore } from '../../../../store/auth.store';
import Swal from 'sweetalert2';

export const StaffRolesTab: React.FC = () => {
    const { user: currentUser } = useAuthStore();
    const [staff, setStaff] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);

    const [firstName, setFirstName] = useState('');
    const [lastName, setLastName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');

    const fetchStaff = useCallback(async () => {
        setIsLoading(true);
        try {
            const list = await settingsService.getStaff();
            setStaff(list);
        } catch (error) {
            console.error('Error loading staff:', error);
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchStaff();
    }, [fetchStaff]);

    const handleCreate = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            await settingsService.createStaff({ firstName, lastName, email, password });
            Swal.fire({ icon: 'success', title: 'Miembro agregado', timer: 1300, showConfirmButton: false });
            setIsModalOpen(false);
            setFirstName('');
            setLastName('');
            setEmail('');
            setPassword('');
            fetchStaff();
        } catch (err: any) {
            Swal.fire('Error', err?.response?.data?.message || 'No se pudo agregar al miembro', 'error');
        }
    };

    const handleRemove = async (id: string) => {
        const confirm = await Swal.fire({
            title: '¿Eliminar miembro del staff?',
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#ef4444',
            confirmButtonText: 'Eliminar',
            cancelButtonText: 'Cancelar',
        });
        if (!confirm.isConfirmed) return;
        try {
            await settingsService.removeStaff(id);
            fetchStaff();
        } catch (err: any) {
            Swal.fire('Error', err?.response?.data?.message || 'No se pudo eliminar', 'error');
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-wrap justify-between items-center gap-4 theme-card-luxury relative overflow-hidden p-6">
                <span className="pointer-events-none absolute top-0 left-0 h-[2.5px] w-28 bg-gradient-to-r from-[var(--theme-primary)] via-[var(--theme-gold)] to-transparent" aria-hidden="true" />
                <div>
                    <h3 className="text-lg font-extrabold text-gray-900 flex items-center gap-2">
                        <span className="w-1 h-4 rounded-full bg-[var(--theme-primary)]" />
                        <span>Equipo de Trabajo (Staff)</span>
                    </h3>
                    <p className="text-sm text-gray-500 mt-1">Administra las cuentas con acceso al panel del club.</p>
                </div>
                <button
                    onClick={() => setIsModalOpen(true)}
                    className="bg-gradient-to-r from-[var(--theme-primary)] to-[var(--theme-primary-dark)] hover:opacity-95 text-white px-5 py-2.5 rounded-xl flex items-center gap-2 shadow-sm transition-all font-bold text-sm"
                >
                    <FiUserPlus className="text-lg" />
                    <span>Invitar Miembro</span>
                </button>
            </div>

            {isLoading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-pulse">
                    {[1, 2, 3].map((i) => (
                        <div key={i} className="bg-white rounded-3xl border border-gray-100 p-6 h-44 flex flex-col justify-between">
                            <div className="flex items-center gap-4">
                                <div className="w-12 h-12 rounded-full bg-gray-200/80" />
                                <div className="space-y-2">
                                    <div className="h-4 w-32 rounded bg-gray-200" />
                                    <div className="h-3 w-24 rounded bg-gray-100" />
                                </div>
                            </div>
                            <div className="h-6 w-20 rounded-full bg-gray-100" />
                        </div>
                    ))}
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {staff.map(member => (
                        <div key={member.id} className="theme-card-luxury relative overflow-hidden flex flex-col hover:border-[var(--theme-primary)]/30 transition-colors">
                            <span className="pointer-events-none absolute top-0 left-0 h-[2.5px] w-24 bg-gradient-to-r from-[var(--theme-primary)] via-[var(--theme-gold)] to-transparent" aria-hidden="true" />
                            <div className="p-6 border-b border-gray-100 flex items-start justify-between">
                                <div className="flex gap-4 items-center">
                                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[var(--theme-primary)] to-[var(--theme-primary-dark)] text-white flex items-center justify-center font-extrabold text-lg shadow-sm">
                                        {(member.firstName || 'U').charAt(0)}
                                    </div>
                                    <div>
                                        <h4 className="font-bold text-gray-900">{member.firstName} {member.lastName}</h4>
                                        <p className="text-xs text-gray-500">{member.email}</p>
                                    </div>
                                </div>
                                {member.id !== currentUser?.id && (
                                    <button
                                        onClick={() => handleRemove(member.id)}
                                        className="text-gray-400 hover:text-red-500 p-1.5 rounded-lg"
                                        title="Eliminar miembro"
                                    >
                                        <FiTrash2 />
                                    </button>
                                )}
                            </div>

                            <div className="p-6 flex-1 bg-gray-50/50">
                                <div className="flex items-center justify-between mb-4">
                                    <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Rol Asignado</span>
                                    <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded-md bg-red-100 text-[var(--theme-primary)]">
                                        {member.role}
                                    </span>
                                </div>
                                <div className="space-y-2">
                                    <p className="text-xs font-bold text-gray-400 uppercase tracking-wider flex items-center gap-1"><FiShield /> Permisos</p>
                                    <div className="flex items-center gap-2 text-sm text-gray-700">
                                        <FiCheck className="text-green-500" /> Acceso Administrativo del Club
                                    </div>
                                </div>
                            </div>

                            <div className="px-6 py-4 border-t border-gray-100 bg-white flex items-center justify-between">
                                <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Estado</span>
                                <span className="text-xs font-bold flex items-center gap-1 text-green-600">
                                    <span className="w-2 h-2 rounded-full bg-green-500"></span>
                                    Activo
                                </span>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {isModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/40 backdrop-blur-sm">
                    <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl relative overflow-hidden border border-gray-100">
                        <span className="pointer-events-none absolute top-0 left-0 h-[2.5px] w-28 bg-gradient-to-r from-[var(--theme-primary)] via-[var(--theme-gold)] to-transparent" aria-hidden="true" />
                        <div className="flex justify-between items-center p-5 border-b border-gray-100">
                            <div className="flex items-center gap-2.5">
                                <span className="w-1 h-4 rounded-full bg-[var(--theme-primary)]" />
                                <h3 className="text-lg font-extrabold text-gray-900">Agregar Miembro al Staff</h3>
                            </div>
                            <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-gray-600 p-1 rounded-full">
                                <FiX className="text-xl" />
                            </button>
                        </div>
                        <form onSubmit={handleCreate} className="p-5 space-y-4">
                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-xs font-bold text-gray-600 mb-1">Nombre</label>
                                    <input type="text" required value={firstName} onChange={(e) => setFirstName(e.target.value)} className="w-full bg-gray-50/60 border border-gray-200 rounded-xl px-3 py-2 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-[var(--theme-primary)]/20 focus:border-[var(--theme-primary)]" />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-gray-600 mb-1">Apellido</label>
                                    <input type="text" required value={lastName} onChange={(e) => setLastName(e.target.value)} className="w-full bg-gray-50/60 border border-gray-200 rounded-xl px-3 py-2 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-[var(--theme-primary)]/20 focus:border-[var(--theme-primary)]" />
                                </div>
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-gray-600 mb-1">Email</label>
                                <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="w-full bg-gray-50/60 border border-gray-200 rounded-xl px-3 py-2 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-[var(--theme-primary)]/20 focus:border-[var(--theme-primary)]" />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-gray-600 mb-1">Contraseña inicial</label>
                                <input type="password" required minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} className="w-full bg-gray-50/60 border border-gray-200 rounded-xl px-3 py-2 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-[var(--theme-primary)]/20 focus:border-[var(--theme-primary)]" />
                            </div>
                            <div className="flex justify-end gap-2 pt-2">
                                <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 text-sm font-semibold text-gray-600 hover:bg-gray-100 rounded-xl">Cancelar</button>
                                <button type="submit" className="px-5 py-2 text-sm font-bold text-white bg-gradient-to-r from-[var(--theme-primary)] to-[var(--theme-primary-dark)] hover:opacity-95 rounded-xl shadow-sm">Crear Cuenta</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};
