import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { HiOutlineMail } from 'react-icons/hi';
import { useAuthStore } from '../../store/auth.store';
import { UserRole } from '../../types/auth.types';
import { Button, Input, PasswordInput, FormError } from '../../components/ui';
import { AuthLayout } from './components/AuthLayout';

export const StudentLoginPage: React.FC = () => {
    const navigate = useNavigate();
    const { login, isLoading } = useAuthStore();

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [formError, setFormError] = useState('');

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setFormError('');

        if (!email.trim() || !password.trim()) {
            setFormError('Todos los campos son obligatorios');
            return;
        }

        const success = await login(email, password);
        if (success) {
            const role = useAuthStore.getState().user?.role;
            if (role === UserRole.CLUB_OWNER) {
                navigate('/club/dashboard', { replace: true });
            } else {
                navigate('/student/dashboard', { replace: true });
            }
        }
    };

    return (
        <AuthLayout
            title="Portal del Alumno"
            subtitle="Revisa tus clases, asistencias, cinturones, eventos y pagos"
            accentColor="#e94560"
        >
            <form onSubmit={handleSubmit} className="auth-form" id="student-login-form">
                <div className="auth-form__role-badge">🥋 Alumno / Representante</div>

                <Input
                    label="Correo del Alumno"
                    type="email"
                    placeholder="alumno@email.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    leftIcon={<HiOutlineMail />}
                    autoComplete="email"
                    id="student-login-email"
                />

                <PasswordInput
                    label="Contraseña"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete="current-password"
                    id="student-login-password"
                />

                <FormError message={formError} />

                <Button
                    type="submit"
                    fullWidth
                    isLoading={isLoading}
                    size="lg"
                    id="student-login-submit"
                >
                    Ingresar a mi Portal
                </Button>

                <div className="auth-form__links">
                    <Link to="/forgot-password?from=student" className="auth-form__link">
                        ¿Olvidaste tu contraseña?
                    </Link>
                    <Link to="/club/login" className="auth-form__link">
                        ¿Eres administrador? Acceso Club →
                    </Link>
                </div>
            </form>
        </AuthLayout>
    );
};
