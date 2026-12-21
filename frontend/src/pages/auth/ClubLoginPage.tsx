import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { HiOutlineMail } from 'react-icons/hi';
import { useAuthStore } from '../../store/auth.store';
import { UserRole } from '../../types/auth.types';
import { Button, Input, PasswordInput, FormError } from '../../components/ui';
import { AuthLayout } from './components/AuthLayout';

export const ClubLoginPage: React.FC = () => {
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
            if (role === UserRole.STUDENT_PARENT) {
                navigate('/student/dashboard', { replace: true });
            } else {
                navigate('/club/dashboard', { replace: true });
            }
        }
    };

    return (
        <AuthLayout
            title="Acceso Club Owner"
            subtitle="Panel de gestión para dueños de clubes de Taekwondo"
            accentColor="#6c5ce7"
        >
            <form onSubmit={handleSubmit} className="auth-form" id="club-login-form">
                <div className="auth-form__role-badge">🏢 Club Owner</div>

                <Input
                    label="Email del Club"
                    type="email"
                    placeholder="club@email.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    leftIcon={<HiOutlineMail />}
                    autoComplete="email"
                    id="club-login-email"
                />

                <PasswordInput
                    label="Contraseña"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete="current-password"
                    id="club-login-password"
                />

                <FormError message={formError} />

                <Button
                    type="submit"
                    fullWidth
                    isLoading={isLoading}
                    size="lg"
                    id="club-login-submit"
                >
                    Acceder al Club
                </Button>

                <div className="auth-form__links">
                    <Link to="/forgot-password" className="auth-form__link">
                        ¿Olvidaste tu contraseña?
                    </Link>
                    <Link to="/student/login" className="auth-form__link">
                        ¿Eres alumno? Portal del Alumno →
                    </Link>
                </div>
            </form>
        </AuthLayout>
    );
};
