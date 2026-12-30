import React from 'react';
import { useClubStore } from '../../../store/club.store';
import './Loader.css';

interface LoaderProps {
    size?: 'sm' | 'md' | 'lg';
    fullScreen?: boolean;
    text?: string;
}

const DefaultCrestIcon: React.FC<{ className?: string }> = ({ className = 'w-16 h-16' }) => (
    <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
        <defs>
            <linearGradient id="loaderCrestGold" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#fff8d6" />
                <stop offset="40%" stopColor="#f5c451" />
                <stop offset="75%" stopColor="#d49a2a" />
                <stop offset="100%" stopColor="#8b550b" />
            </linearGradient>
            <linearGradient id="loaderCrestRed" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="var(--theme-primary-bright, #ff2e2e)" />
                <stop offset="52%" stopColor="var(--theme-primary, #dc2626)" />
                <stop offset="100%" stopColor="#4f060a" />
            </linearGradient>
            <filter id="crestGlow" x="-20%" y="-20%" width="140%" height="140%">
                <feDropShadow dx="0" dy="3" stdDeviation="3" floodColor="#000000" floodOpacity="0.9" />
            </filter>
        </defs>
        {/* Golden Laurel Wreath */}
        <path
            d="M18 56c-5-6-7.5-14-6-23m50 23c5-6 7.5-14 6-23"
            fill="none"
            stroke="url(#loaderCrestGold)"
            strokeWidth="3.2"
            strokeLinecap="round"
        />
        <path
            d="M22 64c5.5 4 11.5 6 18 6s12.5-2 18-6"
            fill="none"
            stroke="url(#loaderCrestGold)"
            strokeWidth="3.2"
            strokeLinecap="round"
        />
        {/* Shield */}
        <path
            d="M20 14h40v21c0 14-9.5 24-20 28C29.5 59 20 49 20 35V14Z"
            fill="url(#loaderCrestRed)"
            stroke="url(#loaderCrestGold)"
            strokeWidth="3.2"
            filter="url(#crestGlow)"
        />
        <path
            d="M24 18h32v11c-9.5 3.5-22 5.5-32 4V18Z"
            fill="rgba(255,255,255,0.14)"
        />
        {/* Taekwondo Kick Silhouette */}
        <circle cx="35.5" cy="26" r="3.2" fill="#ffffff" />
        <path
            d="M34.5 30.2l5.6 3.2 10.8-9.5c.8-.7 2.2-.3 2.4.7.2.8 0 1.5-.6 2l-11 10.2-1.7 7.4 5.3 6.5c.6.8.2 2-.6 2.3-.7.3-1.6 0-2.1-.6l-6.1-7.2-3.5 6.6c-.4.9-1.7 1.2-2.5.7-.7-.4-1-1.5-.6-2.3l4.5-9.4 1.5-7-4.2-2c-.8-.4-1.3-1.5-.8-2.3.4-.8 1.5-1.1 2.3-.7Z"
            fill="#ffffff"
        />
    </svg>
);

export const Loader: React.FC<LoaderProps> = ({
    size = 'md',
    fullScreen = false,
    text,
}) => {
    const clubDetails = useClubStore((s) => s.clubDetails);
    const clubName = (clubDetails?.name || 'TAEKWONDO').trim();
    const rawLogoUrl = clubDetails?.logoUrl as string | undefined;
    const apiBase = (import.meta.env.VITE_API_URL || (import.meta.env.DEV ? 'http://localhost:4000/api' : '/api')).replace(/\/api\/?$/, '');
    const logoUrl = rawLogoUrl
        ? rawLogoUrl.startsWith('http') || rawLogoUrl.startsWith('data:')
            ? rawLogoUrl
            : `${apiBase}${rawLogoUrl.startsWith('/') ? '' : '/'}${rawLogoUrl}`
        : undefined;
    const isHero = fullScreen || size === 'lg';

    return (
        <div
            className={`loader-container ${
                fullScreen ? 'loader-container--fullscreen' : isHero ? 'loader-container--hero' : ''
            }`}
            role="status"
            aria-live="polite"
        >
            {isHero && (
                <>
                    <div className="loader-ambient" aria-hidden="true" />
                    <div className="loader-ribbon loader-ribbon--tl" aria-hidden="true">
                        <span className="loader-ribbon__blade" />
                        <span className="loader-ribbon__gold" />
                    </div>
                    <div className="loader-ribbon loader-ribbon--br" aria-hidden="true">
                        <span className="loader-ribbon__blade" />
                        <span className="loader-ribbon__gold" />
                    </div>
                </>
            )}

            <div className="loader-content">
                <div className={`loader loader--${size}`}>
                    {isHero && <div className="loader__halo" aria-hidden="true" />}
                    <div className="loader__arc loader__arc--crimson" aria-hidden="true" />
                    <div className="loader__arc loader__arc--gold" aria-hidden="true" />
                    <div className="loader__core">
                        {logoUrl ? (
                            <img
                                src={logoUrl}
                                alt={clubName}
                                className="loader__logo-img"
                            />
                        ) : (
                            <DefaultCrestIcon className="loader__crest" />
                        )}
                    </div>
                </div>

                {isHero && (
                    <div className="loader-brand">
                        <h2 className="loader-brand__title">{clubName.toUpperCase()}</h2>
                        <div className="loader-brand__subrow">
                            <span className="loader-brand__line" />
                            <span className="loader-brand__subtitle">TAEKWONDO CLUB</span>
                            <span className="loader-brand__line loader-brand__line--right" />
                        </div>
                    </div>
                )}

                {(text || isHero) && (
                    <p className={`loader__text ${isHero ? 'loader__text--hero' : ''}`}>
                        {text || 'Cargando...'}
                    </p>
                )}

                {isHero && (
                    <div className="loader-progress" aria-hidden="true">
                        <div className="loader-progress__bar" />
                    </div>
                )}
            </div>
        </div>
    );
};
