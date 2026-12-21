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
        <div className="space-y-6">
            <div className="theme-card-luxury relative overflow-hidden">
                {/* Banner & Logo */}
                <div className="h-36 bg-gradient-to-r from-[#1a0b0e] via-[#7f0d14] to-[#b91c1c] relative">
                    <div
                        className="absolute inset-0 opacity-20"
                        style={{ backgroundImage: 'radial-gradient(circle at 80% 30%, #f5c451 0%, transparent 55%)' }}
                    />
                    <div className="absolute -bottom-12 left-8 right-8 flex flex-wrap items-end justify-between gap-4">
                        <div className="flex items-end gap-5">
                            <div className="relative group">
                                <input
                                    ref={logoInputRef}
                                    type="file"
                                    accept="image/jpeg,image/png,image/webp"
                                    className="hidden"
                                    onChange={handleLogoChange}
                                />
                                <div className="w-24 h-24 bg-white rounded-2xl p-1.5 shadow-xl border border-amber-200/70">
                                    <div className="w-full h-full bg-gray-50 rounded-xl flex items-center justify-center overflow-hidden">
                                        {resolvedLogoUrl ? (
                                            <img
                                                src={resolvedLogoUrl}
                                                alt={name || 'Logo del club'}
                                                className="w-full h-full object-contain"
                                                onError={() => setLogoUrl('')}
                                            />
                                        ) : (
                                            <span className="text-3xl font-black text-[var(--theme-primary)]">
                                                {(name || 'K').charAt(0).toUpperCase()}
                                            </span>
                                        )}
                                    </div>
                                </div>
                                <button
                                    type="button"
                                    disabled={isUploadingLogo}
                                    onClick={() => logoInputRef.current?.click()}
                                    aria-label="Cambiar logo del club"
                                    className="absolute inset-0 bg-black/55 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white cursor-pointer"
                                >
                                    <FiCamera className="text-2xl" />
                                </button>
                            </div>

                            <div className="pb-1 hidden sm:block">
                                <button
                                    type="button"
                                    disabled={isUploadingLogo}
                                    onClick={() => logoInputRef.current?.click()}
                                    className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white border border-gray-200 hover:border-[var(--theme-primary)]/40 text-xs font-bold text-gray-800 shadow-sm transition-all disabled:opacity-60"
                                >
                                    <FiUpload className="text-[var(--theme-primary)]" />
                                    <span>{isUploadingLogo ? 'Subiendo logo...' : (resolvedLogoUrl ? 'Cambiar logo' : 'Subir logo del club')}</span>
                                </button>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Form */}
                <div className="pt-20 px-8 pb-8">
                    {isLoading ? (
                        <div className="space-y-6 animate-pulse">
                            {[1, 2, 3, 4].map((i) => (
                                <div key={i} className="space-y-2">
                                    <div className="h-3 w-32 rounded bg-gray-200" />
                                    <div className="h-11 w-full rounded-xl bg-gray-100" />
                                </div>
                            ))}
                        </div>
                    ) : (
                        <form onSubmit={handleSave} className="space-y-6">
                            <div>
                                <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block mb-1.5">Nombre Comercial (Club)</label>
                                <input
                                    type="text"
                                    required
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm font-bold text-gray-900 focus:outline-none focus:ring-2 focus:ring-[var(--theme-primary)]/20 focus:bg-white transition-colors"
                                />
                            </div>

                            <div className="pt-4 border-t border-gray-100">
                                <h3 className="text-sm font-extrabold text-gray-900 mb-4 flex items-center gap-2">
                                    <span className="w-1 h-4 rounded-full bg-[var(--theme-primary)]" />
                                    <span>Información de Contacto</span>
                                </h3>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div className="relative">
                                        <FiPhone className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                                        <input
                                            type="tel"
                                            value={phone}
                                            onChange={(e) => setPhone(e.target.value)}
                                            placeholder="Teléfono"
                                            className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-[var(--theme-primary)]/20 focus:bg-white transition-colors"
                                        />
                                    </div>
                                    <div className="relative">
                                        <FiMail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                                        <input
                                            type="email"
                                            value={email}
                                            onChange={(e) => setEmail(e.target.value)}
                                            placeholder="Email de contacto"
                                            className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-[var(--theme-primary)]/20 focus:bg-white transition-colors"
                                        />
                                    </div>
                                </div>
                            </div>

                            <div className="pt-4">
                                <div className="relative">
                                    <FiMapPin className="absolute left-3 top-4 text-gray-400" />
                                    <textarea
                                        rows={2}
                                        value={address}
                                        onChange={(e) => setAddress(e.target.value)}
                                        placeholder="Dirección del Dojang"
                                        className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-[var(--theme-primary)]/20 focus:bg-white transition-colors resize-none"
                                    ></textarea>
                                </div>
                            </div>

                            <div className="flex justify-end pt-6 border-t border-gray-100">
                                <button
                                    type="submit"
                                    disabled={isSaving}
                                    className="theme-btn-primary hover:brightness-110 text-white px-8 py-3 rounded-xl font-bold text-sm transition-all flex items-center gap-2 disabled:opacity-60"
                                >
                                    <FiSave /> {isSaving ? 'Guardando...' : 'Guardar Cambios'}
                                </button>
                            </div>
                        </form>
                    )}
                </div>
            </div>
        </div>
    );
};
