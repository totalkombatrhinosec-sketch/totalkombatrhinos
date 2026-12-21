
import React from 'react';
import { HiMenu } from 'react-icons/hi';
import { useUiStore } from '../../store/ui.store';
import { useAuthStore } from '../../store/auth.store';
import './Header.css';

export const Header: React.FC = () => {
    const { toggleSidebar } = useUiStore();
    const { user } = useAuthStore();

    return (
        <header className="header">
            <button className="header__menu-btn" onClick={toggleSidebar} aria-label="Abrir menú">
                <HiMenu />
            </button>
            <div className="header__content">
                <div className="header__welcome">
                    Hola, <span className="header__username">{user?.firstName}</span> 👋
                </div>
                {user?.clubName && (
                    <div className="header__club-info">
                        <span className="club-badge">🥋 {user.clubName}</span>
                    </div>
                )}
            </div>
        </header>
    );
};
