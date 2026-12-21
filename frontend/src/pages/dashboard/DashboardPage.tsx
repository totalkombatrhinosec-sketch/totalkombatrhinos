import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../store/auth.store';
import { Button, Card, PageContainer } from '../../components/ui';
import './DashboardPage.css';

export const DashboardPage: React.FC = () => {
    const { user, logout } = useAuthStore();
    const navigate = useNavigate();

    const [isLoggingOut, setIsLoggingOut] = React.useState(false);

    const handleLogout = async () => {
        setIsLoggingOut(true);
        try {
            await logout();
        } finally {
            navigate('/login');
            // We don't set false here because we are navigating away
        }
    };

    const getRoleLabel = (role: string) => {
        switch (role) {
            case 'CLUB_OWNER': return '🏢 Dueño de Club';
            case 'STUDENT_PARENT': return '🥋 Alumno / Padre';
            default: return role;
        }
    };

    return (
        <PageContainer>
            <div className="dashboard">
                {/* Header */}
                <header className="dashboard__header">
                    <div className="dashboard__brand">
                        <span className="dashboard__logo">🥋</span>
                        <span className="dashboard__logo-text text-gradient">TKD SaaS</span>
                    </div>
                    <Button
                        variant="ghost"
                        onClick={handleLogout}
                        id="logout-button"
                        disabled={isLoggingOut}
                    >
                        {isLoggingOut ? 'Cerrando sesión...' : 'Cerrar Sesión'}
                    </Button>
                </header>

                {/* Welcome */}
                <div className="dashboard__welcome animate-slideUp">
                    <Card variant="glass">
                        <div className="dashboard__welcome-content">
                            <h1>
                                ¡Bienvenido, <span className="text-gradient">{user?.firstName}</span>!
                            </h1>
                            <p className="dashboard__role">{getRoleLabel(user?.role || '')}</p>
                            <p className="dashboard__email">{user?.email}</p>
                        </div>
                    </Card>
                </div>

                {/* Info Cards */}
                <div className="dashboard__grid animate-slideUp" style={{ animationDelay: '0.2s' }}>
                    <Card>
                        <div className="dashboard__card-icon">🏆</div>
                        <h3>Ranking Global</h3>
                        <p>Próximamente – Fase 2</p>
                    </Card>
                    <Card>
                        <div className="dashboard__card-icon">🛒</div>
                        <h3>Ecommerce</h3>
                        <p>Próximamente – Fase 2</p>
                    </Card>
                    <Card>
                        <div className="dashboard__card-icon">📚</div>
                        <h3>Cursos por Cinturón</h3>
                        <p>Próximamente – Fase 2</p>
                    </Card>
                    <Card>
                        <div className="dashboard__card-icon">⭐</div>
                        <h3>Sistema de Puntos</h3>
                        <p>Próximamente – Fase 2</p>
                    </Card>
                </div>

                {/* Status */}
                <div className="dashboard__status animate-fadeIn" style={{ animationDelay: '0.4s' }}>
                    <p>✅ Módulo de Autenticación completado y funcionando</p>
                    <p>🔒 Sesión segura con JWT + Refresh Tokens</p>
                </div>
            </div>
        </PageContainer>
    );
};
