import React, { useRef, useState } from 'react';
import Swal from 'sweetalert2';
import {
    FiCamera,
    FiCalendar,
    FiMail,
    FiMapPin,
    FiMaximize,
    FiPhone,
    FiStar,
    FiUser,
} from 'react-icons/fi';
import { StudentLayout, useStudentPortal } from '../../components/layout/StudentLayout';
import { BeltIcon } from '../../components/ui/BeltIcon';
import { Skeleton } from '../../components/ui';
import { useAuthStore } from '../../store/auth.store';
import { studentPortalService } from '../../services/studentPortal.service';
import { formatSafeDate } from '../../utils/dateFormat';

const API_BASE = (import.meta.env.VITE_API_URL || (import.meta.env.DEV ? 'http://localhost:4000/api' : '/api')).replace(/\/api\/?$/, '');

const StudentProfilePage: React.FC = () => {
    const { user } = useAuthStore();
    const { student, club, openQrModal, refreshStudent } = useStudentPortal();
    const [isUploading, setIsUploading] = useState(false);
    const [imgError, setImgError] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const fullName =
        `${student?.user?.firstName || user?.firstName || ''} ${student?.user?.lastName || user?.lastName || ''}`.trim() ||
        'Alumno';
    const initials = `${(user?.firstName?.[0] || 'A').toUpperCase()}${(user?.lastName?.[0] || '').toUpperCase()}`;
    const rawPhoto = student?.profileImage || student?.user?.profileImage;
    const photoUrl = rawPhoto
        ? rawPhoto.startsWith('http') || rawPhoto.startsWith('data:')
            ? rawPhoto
            : `${API_BASE}${rawPhoto.startsWith('/') ? '' : '/'}${rawPhoto}`
        : null;

    const handlePhotoChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        setIsUploading(true);
        try {
            await studentPortalService.uploadMyPhoto(file);
            setImgError(false);
            await refreshStudent();
            Swal.fire({
                toast: true,
                position: 'top-end',
                icon: 'success',
                title: 'Foto de perfil actualizada',
                showConfirmButton: false,
                timer: 1800,
            });
        } catch (err: any) {
            Swal.fire('Error', err?.response?.data?.message || 'No se pudo subir la foto', 'error');
        } finally {
            setIsUploading(false);
            e.target.value = '';
        }
    };

    return (
        <StudentLayout>
            <div className="space-y-5 max-w-4xl mx-auto">
                {/* Profile Header Card */}
                <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
                    <div className="h-24 sm:h-28 bg-gradient-to-r from-[#181316] via-[#2b151a] to-[#141114]" />
                    <div className="px-5 sm:px-8 pb-6">
                        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 -mt-12 sm:-mt-14">
                            <div className="flex flex-col sm:flex-row sm:items-end gap-4">
                                <div className="relative w-24 h-24 sm:w-28 sm:h-28 rounded-3xl bg-white p-1 shadow-lg shrink-0">
                                    {photoUrl && !imgError ? (
                                        <img
                                            src={photoUrl}
                                            alt={fullName}
                                            onError={() => setImgError(true)}
                                            className="w-full h-full rounded-2xl object-cover"
                                        />
                                    ) : (
                                        <div className="w-full h-full rounded-2xl bg-gradient-to-br from-red-600 to-red-800 flex items-center justify-center text-white text-2xl sm:text-3xl font-extrabold">
                                            {initials}
                                        </div>
                                    )}
                                    <input
                                        ref={fileInputRef}
                                        type="file"
                                        accept="image/jpeg,image/png,image/webp,image/gif"
                                        onChange={handlePhotoChange}
                                        className="hidden"
                                    />
                                    <button
                                        type="button"
                                        disabled={isUploading}
                                        onClick={() => fileInputRef.current?.click()}
                                        className="absolute -bottom-1.5 -right-1.5 w-9 h-9 rounded-full bg-red-600 hover:bg-red-700 text-white flex items-center justify-center shadow-md border-2 border-white transition-colors disabled:opacity-50"
                                        title="Cambiar foto de perfil"
                                    >
                                        <FiCamera className="text-sm" />
                                    </button>
                                </div>

                                <div className="pb-1">
                                    <h1 className="text-xl sm:text-2xl font-extrabold text-gray-900">{fullName}</h1>
                                    <div className="flex flex-wrap items-center gap-2 mt-1">
                                        <span className="px-2.5 py-0.5 rounded-full bg-gray-100 text-gray-700 text-xs font-bold">
                                            {student?.customId || 'Alumno'}
                                        </span>
                                        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-800 text-xs font-bold border border-amber-200/70">
                                            <BeltIcon name={student?.beltLevel || 'Blanco'} size="sm" />
                                            {student?.beltLevel || 'Blanco'}
                                        </span>
                                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-red-50 text-red-700 text-xs font-bold">
                                            <FiStar className="text-[11px]" />
                                            {student?.points ?? 0} pts
                                        </span>
                                    </div>
                                </div>
                            </div>

                            <div className="flex flex-wrap items-center gap-2">
                                <button
                                    type="button"
                                    disabled={isUploading}
                                    onClick={() => fileInputRef.current?.click()}
                                    className="px-4 py-2.5 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-800 text-xs font-bold flex items-center gap-2 transition-colors disabled:opacity-50"
                                >
                                    <FiCamera />
                                    <span>{isUploading ? 'Subiendo...' : 'Cambiar foto'}</span>
                                </button>
                                <button
                                    type="button"
                                    onClick={openQrModal}
                                    disabled={!student}
                                    className="px-4 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold flex items-center gap-2 transition-colors disabled:opacity-50"
                                >
                                    <FiMaximize />
                                    <span>Mi Carnet QR</span>
                                </button>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Personal Information */}
                <div className="bg-white rounded-2xl p-5 sm:p-6 border border-gray-100 shadow-sm">
                    <h2 className="text-base font-extrabold text-gray-900 mb-4 flex items-center gap-2">
                        <FiUser className="text-red-600" />
                        <span>Información Personal</span>
                    </h2>

                    {!student ? (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            {[1, 2, 3, 4].map((i) => (
                                <Skeleton key={i} className="h-16 w-full rounded-xl" />
                            ))}
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div className="p-3.5 rounded-xl bg-gray-50 border border-gray-100 flex items-start gap-3">
                                <FiMail className="text-red-600 mt-0.5 shrink-0" />
                                <div className="min-w-0">
                                    <p className="text-[11px] font-bold uppercase text-gray-400">Correo electrónico</p>
                                    <p className="text-sm font-semibold text-gray-900 truncate">
                                        {student.user?.email || user?.email || '—'}
                                    </p>
                                </div>
                            </div>

                            <div className="p-3.5 rounded-xl bg-gray-50 border border-gray-100 flex items-start gap-3">
                                <FiPhone className="text-red-600 mt-0.5 shrink-0" />
                                <div>
                                    <p className="text-[11px] font-bold uppercase text-gray-400">Teléfono</p>
                                    <p className="text-sm font-semibold text-gray-900">{student.phone || 'No registrado'}</p>
                                </div>
                            </div>

                            <div className="p-3.5 rounded-xl bg-gray-50 border border-gray-100 flex items-start gap-3">
                                <FiMapPin className="text-red-600 mt-0.5 shrink-0" />
                                <div>
                                    <p className="text-[11px] font-bold uppercase text-gray-400">Dirección</p>
                                    <p className="text-sm font-semibold text-gray-900">{student.address || 'No registrada'}</p>
                                </div>
                            </div>

                            <div className="p-3.5 rounded-xl bg-gray-50 border border-gray-100 flex items-start gap-3">
                                <FiCalendar className="text-red-600 mt-0.5 shrink-0" />
                                <div>
                                    <p className="text-[11px] font-bold uppercase text-gray-400">Fecha de nacimiento / Ingreso</p>
                                    <p className="text-sm font-semibold text-gray-900">
                                        {formatSafeDate(student.birthDate)} • Ingreso: {formatSafeDate(student.joinDate)}
                                    </p>
                                </div>
                            </div>
                        </div>
                    )}

                    {club?.name && (
                        <p className="text-xs text-gray-400 mt-4 pt-3 border-t border-gray-100">
                            Club: <strong className="text-gray-600">{club.name}</strong>
                        </p>
                    )}
                </div>
            </div>
        </StudentLayout>
    );
};

export default StudentProfilePage;
