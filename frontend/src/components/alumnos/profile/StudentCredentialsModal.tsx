import React, { useEffect, useState } from 'react';
import Swal from 'sweetalert2';
import {
    FiCheck,
    FiCopy,
    FiEye,
    FiEyeOff,
    FiKey,
    FiRefreshCw,
    FiShield,
    FiX,
} from 'react-icons/fi';
import { studentsService } from '../../../services/students.service';
import type { Student } from '../../../types/students.types';

interface StudentCredentialsModalProps {
    isOpen: boolean;
    onClose: () => void;
    student: Student | null;
    onSuccess: () => void;
}

function generateSecurePassword(length = 10): string {
    const upper = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
    const lower = 'abcdefghijkmnpqrstuvwxyz';
    const digits = '23456789';
    const symbols = '!@#$%';
    const all = upper + lower + digits + symbols;

    const chars = [
        upper[Math.floor(Math.random() * upper.length)],
        lower[Math.floor(Math.random() * lower.length)],
        digits[Math.floor(Math.random() * digits.length)],
        symbols[Math.floor(Math.random() * symbols.length)],
    ];

    for (let i = chars.length; i < length; i++) {
        chars.push(all[Math.floor(Math.random() * all.length)]);
    }

    return chars.sort(() => Math.random() - 0.5).join('');
}

