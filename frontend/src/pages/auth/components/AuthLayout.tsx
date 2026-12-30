import React, { useEffect } from 'react';
import { useClubStore } from '../../../store/club.store';
import { KoryoCrestLogo } from '../../../components/layout/TopNavLayout';
import './AuthLayout.css';

interface AuthLayoutProps {
    children: React.ReactNode;
    title: string;
    subtitle?: string;
    portalSubtitle?: string;
    headerIcon?: React.ReactNode;
    accentColor?: string;
}

export const AuthLayout: React.FC<AuthLayoutProps> = ({
    children,
    title,
    subtitle,
    portalSubtitle = 'TAEKWONDO CLUB',
    headerIcon,
}) => {
    const { clubDetails, fetchPublicBranding } = useClubStore();

    useEffect(() => {
        fetchPublicBranding();
    }, [fetchPublicBranding]);

    const clubName = (clubDetails?.name || 'Taekwondo Club').trim();
    const rawLogoUrl = clubDetails?.logoUrl as string | undefined | null;
    const apiBase = (
        import.meta.env.VITE_API_URL || (import.meta.env.DEV ? 'http://localhost:4000/api' : '/api')
    ).replace(/\/api\/?$/, '');
    const logoUrl = rawLogoUrl
        ? rawLogoUrl.startsWith('http') || rawLogoUrl.startsWith('data:')
            ? rawLogoUrl
            : `${apiBase}${rawLogoUrl.startsWith('/') ? '' : '/'}${rawLogoUrl}`
        : null;

    return (
        <div className="auth-layout">
            {/* Background Image (/fondo_total.webp) + Vignette */}
            <div className="auth-layout__bg" aria-hidden="true">
                <div className="auth-layout__bg-image" />
                <div className="auth-layout__bg-vignette" />
            </div>

            <main className="auth-layout__stage">
                {/* Left Column: Dynamic Club Crest & Name */}
                <section className="auth-layout__brand-panel">
                    <div className="auth-layout__crest-ring">
                        <div className="auth-layout__crest-inner">
                            {logoUrl ? (
                                <img
                                    src={logoUrl}
                                    alt={clubName}
                                    className="auth-layout__crest-img"
                                />
                            ) : (
                                <div className="scale-[2.2]">
                                    <KoryoCrestLogo />
                                </div>
                            )}
                        </div>
                    </div>

                    <h2 className="auth-layout__club-name">{clubName.toUpperCase()}</h2>

                    <div className="auth-layout__club-subrow">
                        <span className="auth-layout__subline auth-layout__subline--left" />
                        <span className="auth-layout__club-subtext">{portalSubtitle}</span>
                        <span className="auth-layout__subline auth-layout__subline--right" />
                    </div>
                </section>

                    {/* Center Glowing Divider (Desktop) */}
                <div className="auth-layout__center-beam" aria-hidden="true" />

                {/* Right Column: Gold-Bordered HUD Access Card */}
                <section className="auth-layout__card">
                    <span className="auth-layout__card-crown" aria-hidden="true" />

                    {/* Compact Dynamic Club Header (Mobile only < 1024px) */}
                    <div className="auth-layout__mobile-brand">
                        <div className="auth-layout__mobile-crest-ring">
                            <div className="auth-layout__crest-inner">
                                {logoUrl ? (
                                    <img
                                        src={logoUrl}
                                        alt={clubName}
                                        className="auth-layout__crest-img"
                                    />
                                ) : (
                                    <div className="scale-[0.85]">
                                        <KoryoCrestLogo />
                                    </div>
                                )}
                            </div>
                        </div>
                        <div className="auth-layout__mobile-brand-text">
                            <span className="auth-layout__mobile-club-name">{clubName.toUpperCase()}</span>
                            <span className="auth-layout__mobile-club-sub">{portalSubtitle}</span>
                        </div>
                    </div>

                    <div className="auth-layout__card-header">
                        <h1 className="auth-layout__title">
                            {headerIcon && <span className="auth-layout__title-icon">{headerIcon}</span>}
                            <span>{title}</span>
                        </h1>
                        {subtitle && <p className="auth-layout__subtitle">{subtitle}</p>}
                    </div>

                    <div className="auth-layout__form-container">{children}</div>
                </section>
            </main>

            <footer className="auth-layout__footer">
                <p>
                    © {new Date().getFullYear()} {clubName} — Sistema de Gestión del Club
                </p>
                <p className="auth-layout__dev-credit">
                    Desarrollado por{' '}
                    <a
                        href="https://jhesrkadeveloper.vercel.app"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="auth-layout__dev-link"
                    >
                        Jhesrka Developer ↗
                    </a>
                </p>
            </footer>
        </div>
    );
};
