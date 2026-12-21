import React from 'react';
import './AuthLayout.css';

interface AuthLayoutProps {
    children: React.ReactNode;
    title: string;
    subtitle?: string;
    accentColor?: string;
}

export const AuthLayout: React.FC<AuthLayoutProps> = ({
    children,
    title,
    subtitle,
    accentColor,
}) => {
    return (
        <div className="auth-layout">
            {/* Animated Background */}
            <div className="auth-layout__bg">
                <div className="auth-layout__orb auth-layout__orb--1" style={accentColor ? { background: accentColor } : {}} />
                <div className="auth-layout__orb auth-layout__orb--2" />
                <div className="auth-layout__orb auth-layout__orb--3" />
                <div className="auth-layout__grid" />
            </div>

            <div className="auth-layout__content animate-slideUp">
                {/* Logo / Brand */}
                <div className="auth-layout__brand">
                    <div className="auth-layout__logo">
                        <span className="auth-layout__logo-icon">🥋</span>
                        <span className="auth-layout__logo-text text-gradient">TKD</span>
                        <span className="auth-layout__logo-sub">SaaS</span>
                    </div>
                </div>

                {/* Title */}
                <div className="auth-layout__header">
                    <h1 className="auth-layout__title">{title}</h1>
                    {subtitle && <p className="auth-layout__subtitle">{subtitle}</p>}
                </div>

                {/* Form Content */}
                <div className="auth-layout__form-container">
                    {children}
                </div>

                {/* Footer */}
                <div className="auth-layout__footer">
                    <p>© {new Date().getFullYear()} TKD SaaS — Ecosistema Digital para Clubes</p>
                </div>
            </div>
        </div>
    );
};
