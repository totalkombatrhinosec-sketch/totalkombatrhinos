import React, { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { HiOutlineMail } from 'react-icons/hi';
import Swal from 'sweetalert2';
import { authService } from '../../services/auth.service';
import { Button, Input, FormError } from '../../components/ui';
import { AuthLayout } from './components/AuthLayout';


export const ForgotPasswordPage: React.FC = () => {
    const [searchParams] = useSearchParams();
    const loginPath = searchParams.get('from') === 'student' ? '/student/login' : '/club/login';
    const [email, setEmail] = useState('');
    const [formError, setFormError] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [emailSent, setEmailSent] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setFormError('');

        if (!email.trim()) {
            setFormError('El email es obligatorio');
            return;
        }

        setIsLoading(true);
        try {
            await authService.forgotPassword({ email });
            setEmailSent(true);
            await Swal.fire({
                icon: 'success',
                title: 'Correo enviado',
                text: 'Si el email existe, recibirás instrucciones para recuperar tu contraseña.',
                background: '#1a1a2e',
                color: '#e0e0e0',
                confirmButtonColor: '#e94560',
            });
        } catch {
            await Swal.fire({
                icon: 'info',
                title: 'Solicitud procesada',
                text: 'Si el email existe, recibirás instrucciones.',
                background: '#1a1a2e',
                color: '#e0e0e0',
                confirmButtonColor: '#e94560',
            });
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <AuthLayout
            title="Recuperar Contraseña"
            subtitle="Ingresa tu email y te enviaremos instrucciones"
        >
            {emailSent ? (
                <div className="auth-form" style={{ textAlign: 'center' }}>
                    <div style={{ fontSize: '3rem', marginBottom: 'var(--space-md)' }}>📧</div>
                    <p style={{ color: 'var(--color-text-secondary)', marginBottom: 'var(--space-lg)' }}>
                        Hemos enviado las instrucciones a <strong style={{ color: 'var(--color-accent-primary)' }}>{email}</strong>.
                        Revisa tu bandeja de entrada.
                    </p>
                    <Button variant="outline" fullWidth onClick={() => setEmailSent(false)}>
                        Enviar de nuevo
                    </Button>
                    <div className="auth-form__links" style={{ marginTop: 'var(--space-lg)' }}>
                        <Link to={loginPath} className="auth-form__link">
                            ← Volver al inicio de sesión
                        </Link>
                    </div>
                </div>
            ) : (
                <form onSubmit={handleSubmit} className="auth-form" id="forgot-password-form">
                    <Input
                        label="Email"
                        type="email"
                        placeholder="tu@email.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        leftIcon={<HiOutlineMail />}
                        autoComplete="email"
                        id="forgot-password-email"
                    />

                    <FormError message={formError} />

                    <Button
                        type="submit"
                        fullWidth
                        isLoading={isLoading}
                        size="lg"
                        id="forgot-password-submit"
                    >
                        Enviar Instrucciones
                    </Button>

                    <div className="auth-form__links">
                        <Link to={loginPath} className="auth-form__link">
                            ← Volver al inicio de sesión
                        </Link>
                    </div>
                </form>
            )}
        </AuthLayout>
    );
};
