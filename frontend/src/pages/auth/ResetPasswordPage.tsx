import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import Swal from 'sweetalert2';
import { authService } from '../../services/auth.service';
import { Button, PasswordInput, FormError } from '../../components/ui';
import { AuthLayout } from './components/AuthLayout';


export const ResetPasswordPage: React.FC = () => {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const token = searchParams.get('token') || '';

    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [formError, setFormError] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const validatePassword = (pw: string): string | null => {
        if (pw.length < 8) return 'La contraseña debe tener al menos 8 caracteres';
        if (!/[A-Z]/.test(pw)) return 'Debe contener al menos una mayúscula';
        if (!/[0-9]/.test(pw)) return 'Debe contener al menos un número';
        if (!/[!@#$%^&*(),.?":{}|<>_\-+=[\]\\/~`]/.test(pw))
            return 'Debe contener al menos un símbolo especial';
        return null;
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setFormError('');

        if (!token) {
            setFormError('Token de recuperación no válido');
            return;
        }

        const pwError = validatePassword(newPassword);
        if (pwError) {
            setFormError(pwError);
            return;
        }

        if (newPassword !== confirmPassword) {
            setFormError('Las contraseñas no coinciden');
            return;
        }

        setIsLoading(true);
        try {
            await authService.resetPassword({ token, newPassword });
            await Swal.fire({
                icon: 'success',
                title: '¡Contraseña actualizada!',
                text: 'Ya puedes iniciar sesión con tu nueva contraseña.',
                background: '#1a1a2e',
                color: '#e0e0e0',
                confirmButtonColor: '#e94560',
            });
            navigate('/club/login');
        } catch (error: unknown) {
            const axiosError = error as { response?: { data?: { message?: string } } };
            setFormError(axiosError.response?.data?.message || 'Error al restablecer contraseña');
        } finally {
            setIsLoading(false);
        }
    };

    if (!token) {
        return (
            <AuthLayout
                title="Token Inválido"
                subtitle="El enlace de recuperación no es válido o ha expirado"
            >
                <div className="auth-form" style={{ textAlign: 'center' }}>
                    <div style={{ fontSize: '3rem', marginBottom: 'var(--space-md)' }}>⚠️</div>
                    <p style={{ color: 'var(--color-text-secondary)', marginBottom: 'var(--space-lg)' }}>
                        Por favor, solicita un nuevo enlace de recuperación.
                    </p>
                    <Link to="/forgot-password">
                        <Button variant="outline" fullWidth>
                            Solicitar nuevo enlace
                        </Button>
                    </Link>
                </div>
            </AuthLayout>
        );
    }

    return (
        <AuthLayout
            title="Nueva Contraseña"
            subtitle="Ingresa tu nueva contraseña segura"
        >
            <form onSubmit={handleSubmit} className="auth-form" id="reset-password-form">
                <PasswordInput
                    label="Nueva Contraseña"
                    placeholder="Mínimo 8 caracteres"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    autoComplete="new-password"
                    id="reset-new-password"
                />

                <PasswordInput
                    label="Confirmar Contraseña"
                    placeholder="Repite tu contraseña"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    autoComplete="new-password"
                    id="reset-confirm-password"
                />

                <div className="auth-form__requirements">
                    <p className={newPassword.length >= 8 ? 'met' : ''}>✓ 8+ caracteres</p>
                    <p className={/[A-Z]/.test(newPassword) ? 'met' : ''}>✓ 1 mayúscula</p>
                    <p className={/[0-9]/.test(newPassword) ? 'met' : ''}>✓ 1 número</p>
                    <p className={/[!@#$%^&*(),.?":{}|<>_\-+=[\]\\/~`]/.test(newPassword) ? 'met' : ''}>
                        ✓ 1 símbolo
                    </p>
                </div>

                <FormError message={formError} />

                <Button
                    type="submit"
                    fullWidth
                    isLoading={isLoading}
                    size="lg"
                    id="reset-password-submit"
                >
                    Restablecer Contraseña
                </Button>

                <div className="auth-form__links">
                    <Link to="/club/login" className="auth-form__link">
                        ← Volver al inicio de sesión
                    </Link>
                </div>
            </form>
        </AuthLayout>
    );
};
