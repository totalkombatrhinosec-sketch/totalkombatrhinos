import React, { useEffect, useRef, useState } from 'react';
import { FiCamera, FiSave, FiMapPin, FiMail, FiPhone, FiUpload } from 'react-icons/fi';
import { settingsService } from '../../../../services/settings.service';
import { useClubStore } from '../../../../store/club.store';
import { useAuthStore } from '../../../../store/auth.store';
import Swal from 'sweetalert2';

export const ClubProfileTab: React.FC = () => {
    const [clubId, setClubId] = useState<string | null>(null);
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [phone, setPhone] = useState('');
    const [address, setAddress] = useState('');
    const [logoUrl, setLogoUrl] = useState('');
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    const [isUploadingLogo, setIsUploadingLogo] = useState(false);
    const logoInputRef = useRef<HTMLInputElement | null>(null);

    useEffect(() => {
        settingsService.getMyClub()
            .then(club => {
                if (club) {
                    setClubId(club.id);
                    setName(club.name || '');
                    setEmail(club.email || '');
                    setPhone(club.phone || '');
                    setAddress(club.address || '');
                    setLogoUrl(club.logoUrl || '');
                }
            })
            .catch(err => console.error('Error loading club profile:', err))
            .finally(() => setIsLoading(false));
    }, []);

    const optimizeLogoFile = (file: File): Promise<File> =>
        new Promise((resolve) => {
            const img = new Image();
            const objUrl = URL.createObjectURL(file);
            img.onload = () => {
                URL.revokeObjectURL(objUrl);
                const maxDim = 512;
                const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
                const width = Math.max(1, Math.round(img.width * scale));
                const height = Math.max(1, Math.round(img.height * scale));
                const canvas = document.createElement('canvas');
                canvas.width = width;
                canvas.height = height;
                const ctx = canvas.getContext('2d');
                if (!ctx) return resolve(file);
                ctx.clearRect(0, 0, width, height);
                ctx.drawImage(img, 0, 0, width, height);
                canvas.toBlob(
                    (blob) => {
                        if (!blob) return resolve(file);
                        const baseName = file.name.replace(/\.[^.]+$/, '');
                        resolve(new File([blob], `${baseName}.webp`, { type: 'image/webp' }));
                    },
                    'image/webp',
                    0.88
                );
            };
            img.onerror = () => {
                URL.revokeObjectURL(objUrl);
                resolve(file);
            };
            img.src = objUrl;
        });

    const handleLogoChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        e.target.value = '';
        if (!file || !clubId) return;

        setIsUploadingLogo(true);
        try {
            const optimizedFile = await optimizeLogoFile(file);
            const uploadedUrl = await settingsService.uploadFile(optimizedFile);
            await settingsService.updateClub(clubId, { logoUrl: uploadedUrl });
            setLogoUrl(uploadedUrl);
            await useClubStore.getState().fetchClubDetails(true);
            Swal.fire({ icon: 'success', title: 'Logo actualizado y optimizado', timer: 1300, showConfirmButton: false });
        } catch (err: any) {
            Swal.fire('Error', err?.response?.data?.message || 'No se pudo subir el logo del club', 'error');
        } finally {
            setIsUploadingLogo(false);
        }
    };

    const resolvedLogoUrl = logoUrl
        ? logoUrl.startsWith('http') || logoUrl.startsWith('data:')
            ? logoUrl
            : `${(import.meta.env.VITE_API_URL || (import.meta.env.DEV ? 'http://localhost:4000/api' : '/api')).replace(/\/api\/?$/, '')}${logoUrl}`
        : '';

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!clubId) return;
        setIsSaving(true);
        try {
            await settingsService.updateClub(clubId, {
                name: name.trim(),
                email: email.trim(),
                phone: phone.trim(),
                address: address.trim(),
            });
            await useClubStore.getState().fetchClubDetails(true);
            const currentUser = useAuthStore.getState().user;
            if (currentUser) {
                useAuthStore.getState().setUser({ ...currentUser, clubName: name.trim() });
            }
            Swal.fire({ icon: 'success', title: 'Perfil del club actualizado', timer: 1400, showConfirmButton: false });
        } catch {
            Swal.fire('Error', 'No se pudo actualizar el perfil del club', 'error');
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <div className="max-w-5xl">
            <div className="grid grid-cols-1 lg:grid-cols-[310px_1fr] gap-6 items-stretch">
                {/* Left Column: Club Identity Card (Pure White Luxury) */}
                <div className="relative overflow-hidden bg-gradient-to-br from-white via-white to-[#fdfbf6] rounded-[24px] border border-[#e5d5b3]/70 ring-1 ring-inset ring-black/[0.025] shadow-[0_20px_50px_-14px_rgba(15,23,42,0.12),0_6px_18px_-6px_rgba(212,149,36,0.1)] p-6 flex flex-col items-center justify-center text-center h-full">
                    <span
                        className="pointer-events-none absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-[#b8860b] via-[#fce79c] to-transparent"
                        aria-hidden="true"
                    />
                    <svg
                        viewBox="0 0 130 95"
                        className="pointer-events-none absolute top-0 left-0 w-24 h-[70px] drop-shadow-[0_3px_6px_rgba(127,29,29,0.18)]"
                        aria-hidden="true"
                    >
                        <defs>
                            <linearGradient id="clubProfRed" x1="0%" y1="0%" x2="100%" y2="100%">
                                <stop offset="0%" stopColor="#6b0f14" />
                                <stop offset="52%" stopColor="#b91c1c" />
                                <stop offset="100%" stopColor="#ef4444" />
                            </linearGradient>
                            <linearGradient id="clubProfGold" x1="0%" y1="0%" x2="100%" y2="100%">
                                <stop offset="0%" stopColor="#fff7d6" />
                                <stop offset="45%" stopColor="#d49524" />
                                <stop offset="100%" stopColor="#7c4a08" />
                            </linearGradient>
                        </defs>
                        <path d="M0 0 H108 C58 10 22 36 0 80 Z" fill="url(#clubProfRed)" />
                        <path d="M0 80 C22 36 58 10 108 0 H122 C68 14 29 42 4 88 Z" fill="url(#clubProfGold)" />
                    </svg>

                    <div className="relative group mt-2">
                        <input
                            ref={logoInputRef}
                            type="file"
                            accept="image/jpeg,image/png,image/webp"
                            className="hidden"
                            onChange={handleLogoChange}
                        />
                        <div className="w-44 h-44 rounded-[28px] p-[4px] bg-gradient-to-br from-[#fff5cc] via-[#d49524] to-[#881318] shadow-[0_14px_32px_-6px_rgba(180,120,30,0.32)]">
                            <div className="w-full h-full rounded-[24px] overflow-hidden bg-white ring-1 ring-inset ring-black/5 flex items-center justify-center">
                                {resolvedLogoUrl ? (
                                    <img
                                        src={resolvedLogoUrl}
                                        alt={name || 'Logo del club'}
                                        className="w-full h-full object-cover"
                                        onError={() => setLogoUrl('')}
                                    />
                                ) : (
                                    <span className="text-5xl font-black text-[var(--theme-primary)]">
                                        {(name || 'T').charAt(0).toUpperCase()}
                                    </span>
                                )}
                            </div>
                        </div>
                        <button
                            type="button"
                            disabled={isUploadingLogo}
                            onClick={() => logoInputRef.current?.click()}
                            aria-label="Cambiar logo del club"
                            className="absolute inset-0 bg-black/50 rounded-[28px] opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white cursor-pointer"
                        >
                            <FiCamera className="text-3xl" />
                        </button>
                    </div>

                    <h3 className="mt-4 text-lg font-black text-[#0f172a] leading-tight">
                        {name || 'Nombre del Club'}
                    </h3>
                    <span className="mt-1.5 inline-flex items-center px-3 py-0.5 rounded-full bg-red-50 border border-red-200/80 text-[10px] font-extrabold uppercase tracking-wider text-[#b91c1c]">
                        Identidad del Club
                    </span>

                    <div className="w-full my-5 h-[1.5px] bg-gradient-to-r from-transparent via-[#e5d5b3] to-transparent" />

                    <button
                        type="button"
                        disabled={isUploadingLogo}
                        onClick={() => logoInputRef.current?.click()}
                        className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-gray-200 hover:border-[#d49524] hover:bg-amber-50/40 text-xs font-extrabold text-gray-800 shadow-sm transition-all disabled:opacity-60"
                    >
                        <FiUpload className="text-[#b91c1c]" />
                        <span>{isUploadingLogo ? 'Subiendo logo...' : resolvedLogoUrl ? 'Cambiar logo' : 'Subir logo del club'}</span>
                    </button>
                    <p className="mt-2 text-[11px] text-gray-400">
                        PNG, JPG o WebP • Recomendado cuadrado
                    </p>
                </div>

                {/* Right Column: Form Card */}
                <div className="relative overflow-hidden bg-gradient-to-br from-white via-white to-[#fdfbf6] rounded-[24px] border border-[#e5d5b3]/70 ring-1 ring-inset ring-black/[0.025] shadow-[0_20px_50px_-14px_rgba(15,23,42,0.12),0_6px_18px_-6px_rgba(212,149,36,0.1)] p-6 sm:p-7">
                    <span
                        className="pointer-events-none absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-[#b8860b] via-[#fce79c] to-transparent"
                        aria-hidden="true"
                    />

                    {/* Crimson Header Banner */}
                    <div className="relative overflow-hidden flex items-center gap-2.5 px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#751015] via-[#b91c1c] to-[#dc2626] text-white shadow-[0_6px_16px_-2px_rgba(185,28,28,0.3),inset_0_1px_0_rgba(255,255,255,0.28)] mb-6">
                        <span className="text-xs font-black tracking-[0.08em] uppercase">
                            Datos del Club y Contacto
                        </span>
                        <div className="ml-auto flex items-center gap-1.5" aria-hidden="true">
                            <span className="w-2 h-8 -my-2 bg-gradient-to-b from-[#fff7d6] via-[#fbd36a] to-[#c98b24] -skew-x-[24deg] rounded-[1px]" />
                            <span className="w-2 h-8 -my-2 bg-gradient-to-b from-[#fff7d6] via-[#fbd36a] to-[#c98b24] -skew-x-[24deg] rounded-[1px]" />
                        </div>
                    </div>

                    {isLoading ? (
                        <div className="space-y-5 animate-pulse">
                            {[1, 2, 3, 4].map((i) => (
                                <div key={i} className="space-y-2">
                                    <div className="h-3 w-32 rounded bg-gray-200" />
                                    <div className="h-11 w-full rounded-xl bg-gray-100" />
                                </div>
                            ))}
                        </div>
                    ) : (
                        <form onSubmit={handleSave} className="space-y-5">
                            <div>
                                <label className="text-[11px] font-extrabold text-slate-500 uppercase tracking-wider block mb-1.5">
                                    Nombre Comercial (Club)
                                </label>
                                <input
                                    type="text"
                                    required
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    placeholder="Ej. Total Kombat Rhinos"
                                    className="w-full bg-slate-50/70 border border-gray-200 rounded-xl px-4 py-3 text-sm font-bold text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#b91c1c]/15 focus:border-[#b91c1c] focus:bg-white transition-all"
                                />
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div>
                                    <label className="text-[11px] font-extrabold text-slate-500 uppercase tracking-wider block mb-1.5">
                                        Teléfono
                                    </label>
                                    <div className="relative">
                                        <FiPhone className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                                        <input
                                            type="tel"
                                            value={phone}
                                            onChange={(e) => setPhone(e.target.value)}
                                            placeholder="Teléfono"
                                            className="w-full pl-10 pr-4 py-3 bg-slate-50/70 border border-gray-200 rounded-xl text-sm text-gray-800 font-medium focus:outline-none focus:ring-2 focus:ring-[#b91c1c]/15 focus:border-[#b91c1c] focus:bg-white transition-all"
                                        />
                                    </div>
                                </div>
                                <div>
                                    <label className="text-[11px] font-extrabold text-slate-500 uppercase tracking-wider block mb-1.5">
                                        Correo de Contacto
                                    </label>
                                    <div className="relative">
                                        <FiMail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                                        <input
                                            type="email"
                                            value={email}
                                            onChange={(e) => setEmail(e.target.value)}
                                            placeholder="correo@tuclub.com"
                                            className="w-full pl-10 pr-4 py-3 bg-slate-50/70 border border-gray-200 rounded-xl text-sm text-gray-800 font-medium focus:outline-none focus:ring-2 focus:ring-[#b91c1c]/15 focus:border-[#b91c1c] focus:bg-white transition-all"
                                        />
                                    </div>
                                </div>
                            </div>

                            <div>
                                <label className="text-[11px] font-extrabold text-slate-500 uppercase tracking-wider block mb-1.5">
                                    Dirección del Dojang
                                </label>
                                <div className="relative">
                                    <FiMapPin className="absolute left-3.5 top-3.5 text-slate-400" />
                                    <textarea
                                        rows={2}
                                        value={address}
                                        onChange={(e) => setAddress(e.target.value)}
                                        placeholder="Dirección del Dojang"
                                        className="w-full pl-10 pr-4 py-3 bg-slate-50/70 border border-gray-200 rounded-xl text-sm text-gray-800 font-medium focus:outline-none focus:ring-2 focus:ring-[#b91c1c]/15 focus:border-[#b91c1c] focus:bg-white transition-all resize-none"
                                    />
                                </div>
                            </div>

                            <div className="h-[1.5px] bg-gradient-to-r from-[#d49524]/70 via-[#ead8b4] to-gray-100 pt-0" />

                            <div className="flex justify-end">
                                <button
                                    type="submit"
                                    disabled={isSaving}
                                    className="h-11 px-7 rounded-full bg-gradient-to-b from-[#e11d2e] via-[#b91c1c] to-[#7f1d1d] border-[1.5px] border-[#fbd36a] text-white text-sm font-extrabold flex items-center gap-2 shadow-[0_8px_20px_-4px_rgba(185,28,28,0.4),inset_0_1px_0_rgba(255,255,255,0.28)] hover:brightness-110 active:scale-[0.98] transition-all disabled:opacity-60"
                                >
                                    <FiSave />
                                    <span>{isSaving ? 'Guardando...' : 'Guardar Cambios'}</span>
                                </button>
                            </div>
                        </form>
                    )}
                </div>
            </div>
        </div>
    );
};
