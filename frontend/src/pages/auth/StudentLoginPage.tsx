import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FiMail, FiLock, FiEye, FiEyeOff, FiLogIn, FiKey, FiUsers } from 'react-icons/fi';
import { FaGraduationCap } from 'react-icons/fa';
import { useAuthStore } from '../../store/auth.store';
import { UserRole } from '../../types/auth.types';
import { FormError } from '../../components/ui';
import { AuthLayout } from './components/AuthLayout';

export const StudentLoginPage: React.FC = () => {
    const navigate = useNavigate();
    const { login, isLoading } = useAuthStore();

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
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
            portalSubtitle="PORTAL DEL ALUMNO"
            headerIcon={<FaGraduationCap />}
        >
            <form onSubmit={handleSubmit} className="auth-form" id="student-login-form">
                <div>
                    <label htmlFor="student-login-email" className="auth-layout__hud-label">
                        <FiMail className="text-gray-300" />
                        <span>Correo del Alumno</span>
                    </label>
                    <div className="auth-layout__hud-input-wrap">
                        <span className="auth-layout__hud-input-icon"><FiMail /></span>
                        <input
                            id="student-login-email"
                            type="email"
                            placeholder="alumno@email.com"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            autoComplete="email"
                            className="auth-layout__hud-input"
                        />
                    </div>
                </div>

                <div>
                    <label htmlFor="student-login-password" className="auth-layout__hud-label">
                        <FiLock className="text-gray-300" />
                        <span>Contraseña</span>
                    </label>
                    <div className="auth-layout__hud-input-wrap">
                        <span className="auth-layout__hud-input-icon"><FiLock /></span>
                        <input
                            id="student-login-password"
                            type={showPassword ? 'text' : 'password'}
                            placeholder="Ingresa tu contraseña"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            autoComplete="current-password"
                            className="auth-layout__hud-input"
                        />
                        <button
                            type="button"
                            onClick={() => setShowPassword((prev) => !prev)}
                            className="auth-layout__hud-eye"
                            tabIndex={-1}
                            aria-label="Mostrar u ocultar contraseña"
                        >
                            {showPassword ? <FiEyeOff /> : <FiEye />}
                        </button>
                    </div>
                </div>

                <FormError message={formError} />

                <button
                    type="submit"
                    disabled={isLoading}
                    id="student-login-submit"
                    className="auth-layout__hud-submit"
                >
                    <FiLogIn className="text-lg" />
                    <span>{isLoading ? 'Ingresando...' : 'Ingresar a mi Portal'}</span>
                </button>

                <div className="auth-layout__hud-links">
                    <Link to="/forgot-password?from=student" className="auth-layout__hud-link">
                        <FiKey className="auth-layout__hud-link-icon" />
                        <span>¿Olvidaste tu contraseña?</span>
                    </Link>
                    <span className="auth-layout__hud-divider">|</span>
                    <Link to="/club/login" className="auth-layout__hud-link">
                        <FiUsers className="auth-layout__hud-link-icon" />
                        <span>Acceso Administrativo</span>
                    </Link>
                </div>
            </form>
        </AuthLayout>
    );
};
