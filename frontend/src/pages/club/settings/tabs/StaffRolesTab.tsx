import React, { useEffect, useState, useCallback, useRef } from 'react';
import { FiUserPlus, FiShield, FiCheck, FiTrash2, FiX, FiEdit2, FiEye, FiEyeOff, FiLock, FiCamera, FiMail } from 'react-icons/fi';
import { settingsService } from '../../../../services/settings.service';
import { useAuthStore } from '../../../../store/auth.store';
import { UserRole } from '../../../../types/auth.types';
import { CLUB_STAFF_ROLES, ROLE_META } from '../../../../config/permissions';
import Swal from 'sweetalert2';

export const StaffRolesTab: React.FC = () => {
    const { user: currentUser, setUser } = useAuthStore();
    const [staff, setStaff] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isUploadingPhoto, setIsUploadingPhoto] = useState(false);
    const [editingMember, setEditingMember] = useState<any | null>(null);
    const photoInputRef = useRef<HTMLInputElement>(null);

    const [firstName, setFirstName] = useState('');
    const [lastName, setLastName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [role, setRole] = useState<UserRole>(UserRole.CLUB_ADMIN);
    const [currentPassword, setCurrentPassword] = useState('');
    const [showCurrentPassword, setShowCurrentPassword] = useState(false);
    const [isVerified, setIsVerified] = useState(true);

    const apiBase = (import.meta.env.VITE_API_URL || (import.meta.env.DEV ? 'http://localhost:4000/api' : '/api')).replace(/\/api\/?$/, '');
    const resolveAvatar = (url?: string | null) => {
        if (!url) return null;
        if (url.startsWith('http') || url.startsWith('data:')) return url;
        return `${apiBase}${url.startsWith('/') ? '' : '/'}${url}`;
    };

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

    const openCreateModal = () => {
        setEditingMember(null);
        setFirstName('');
        setLastName('');
        setEmail('');
        setPassword('');
        setShowPassword(false);
        setRole(UserRole.CLUB_ADMIN);
        setCurrentPassword('');
        setShowCurrentPassword(false);
        setIsVerified(true);
        setIsModalOpen(true);
    };

    const openEditModal = (member: any) => {
        setEditingMember(member);
        setFirstName(member.firstName || '');
        setLastName(member.lastName || '');
        setEmail(member.email || '');
        setPassword('');
        setShowPassword(false);
        setRole((member.role as UserRole) || UserRole.CLUB_ADMIN);
        setCurrentPassword('');
        setShowCurrentPassword(false);
        setIsVerified(member.isVerified !== false);
        setIsModalOpen(true);
    };

    const requiresStepUp = editingMember
        ? email.trim().toLowerCase() !== (editingMember.email || '').toLowerCase() ||
          password.trim().length > 0 ||
          role !== editingMember.role ||
          (editingMember.id !== currentUser?.id && isVerified !== (editingMember.isVerified !== false))
        : true;

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (requiresStepUp && !currentPassword.trim()) {
            Swal.fire('Confirmación requerida', 'Ingresa tu contraseña actual para autorizar este cambio de seguridad.', 'warning');
            return;
        }
        setIsSubmitting(true);
        try {
            if (editingMember) {
                const payload: any = {
                    firstName: firstName.trim(),
                    lastName: lastName.trim(),
                    email: email.trim(),
                    role,
                };
                if (password.trim()) {
                    payload.password = password;
                }
                if (editingMember.id !== currentUser?.id) {
                    payload.isVerified = isVerified;
                }
                if (requiresStepUp) {
                    payload.currentPassword = currentPassword;
                }

                const updated = await settingsService.updateStaff(editingMember.id, payload);
                if (editingMember.id === currentUser?.id && currentUser) {
                    setUser({
                        ...currentUser,
                        firstName: updated.firstName,
                        lastName: updated.lastName,
                        email: updated.email,
                        role: updated.role,
                    });
                }
                Swal.fire({ icon: 'success', title: 'Miembro actualizado', timer: 1300, showConfirmButton: false });
            } else {
                await settingsService.createStaff({
                    firstName: firstName.trim(),
                    lastName: lastName.trim(),
                    email: email.trim(),
                    password,
                    role,
                    currentPassword,
                });
                Swal.fire({ icon: 'success', title: 'Miembro agregado', timer: 1300, showConfirmButton: false });
            }
            setIsModalOpen(false);
            fetchStaff();
        } catch (err: any) {
            Swal.fire('Error', err?.response?.data?.message || 'No se pudo guardar el miembro', 'error');
        } finally {
            setIsSubmitting(false);
        }
    };

    const handlePhotoChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        e.target.value = '';
        if (!file || !editingMember) return;
        setIsUploadingPhoto(true);
        try {
            const newUrl = await settingsService.uploadStaffPhoto(editingMember.id, file);
            setEditingMember((prev: any) => (prev ? { ...prev, profileImage: newUrl } : prev));
            setStaff((prev) => prev.map((m) => (m.id === editingMember.id ? { ...m, profileImage: newUrl } : m)));
            if (editingMember.id === currentUser?.id && currentUser) {
                setUser({ ...currentUser, profileImage: newUrl });
            }
            Swal.fire({ toast: true, position: 'top-end', icon: 'success', title: 'Foto de perfil actualizada', showConfirmButton: false, timer: 1600 });
        } catch (err: any) {
            Swal.fire('Error', err?.response?.data?.message || 'No se pudo subir la foto de perfil', 'error');
        } finally {
            setIsUploadingPhoto(false);
        }
    };

    const handleRemove = async (id: string) => {
        const confirm = await Swal.fire({
            title: '¿Eliminar miembro del staff?',
            text: 'Por seguridad, confirma con tu contraseña actual para revocar el acceso.',
            icon: 'warning',
            input: 'password',
            inputPlaceholder: 'Tu contraseña actual',
            inputAttributes: { autocomplete: 'current-password' },
            showCancelButton: true,
            confirmButtonColor: '#b91c1c',
            confirmButtonText: 'Eliminar',
            cancelButtonText: 'Cancelar',
            preConfirm: (val) => {
                if (!val || !String(val).trim()) {
                    Swal.showValidationMessage('Debes ingresar tu contraseña actual');
                    return false;
                }
                return String(val);
            },
        });
        if (!confirm.isConfirmed || !confirm.value) return;
        try {
            await settingsService.removeStaff(id, confirm.value);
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
                    onClick={openCreateModal}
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
                <div className="flex flex-wrap gap-6 items-stretch">
                    {staff.map(member => {
                        const avatarUrl = resolveAvatar(member.profileImage);
                        const isSelf = member.id === currentUser?.id;
                        const active = member.isVerified !== false;
                        return (
                            <div
                                key={member.id}
                                className="relative overflow-hidden w-full max-w-[600px] bg-gradient-to-br from-white via-white to-[#fdfbf6] rounded-[24px] border border-[#e5d5b3]/70 ring-1 ring-inset ring-black/[0.025] shadow-[0_20px_50px_-14px_rgba(15,23,42,0.14),0_6px_18px_-6px_rgba(212,149,36,0.12)] hover:shadow-[0_24px_56px_-12px_rgba(15,23,42,0.18),0_8px_24px_-6px_rgba(212,149,36,0.18)] hover:-translate-y-0.5 transition-all duration-300 flex flex-col"
                            >
                                {/* Top metallic gold hairline */}
                                <span
                                    className="pointer-events-none absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-[#b8860b] via-[#fce79c] to-transparent"
                                    aria-hidden="true"
                                />

                                {/* Top-Left Curved Crimson & Gold Ribbon */}
                                <svg
                                    viewBox="0 0 130 95"
                                    className="pointer-events-none absolute top-0 left-0 w-24 h-[70px] drop-shadow-[0_3px_6px_rgba(127,29,29,0.2)]"
                                    aria-hidden="true"
                                >
                                    <defs>
                                        <linearGradient id={`tlRed-${member.id}`} x1="0%" y1="0%" x2="100%" y2="100%">
                                            <stop offset="0%" stopColor="#6b0f14" />
                                            <stop offset="52%" stopColor="#b91c1c" />
                                            <stop offset="100%" stopColor="#ef4444" />
                                        </linearGradient>
                                        <linearGradient id={`tlGold-${member.id}`} x1="0%" y1="0%" x2="100%" y2="100%">
                                            <stop offset="0%" stopColor="#fff7d6" />
                                            <stop offset="45%" stopColor="#d49524" />
                                            <stop offset="100%" stopColor="#7c4a08" />
                                        </linearGradient>
                                    </defs>
                                    <path d="M0 0 H108 C58 10 22 36 0 80 Z" fill={`url(#tlRed-${member.id})`} />
                                    <path d="M0 80 C22 36 58 10 108 0 H122 C68 14 29 42 4 88 Z" fill={`url(#tlGold-${member.id})`} />
                                </svg>

                                {/* Bottom-Right Curved Crimson & Gold Ribbon */}
                                <svg
                                    viewBox="0 0 100 70"
                                    className="pointer-events-none absolute bottom-0 right-0 w-14 h-10 drop-shadow-[0_-2px_6px_rgba(127,29,29,0.16)]"
                                    aria-hidden="true"
                                >
                                    <defs>
                                        <linearGradient id={`brRed-${member.id}`} x1="100%" y1="100%" x2="0%" y2="0%">
                                            <stop offset="0%" stopColor="#6b0f14" />
                                            <stop offset="58%" stopColor="#b91c1c" />
                                            <stop offset="100%" stopColor="#ef4444" />
                                        </linearGradient>
                                        <linearGradient id={`brGold-${member.id}`} x1="100%" y1="100%" x2="0%" y2="0%">
                                            <stop offset="0%" stopColor="#fff7d6" />
                                            <stop offset="45%" stopColor="#d49524" />
                                            <stop offset="100%" stopColor="#7c4a08" />
                                        </linearGradient>
                                    </defs>
                                    <path d="M100 70 H28 C64 60 85 40 100 8 Z" fill={`url(#brRed-${member.id})`} />
                                    <path d="M100 8 C85 40 64 60 28 70 H16 C56 58 79 36 96 0 Z" fill={`url(#brGold-${member.id})`} />
                                </svg>

                                {/* Main 2-Column Body */}
                                <div className="relative z-10 grid grid-cols-1 sm:grid-cols-[216px_1fr] gap-5 px-5 sm:px-6 pt-6 pb-4 flex-1 items-center">
                                    {/* Left Column: Avatar + Identity */}
                                    <div className="flex flex-col items-center text-center sm:pr-5 sm:border-r sm:border-gray-200/80">
                                        <div className="relative">
                                            <div className="w-[86px] h-[86px] rounded-[20px] p-[3px] bg-gradient-to-br from-[#fff5cc] via-[#d49524] to-[#881318] shadow-[0_10px_24px_-4px_rgba(180,120,30,0.28)]">
                                                <div className="w-full h-full rounded-[17px] overflow-hidden bg-white ring-1 ring-inset ring-black/5 flex items-center justify-center">
                                                    {avatarUrl ? (
                                                        <img
                                                            src={avatarUrl}
                                                            alt={member.firstName}
                                                            className="w-full h-full object-cover"
                                                        />
                                                    ) : (
                                                        <div className="w-full h-full bg-gradient-to-br from-[var(--theme-primary)] to-[var(--theme-primary-dark)] text-white flex items-center justify-center font-extrabold text-3xl">
                                                            {(member.firstName || 'U').charAt(0).toUpperCase()}
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                            <span
                                                title={active ? 'Cuenta activa' : 'Cuenta suspendida'}
                                                className={`absolute -bottom-1 -right-1 w-[18px] h-[18px] rounded-full border-[3px] border-white shadow-sm ${active ? 'bg-emerald-500' : 'bg-amber-500'}`}
                                            />
                                        </div>

                                        <h4 className="mt-3 text-[17px] font-black tracking-[-0.01em] text-[#0f172a] leading-tight">
                                            {member.firstName} {member.lastName}
                                        </h4>

                                        {isSelf && (
                                            <span className="mt-1 inline-flex items-center px-2.5 py-0.5 rounded-full bg-slate-100 border border-slate-200/90 text-[10px] font-extrabold text-slate-600 shadow-[inset_0_1px_0_#fff]">
                                                Tú
                                            </span>
                                        )}

                                        <p className="mt-1.5 text-[11.5px] text-slate-500 flex items-center justify-center gap-1 max-w-full">
                                            <FiMail className="shrink-0 text-slate-400 text-xs" />
                                            <span className="truncate">{member.email}</span>
                                        </p>

                                        <span
                                            className={`mt-2.5 inline-flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-[0.06em] px-3 py-1 rounded-full shadow-sm ${ROLE_META[member.role as UserRole]?.badgeClass || 'bg-red-50 text-[#b91c1c] border border-red-200'}`}
                                        >
                                            <FiShield className="text-[11px]" />
                                            {ROLE_META[member.role as UserRole]?.label || member.role}
                                        </span>
                                    </div>

                                    {/* Right Column: Crimson Banner + Permissions */}
                                    <div className="flex flex-col justify-center min-w-0">
                                        <div className="relative overflow-hidden flex items-center gap-2 px-3.5 py-2 rounded-xl bg-gradient-to-r from-[#751015] via-[#b91c1c] to-[#dc2626] text-white shadow-[0_6px_16px_-2px_rgba(185,28,28,0.34),inset_0_1px_0_rgba(255,255,255,0.28)]">
                                            <FiShield className="text-[15px] shrink-0 text-white/95" />
                                            <span className="text-[11.5px] font-black tracking-[0.08em] uppercase">
                                                Alcance y Permisos
                                            </span>
                                            {/* Angled Gold Stripes */}
                                            <div className="ml-auto flex items-center gap-1.5 pr-0.5" aria-hidden="true">
                                                <span className="w-2 h-8 -my-2 bg-gradient-to-b from-[#fff7d6] via-[#fbd36a] to-[#c98b24] -skew-x-[24deg] rounded-[1px] shadow-sm" />
                                                <span className="w-2 h-8 -my-2 bg-gradient-to-b from-[#fff7d6] via-[#fbd36a] to-[#c98b24] -skew-x-[24deg] rounded-[1px] shadow-sm" />
                                            </div>
                                        </div>

                                        <div className="mt-3 divide-y divide-gray-200/70">
                                            {(ROLE_META[member.role as UserRole]?.permissionsSummary || ['Acceso al panel del club']).map((perm) => (
                                                <div key={perm} className="py-2 first:pt-1 last:pb-0.5 flex items-center gap-2.5 text-[12.5px] text-[#0f172a] font-semibold">
                                                    <span className="w-6 h-6 rounded-lg bg-gradient-to-br from-emerald-50 to-emerald-100/70 border border-emerald-200/80 text-emerald-600 flex items-center justify-center shrink-0 shadow-[inset_0_1px_0_#fff]">
                                                        <FiCheck className="text-[13px] stroke-[2.8]" />
                                                    </span>
                                                    <span className="leading-snug">{perm}</span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </div>

                                {/* Subtle Gold-to-Gray Divider */}
                                <div className="relative z-10 mx-5 sm:mx-6 h-[1.5px] bg-gradient-to-r from-[#d49524]/80 via-[#ead8b4] to-gray-200/40" />

                                {/* Footer */}
                                <div className="relative z-10 px-5 sm:px-6 pr-8 sm:pr-10 py-3.5 flex items-center justify-between gap-3">
                                    <span
                                        className={`inline-flex items-center gap-1.5 text-[11.5px] font-extrabold px-3.5 py-1.5 rounded-full border ${
                                            active
                                                ? 'bg-emerald-50/90 text-emerald-700 border-emerald-200/90 shadow-[0_2px_10px_rgba(16,185,129,0.14),inset_0_1px_0_#fff]'
                                                : 'bg-amber-50/90 text-amber-700 border-amber-200/90'
                                        }`}
                                    >
                                        <span className={`w-1.5 h-1.5 rounded-full ${active ? 'bg-emerald-500' : 'bg-amber-500'}`} />
                                        {active ? 'Activo' : 'Suspendido'}
                                    </span>

                                    <div className="flex items-center gap-2">
                                        {!isSelf && (
                                            <button
                                                onClick={() => handleRemove(member.id)}
                                                className="h-9 w-9 rounded-full border border-gray-200 bg-white text-gray-500 hover:bg-gray-100 hover:text-gray-900 flex items-center justify-center transition-colors shadow-sm"
                                                title="Eliminar miembro"
                                            >
                                                <FiTrash2 className="text-sm" />
                                            </button>
                                        )}
                                        <button
                                            onClick={() => openEditModal(member)}
                                            className="h-10 px-5 rounded-full bg-gradient-to-b from-[#e11d2e] via-[#b91c1c] to-[#7f1d1d] border-[1.5px] border-[#fbd36a] text-white text-xs sm:text-[13px] font-extrabold flex items-center gap-2 whitespace-nowrap shadow-[0_6px_16px_-2px_rgba(185,28,28,0.4),inset_0_1px_0_rgba(255,255,255,0.28)] hover:brightness-110 active:scale-[0.98] transition-all"
                                            title="Editar miembro"
                                        >
                                            <FiEdit2 className="text-xs shrink-0" />
                                            <span>Gestionar</span>
                                        </button>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            {isModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/40 backdrop-blur-sm">
                    <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl relative overflow-hidden border border-gray-100">
                        <span className="pointer-events-none absolute top-0 left-0 h-[2.5px] w-28 bg-gradient-to-r from-[var(--theme-primary)] via-[var(--theme-gold)] to-transparent" aria-hidden="true" />
                        <div className="flex justify-between items-center p-5 border-b border-gray-100">
                            <div className="flex items-center gap-2.5">
                                <span className="w-1 h-4 rounded-full bg-[var(--theme-primary)]" />
                                <h3 className="text-lg font-extrabold text-gray-900">
                                    {editingMember ? 'Editar Miembro del Staff' : 'Agregar Miembro al Staff'}
                                </h3>
                            </div>
                            <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-gray-600 p-1 rounded-full">
                                <FiX className="text-xl" />
                            </button>
                        </div>
                        <form onSubmit={handleSubmit} className="p-5 space-y-4">
                            {editingMember && (
                                <div className="flex items-center gap-4 p-3 rounded-xl bg-gray-50/80 border border-gray-200/80">
                                    <div className="w-14 h-14 rounded-full overflow-hidden shrink-0 border border-gray-200 bg-gradient-to-br from-[var(--theme-primary)] to-[var(--theme-primary-dark)] text-white flex items-center justify-center font-extrabold text-xl shadow-sm">
                                        {resolveAvatar(editingMember.profileImage) ? (
                                            <img src={resolveAvatar(editingMember.profileImage)!} alt={editingMember.firstName} className="w-full h-full object-cover" />
                                        ) : (
                                            <span>{(editingMember.firstName || 'U').charAt(0).toUpperCase()}</span>
                                        )}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <p className="text-xs font-bold text-gray-800">Foto de Perfil</p>
                                        <p className="text-[11px] text-gray-400">JPG, PNG o WebP (máx. 5 MB)</p>
                                    </div>
                                    <input
                                        ref={photoInputRef}
                                        type="file"
                                        accept="image/jpeg,image/png,image/webp,image/gif"
                                        onChange={handlePhotoChange}
                                        className="hidden"
                                    />
                                    <button
                                        type="button"
                                        disabled={isUploadingPhoto}
                                        onClick={() => photoInputRef.current?.click()}
                                        className="px-3 py-1.5 rounded-xl bg-white border border-gray-200 hover:bg-gray-100 text-xs font-bold text-gray-700 flex items-center gap-1.5 shrink-0 disabled:opacity-60"
                                    >
                                        <FiCamera />
                                        <span>{isUploadingPhoto ? 'Subiendo...' : 'Cambiar foto'}</span>
                                    </button>
                                </div>
                            )}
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
                                <label className="block text-xs font-bold text-gray-600 mb-1">Rol Asignado</label>
                                <select
                                    value={role}
                                    onChange={(e) => setRole(e.target.value as UserRole)}
                                    className="w-full bg-gray-50/60 border border-gray-200 rounded-xl px-3 py-2 text-sm font-medium text-gray-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[var(--theme-primary)]/20 focus:border-[var(--theme-primary)]"
                                >
                                    {CLUB_STAFF_ROLES.map((r) => (
                                        <option key={r} value={r}>
                                            {ROLE_META[r].label}
                                        </option>
                                    ))}
                                </select>
                                <div className="mt-2 p-2.5 rounded-xl bg-gray-50 border border-gray-200/80 space-y-1">
                                    <p className="text-[11px] text-gray-500 font-medium">{ROLE_META[role]?.description}</p>
                                    {(ROLE_META[role]?.permissionsSummary || []).map((perm) => (
                                        <p key={perm} className="text-[11px] text-gray-700 flex items-center gap-1.5">
                                            <FiCheck className="text-green-600 shrink-0" />
                                            <span>{perm}</span>
                                        </p>
                                    ))}
                                </div>
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-gray-600 mb-1">
                                    {editingMember ? 'Nueva contraseña (opcional)' : 'Contraseña inicial'}
                                </label>
                                <div className="relative">
                                    <input
                                        type={showPassword ? 'text' : 'password'}
                                        required={!editingMember}
                                        minLength={8}
                                        placeholder={editingMember ? 'Dejar vacío para mantener la actual' : 'Mínimo 8 caracteres'}
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        className="w-full bg-gray-50/60 border border-gray-200 rounded-xl px-3 py-2 pr-10 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-[var(--theme-primary)]/20 focus:border-[var(--theme-primary)]"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword((prev) => !prev)}
                                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700 p-1"
                                        tabIndex={-1}
                                    >
                                        {showPassword ? <FiEyeOff /> : <FiEye />}
                                    </button>
                                </div>
                                {editingMember && (
                                    <p className="text-[11px] text-gray-400 mt-1">
                                        Si cambias la contraseña, se cerrarán las sesiones activas de esta cuenta.
                                    </p>
                                )}
                            </div>
                            {editingMember && editingMember.id !== currentUser?.id && (
                                <label className="flex items-center justify-between p-3 rounded-xl bg-gray-50 border border-gray-200 cursor-pointer">
                                    <div>
                                        <span className="text-xs font-bold text-gray-700 block">Acceso Activo</span>
                                        <span className="text-[11px] text-gray-400">Permite o suspende el inicio de sesión</span>
                                    </div>
                                    <input
                                        type="checkbox"
                                        checked={isVerified}
                                        onChange={(e) => setIsVerified(e.target.checked)}
                                        className="w-4 h-4 accent-[var(--theme-primary)] rounded"
                                    />
                                </label>
                            )}
                            {requiresStepUp && (
                                <div className="p-3.5 rounded-xl bg-amber-50/70 border border-amber-200 space-y-2">
                                    <label className="flex items-center gap-1.5 text-xs font-bold text-amber-900">
                                        <FiLock className="text-amber-700" />
                                        <span>Tu contraseña actual (confirmación de seguridad)</span>
                                    </label>
                                    <div className="relative">
                                        <input
                                            type={showCurrentPassword ? 'text' : 'password'}
                                            required
                                            autoComplete="current-password"
                                            placeholder="Ingresa tu contraseña actual para autorizar"
                                            value={currentPassword}
                                            onChange={(e) => setCurrentPassword(e.target.value)}
                                            className="w-full bg-white border border-amber-300 rounded-xl px-3 py-2 pr-10 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/25 focus:border-amber-500"
                                        />
                                        <button
                                            type="button"
                                            onClick={() => setShowCurrentPassword((prev) => !prev)}
                                            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700 p-1"
                                            tabIndex={-1}
                                        >
                                            {showCurrentPassword ? <FiEyeOff /> : <FiEye />}
                                        </button>
                                    </div>
                                </div>
                            )}
                            <div className="flex justify-end gap-2 pt-2">
                                <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 text-sm font-semibold text-gray-600 hover:bg-gray-100 rounded-xl">Cancelar</button>
                                <button type="submit" disabled={isSubmitting} className="px-5 py-2 text-sm font-bold text-white bg-gradient-to-r from-[var(--theme-primary)] to-[var(--theme-primary-dark)] hover:opacity-95 disabled:opacity-60 rounded-xl shadow-sm">
                                    {isSubmitting ? 'Guardando...' : editingMember ? 'Guardar Cambios' : 'Crear Cuenta'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};