export const StudentCredentialsModal: React.FC<StudentCredentialsModalProps> = ({
    isOpen,
    onClose,
    student,
    onSuccess,
}) => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [portalAccess, setPortalAccess] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    const [copied, setCopied] = useState(false);
    const [errorMsg, setErrorMsg] = useState('');

    useEffect(() => {
        if (isOpen && student) {
            const currentEmail = student.email || student.user?.email || '';
            const lockUntil = (student.user as any)?.lockUntil;
            const isLocked = lockUntil && new Date(lockUntil) > new Date();
            setEmail(currentEmail);
            setPassword('');
            setShowPassword(false);
            setPortalAccess(!isLocked);
            setCopied(false);
            setErrorMsg('');
        }
    }, [isOpen, student]);

    if (!isOpen || !student) return null;

    const fullName = `${student.firstName ?? student.user?.firstName ?? ''} ${student.lastName ?? student.user?.lastName ?? ''}`.trim() || 'Alumno';
    const loginUrl = `${window.location.origin}/student/login`;

    const handleGenerate = () => {
        setPassword(generateSecurePassword(10));
        setShowPassword(true);
        setErrorMsg('');
    };

    const handleCopyCredentials = async () => {
        const lines = [
            `Portal del Alumno: ${loginUrl}`,
            `Alumno: ${fullName} (${student.customId || ''})`,
            `Usuario / Correo: ${email.trim()}`,
            password.trim() ? `Contraseña: ${password.trim()}` : 'Contraseña: (mantener la actual)',
        ];
        try {
            await navigator.clipboard.writeText(lines.join('\n'));
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        } catch {
            // fallback ignored
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setErrorMsg('');

        if (!email.trim() || !email.includes('@')) {
            setErrorMsg('Ingresa un correo electrónico válido.');
            return;
        }
        if (password.trim() && password.trim().length < 6) {
            setErrorMsg('La contraseña debe tener al menos 6 caracteres.');
            return;
        }

        setIsSaving(true);
        try {
            await studentsService.updateCredentials(student.id, {
                email: email.trim(),
                ...(password.trim() ? { password: password.trim() } : {}),
                portalAccess,
            });
            onSuccess();
            onClose();
            Swal.fire({
                icon: 'success',
                title: 'Acceso actualizado',
                text: portalAccess
                    ? `Las credenciales de ${fullName} se guardaron correctamente.`
                    : `El acceso al portal de ${fullName} ha sido suspendido.`,
                timer: 2000,
                showConfirmButton: false,
            });
        } catch (err: any) {
            setErrorMsg(err?.response?.data?.message || 'No se pudieron actualizar las credenciales.');
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
            <div className="bg-white rounded-2xl shadow-2xl border border-gray-100 w-full max-w-md max-h-[90vh] overflow-y-auto">
                {/* Header */}
                <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-red-50 text-red-600 flex items-center justify-center">
                            <FiKey className="text-lg" />
                        </div>
                        <div>
                            <h2 className="text-base font-extrabold text-gray-900">Acceso y Contraseña</h2>
                            <p className="text-xs text-gray-500">
                                {fullName} • {student.customId || 'Sin ID'}
                            </p>
                        </div>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        className="p-2 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100"
                    >
                        <FiX />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="p-6 space-y-4">
                    {/* Portal Access Toggle */}
                    <div className="p-3.5 rounded-xl bg-gray-50 border border-gray-200/70 flex items-center justify-between gap-3">
                        <div className="flex items-center gap-2.5">
                            <FiShield className={portalAccess ? 'text-emerald-600' : 'text-red-500'} />
                            <div>
                                <p className="text-sm font-bold text-gray-900">Acceso al Portal</p>
                                <p className="text-xs text-gray-500">
                                    {portalAccess ? 'El alumno puede iniciar sesión' : 'Acceso bloqueado temporalmente'}
                                </p>
                            </div>
                        </div>
                        <button
                            type="button"
                            onClick={() => setPortalAccess((v) => !v)}
                            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                                portalAccess ? 'bg-emerald-500' : 'bg-gray-300'
                            }`}
                            aria-label="Alternar acceso al portal"
                        >
                            <span
                                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                                    portalAccess ? 'translate-x-6' : 'translate-x-1'
                                }`}
                            />
                        </button>
                    </div>

                    {/* Email / Username */}
                    <div>
                        <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                            Usuario / Correo de Acceso
                        </label>
                        <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="alumno@email.com"
                            className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500"
                            required
                        />
                    </div>

                    {/* Password */}
                    <div>
                        <div className="flex items-center justify-between mb-1.5">
                            <label className="text-xs font-bold text-gray-700 uppercase tracking-wider">
                                Nueva Contraseña
                            </label>
                            <button
                                type="button"
                                onClick={handleGenerate}
                                className="inline-flex items-center gap-1 text-xs font-bold text-red-600 hover:text-red-700"
                            >
                                <FiRefreshCw className="text-[11px]" />
                                Generar segura
                            </button>
                        </div>
                        <div className="relative">
                            <input
                                type={showPassword ? 'text' : 'password'}
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="Dejar vacío para mantener la actual"
                                className="w-full pl-3.5 pr-10 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500"
                            />
                            <button
                                type="button"
                                onClick={() => setShowPassword((v) => !v)}
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700"
                            >
                                {showPassword ? <FiEyeOff /> : <FiEye />}
                            </button>
                        </div>
                        <p className="text-[11px] text-gray-400 mt-1">
                            Mínimo 6 caracteres. Al cambiarla se cerrarán las sesiones anteriores del alumno.
                        </p>
                    </div>

                    {errorMsg && (
                        <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs font-semibold text-red-700">
                            {errorMsg}
                        </div>
                    )}

                    {/* Copy Credentials Helper */}
                    <button
                        type="button"
                        onClick={handleCopyCredentials}
                        className="w-full py-2.5 px-4 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 text-xs font-bold flex items-center justify-center gap-2 transition-colors"
                    >
                        {copied ? <FiCheck /> : <FiCopy />}
                        <span>{copied ? '¡Credenciales copiadas al portapapeles!' : 'Copiar link y credenciales para enviar'}</span>
                    </button>

                    {/* Actions */}
                    <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-gray-100">
                        <button
                            type="button"
                            onClick={onClose}
                            className="px-4 py-2.5 rounded-xl border border-gray-200 text-sm font-semibold text-gray-600 hover:bg-gray-50"
                        >
                            Cancelar
                        </button>
                        <button
                            type="submit"
                            disabled={isSaving}
                            className="px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-sm font-bold shadow-sm disabled:opacity-50"
                        >
                            {isSaving ? 'Guardando...' : 'Guardar Acceso'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};
