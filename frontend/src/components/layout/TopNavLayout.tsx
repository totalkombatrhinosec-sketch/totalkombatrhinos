import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import { useUiStore } from '../../store/ui.store';
import { useAuthStore } from '../../store/auth.store';
import { useClubStore } from '../../store/club.store';
import { canAccessModule, getRoleLabel, type ClubModule } from '../../config/permissions';
import { notificationsService, type NotificationItem } from '../../services/notifications.service';
import api from '../../services/api';
import { Loader } from '../ui/Loader/Loader';
import { FiSettings, FiLogOut, FiCheck, FiChevronDown, FiMenu, FiX, FiGrid, FiCamera } from 'react-icons/fi';
import Swal from 'sweetalert2';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';

const TopNavShellContext = createContext(false);

interface TopNavLayoutProps {
    children?: React.ReactNode;
}

type NavIconProps = {
    active?: boolean;
};

/* ─── SHARED METALLIC SVG GRADIENTS FOR ICONS ────────────────── */
export const NavIconGradients: React.FC = () => (
    <svg width="0" height="0" className="absolute pointer-events-none" aria-hidden="true">
        <defs>
            <linearGradient id="navGoldMetal" x1="15%" y1="0%" x2="85%" y2="100%">
                <stop offset="0%" stopColor="#fff6cc" />
                <stop offset="28%" stopColor="#fbd36a" />
                <stop offset="65%" stopColor="#d49524" />
                <stop offset="100%" stopColor="#7a4b0a" />
            </linearGradient>
            <linearGradient id="navGoldActive" x1="15%" y1="0%" x2="85%" y2="100%">
                <stop offset="0%" stopColor="#ffffff" />
                <stop offset="35%" stopColor="#ffe799" />
                <stop offset="75%" stopColor="#f5b942" />
                <stop offset="100%" stopColor="#b87314" />
            </linearGradient>
            <linearGradient id="navSilverMetal" x1="15%" y1="0%" x2="85%" y2="100%">
                <stop offset="0%" stopColor="#ffffff" />
                <stop offset="45%" stopColor="#e4e4e7" />
                <stop offset="100%" stopColor="#71717a" />
            </linearGradient>
            <filter id="iconBevel" x="-20%" y="-20%" width="140%" height="140%">
                <feDropShadow dx="0" dy="1.4" stdDeviation="1.1" floodColor="#000000" floodOpacity="0.95" />
            </filter>
        </defs>
    </svg>
);

const gFill = (active?: boolean, silver?: boolean) =>
    active ? 'url(#navGoldActive)' : silver ? 'url(#navSilverMetal)' : 'url(#navGoldMetal)';

export const DashboardIcon: React.FC<NavIconProps> = ({ active }) => (
    <svg viewBox="0 0 24 24" className="w-[19px] h-[19px]" filter="url(#iconBevel)">
        <path
            d="M12 2.6L2.5 10.6c-.4.3-.2 1 .4 1h2.1v8.4c0 .6.4 1 1 1h4.2v-5.2c0-.6.4-1 1-1h1.6c.6 0 1 .4 1 1V21H18c.6 0 1-.4 1-1v-8.4h2.1c.6 0 .8-.7.4-1L12 2.6Z"
            fill={gFill(active)}
        />
    </svg>
);

const StudentsIcon: React.FC<NavIconProps> = ({ active }) => (
    <svg viewBox="0 0 24 24" className="w-[19px] h-[19px]" filter="url(#iconBevel)">
        <circle cx="9.2" cy="7.5" r="3.5" fill={gFill(active)} />
        <path
            d="M2.5 19.2c0-3.3 3-5.7 6.7-5.7s6.7 2.4 6.7 5.7c0 .5-.4.8-.9.8H3.4c-.5 0-.9-.3-.9-.8Z"
            fill={gFill(active)}
        />
        <circle cx="16.8" cy="8.5" r="2.7" fill={gFill(active)} opacity="0.88" />
        <path
            d="M16.2 13.8c2.9.2 5.3 2 5.3 4.8 0 .4-.3.7-.8.7h-3.4c.2-.9.1-3-.9-4.7-.1-.3-.2-.5-.2-.8Z"
            fill={gFill(active)}
            opacity="0.88"
        />
    </svg>
);

const ClassesIcon: React.FC<NavIconProps> = ({ active }) => (
    <svg viewBox="0 0 24 24" className="w-[18px] h-[18px]" filter="url(#iconBevel)">
        <path
            d="M7 2.5a1 1 0 0 1 1 1V5h8V3.5a1 1 0 1 1 2 0V5h1.5A2.5 2.5 0 0 1 22 7.5v12A2.5 2.5 0 0 1 19.5 22h-15A2.5 2.5 0 0 1 2 19.5v-12A2.5 2.5 0 0 1 4.5 5H6V3.5a1 1 0 0 1 1-1ZM4.5 9.5v10h15v-10h-15Z"
            fill={gFill(active)}
        />
        <rect x="6.8" y="11.5" width="2.5" height="2.2" rx="0.5" fill={gFill(active)} />
        <rect x="10.8" y="11.5" width="2.5" height="2.2" rx="0.5" fill={gFill(active)} />
        <rect x="14.8" y="11.5" width="2.5" height="2.2" rx="0.5" fill={gFill(active)} />
        <rect x="6.8" y="15.2" width="2.5" height="2.2" rx="0.5" fill={gFill(active)} />
        <rect x="10.8" y="15.2" width="2.5" height="2.2" rx="0.5" fill={gFill(active)} />
    </svg>
);

export const AttendanceIcon: React.FC<NavIconProps> = ({ active }) => (
    <svg viewBox="0 0 24 24" className="w-[18px] h-[18px]" filter="url(#iconBevel)">
        <path
            d="M5 4.5h9.5a1 1 0 1 1 0 2H5.5v12h12V12a1 1 0 1 1 2 0v6.5A2 2 0 0 1 17.5 20.5h-12a2 2 0 0 1-2-2v-12a2 2 0 0 1 2-2Z"
            fill={gFill(active)}
        />
        <path
            d="M8.5 11.8l3.1 3.1L20.8 5.4a1.1 1.1 0 0 1 1.6 1.5l-10 10.4a1.1 1.1 0 0 1-1.6 0L7 13.4a1.1 1.1 0 0 1 1.5-1.6Z"
            fill={gFill(active)}
        />
    </svg>
);

export const TaekwondoBeltIcon: React.FC<NavIconProps> = ({ active }) => (
    <svg viewBox="0 0 28 24" className="w-[22px] h-[19px]" filter="url(#iconBevel)">
        <path
            d="M2.5 8.5c0-.8.7-1.5 1.5-1.5h20c.8 0 1.5.7 1.5 1.5v2.2c0 .8-.7 1.5-1.5 1.5h-6.2l3.8 5.8c.4.6 0 1.5-.8 1.5h-2.8c-.4 0-.8-.2-1-.6L14 14.3l-3 4.6c-.2.4-.6.6-1 .6H7.2c-.8 0-1.2-.9-.8-1.5l3.8-5.8H4c-.8 0-1.5-.7-1.5-1.5V8.5Z"
            fill={gFill(active)}
        />
        <rect x="11.2" y="6.2" width="5.6" height="6.8" rx="1.6" fill="#2a1604" opacity="0.45" />
        <rect x="11.8" y="6.8" width="4.4" height="5.6" rx="1.2" fill={gFill(active)} />
    </svg>
);

export const FinanceIcon: React.FC<NavIconProps> = ({ active }) => (
    <svg viewBox="0 0 24 24" className="w-[19px] h-[19px]" filter="url(#iconBevel)">
        <ellipse cx="9" cy="6.2" rx="5.5" ry="2.2" fill={gFill(active)} />
        <path d="M3.5 8.5c0 1.2 2.5 2.2 5.5 2.2s5.5-1 5.5-2.2v2c0 1.2-2.5 2.2-5.5 2.2s-5.5-1-5.5-2.2v-2Z" fill={gFill(active)} />
        <path d="M3.5 12.8c0 1.2 2.5 2.2 5.5 2.2s5.5-1 5.5-2.2v2c0 1.2-2.5 2.2-5.5 2.2s-5.5-1-5.5-2.2v-2Z" fill={gFill(active)} />
        <path d="M3.5 17c0 1.2 2.5 2.2 5.5 2.2s5.5-1 5.5-2.2v2c0 1.2-2.5 2.2-5.5 2.2s-5.5-1-5.5-2.2v-2Z" fill={gFill(active)} />
        <ellipse cx="16.5" cy="11.2" rx="4.5" ry="1.8" fill={gFill(active)} />
        <path d="M12 13.5c0 1 2 1.8 4.5 1.8s4.5-.8 4.5-1.8v1.8c0 1-2 1.8-4.5 1.8s-4.5-.8-4.5-1.8v-1.8Z" fill={gFill(active)} />
        <path d="M12 17.3c0 1 2 1.8 4.5 1.8s4.5-.8 4.5-1.8v1.8c0 1-2 1.8-4.5 1.8s-4.5-.8-4.5-1.8v-1.8Z" fill={gFill(active)} />
    </svg>
);

export const EventsIcon: React.FC<NavIconProps> = ({ active }) => (
    <svg viewBox="0 0 24 24" className="w-[18px] h-[18px]" filter="url(#iconBevel)">
        <path
            d="M6 3.5h12v2.2h2.3c.7 0 1.2.6 1.2 1.3 0 2.9-1.8 5.2-4.5 5.8-.7 1.4-1.9 2.4-3.5 2.8V18h3a1 1 0 0 1 1 1v1.8H6.5V19a1 1 0 0 1 1-1h3v-2.4c-1.6-.4-2.8-1.4-3.5-2.8C4.3 12.2 2.5 9.9 2.5 7c0-.7.5-1.3 1.2-1.3H6V3.5Zm0 4H4.5c.2 1.6 1.1 2.9 2.5 3.4-.6-1-.9-2.2-1-3.4Zm12 0c-.1 1.2-.4 2.4-1 3.4 1.4-.5 2.3-1.8 2.5-3.4H18Z"
            fill={gFill(active)}
        />
    </svg>
);

const CommunicationIcon: React.FC<NavIconProps> = ({ active }) => (
    <svg viewBox="0 0 24 24" className="w-[18px] h-[18px]" filter="url(#iconBevel)">
        <path
            d="M12 3C6.8 3 2.5 6.6 2.5 11.1c0 2.1.9 4 2.5 5.4l-1.3 3.6c-.2.6.4 1.1 1 .8l4-1.7c1 .3 2.1.4 3.3.4 5.2 0 9.5-3.6 9.5-8.1S17.2 3 12 3Z"
            fill={gFill(active, true)}
        />
        <circle cx="8.2" cy="11.2" r="1.2" fill="#18181b" />
        <circle cx="12" cy="11.2" r="1.2" fill="#18181b" />
        <circle cx="15.8" cy="11.2" r="1.2" fill="#18181b" />
    </svg>
);

export const ReportsIcon: React.FC<NavIconProps> = ({ active }) => (
    <svg viewBox="0 0 24 24" className="w-[18px] h-[18px]" filter="url(#iconBevel)">
        <rect x="3" y="13" width="3.5" height="8" rx="0.9" fill={gFill(active)} />
        <rect x="8.2" y="8" width="3.5" height="13" rx="0.9" fill={gFill(active)} />
        <rect x="13.4" y="10.5" width="3.5" height="10.5" rx="0.9" fill={gFill(active)} />
        <rect x="18.5" y="4.5" width="3.5" height="16.5" rx="0.9" fill={gFill(active)} />
    </svg>
);

export const StoreIcon: React.FC<NavIconProps> = ({ active }) => (
    <svg viewBox="0 0 24 24" className="w-[18px] h-[18px]" filter="url(#iconBevel)">
        <path
            d="M2.5 4a1 1 0 0 1 1-1h2.1c.5 0 .9.3 1 .8L7.2 6h13.3c.7 0 1.2.7 1 1.4l-1.9 6.8a1.5 1.5 0 0 1-1.4 1.1H8.4a1.5 1.5 0 0 1-1.4-1.1L4.8 5H3.5a1 1 0 0 1-1-1Z"
            fill={gFill(active)}
        />
        <circle cx="9" cy="19.2" r="1.9" fill={gFill(active)} />
        <circle cx="17.5" cy="19.2" r="1.9" fill={gFill(active)} />
    </svg>
);

export const AcademyIcon: React.FC<NavIconProps> = ({ active }) => (
    <svg viewBox="0 0 24 24" className="w-[19px] h-[19px]" filter="url(#iconBevel)">
        <path d="M12 3.5L1.8 8.8 12 14.1l8.5-4.4V15h1.8V8.8L12 3.5Z" fill={gFill(active)} />
        <path d="M6 12.8v4.3c0 1.9 2.7 3.4 6 3.4s6-1.5 6-3.4v-4.3l-6 3.1-6-3.1Z" fill={gFill(active)} />
    </svg>
);

const SettingsIcon: React.FC<NavIconProps> = ({ active }) => (
    <svg viewBox="0 0 24 24" className="w-[18px] h-[18px]" filter="url(#iconBevel)">
        <path
            d="M10.4 2.5h3.2l.6 2.2c.6.2 1.2.4 1.7.8l2-1.1 2.2 2.2-1.1 2c.4.5.6 1.1.8 1.7l2.2.6v3.2l-2.2.6c-.2.6-.4 1.2-.8 1.7l1.1 2-2.2 2.2-2-1.1c-.5.4-1.1.6-1.7.8l-.6 2.2h-3.2l-.6-2.2c-.6-.2-1.2-.4-1.7-.8l-2 1.1-2.2-2.2 1.1-2c-.4-.5-.6-1.1-.8-1.7l-2.2-.6v-3.2l2.2-.6c.2-.6.4-1.2.8-1.7l-1.1-2 2.2-2.2 2 1.1c.5-.4 1.1-.6 1.7-.8l.6-2.2ZM12 8.7a3.3 3.3 0 1 0 0 6.6 3.3 3.3 0 0 0 0-6.6Z"
            fill={gFill(active)}
        />
    </svg>
);

export const BellIcon: React.FC = () => (
    <svg viewBox="0 0 24 24" className="w-[19px] h-[19px]" filter="url(#iconBevel)">
        <path
            d="M12 2.5a1.5 1.5 0 0 1 1.5 1.5v.5A6.5 6.5 0 0 1 18.5 11v4.2l1.6 2c.4.5 0 1.3-.7 1.3H4.6c-.7 0-1.1-.8-.7-1.3l1.6-2V11a6.5 6.5 0 0 1 5-6.5V4A1.5 1.5 0 0 1 12 2.5Zm-2.5 17.5h5a2.5 2.5 0 0 1-5 0Z"
            fill="url(#navSilverMetal)"
        />
    </svg>
);

export const splitClubBrandName = (rawName: string): { primary: string; secondary: string | null } => {
    const clean = rawName.trim().replace(/\s+/g, ' ');
    if (clean.length <= 13) {
        return { primary: clean.toUpperCase(), secondary: null };
    }
    const words = clean.split(' ');
    if (words.length >= 2) {
        // Balance words across two lines, keeping line 1 <= 14 chars when possible
        let splitIdx = 1;
        let line1 = words[0];
        for (let i = 1; i < words.length - 1; i++) {
            const candidate = `${line1} ${words[i]}`;
            if (candidate.length <= 14) {
                line1 = candidate;
                splitIdx = i + 1;
            } else {
                break;
            }
        }
        return {
            primary: line1.toUpperCase(),
            secondary: words.slice(splitIdx).join(' ').toUpperCase(),
        };
    }
    return { primary: clean.toUpperCase(), secondary: null };
};

interface ClubBrandIdentityProps {
    name?: string | null;
    logoUrl?: string | null;
    defaultSubtitle?: string;
}

export const ClubBrandIdentity: React.FC<ClubBrandIdentityProps> = ({
    name,
    logoUrl,
    defaultSubtitle = 'TAEKWONDO CLUB',
}) => {
    const displayName = (name || 'Taekwondo Club').trim();
    const { primary, secondary } = splitClubBrandName(displayName);
    const isLongPrimary = primary.length > 13;

    return (
        <>
            {logoUrl ? (
                <img
                    src={logoUrl}
                    alt={displayName}
                    className="w-11 h-11 rounded-xl object-cover shrink-0 border border-[#fbd36a]/50 bg-black/40 shadow-[0_0_12px_rgba(245,196,81,0.35)]"
                />
            ) : (
                <KoryoCrestLogo />
            )}
            <div className="flex flex-col min-w-0 max-w-[185px] xl:max-w-[230px]" title={displayName}>
                <h1
                    className={`${
                        isLongPrimary
                            ? 'text-[13.5px] xl:text-[15px]'
                            : secondary
                              ? 'text-[15px] xl:text-[16.5px]'
                              : 'text-[18px] xl:text-[20px]'
                    } font-black italic tracking-[0.05em] leading-[1.08] bg-gradient-to-b from-white via-gray-100 to-gray-300 bg-clip-text text-transparent drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)] whitespace-normal break-words`}
                >
                    {primary}
                </h1>
                {secondary ? (
                    <p className="text-[10.5px] xl:text-[11.5px] font-extrabold italic tracking-[0.12em] text-[#fbd36a] uppercase mt-0.5 leading-[1.1] whitespace-normal break-words drop-shadow-[0_1px_2px_rgba(0,0,0,0.85)]">
                        {secondary}
                    </p>
                ) : (
                    <p className="text-[8.5px] font-bold tracking-[0.22em] text-gray-200 uppercase mt-1 leading-none">
                        {defaultSubtitle}
                    </p>
                )}
                {/* Crimson Accent Bar + Slashes */}
                <div className="flex items-center gap-1 mt-1">
                    <span className="h-[3px] w-20 bg-gradient-to-r from-[#b91c1c] to-[var(--theme-primary-bright)] rounded-sm shadow-[0_0_8px_var(--theme-primary-glow)]" />
                    <span className="text-[8px] font-black italic tracking-tighter text-[var(--theme-primary-bright)] leading-none">
                        ////
                    </span>
                </div>
            </div>
        </>
    );
};

export const KoryoCrestLogo: React.FC = () => (
    <svg viewBox="0 0 76 76" className="w-11 h-11 shrink-0 drop-shadow-[0_0_12px_rgba(245,196,81,0.5)]" aria-hidden="true">
        <defs>
            <linearGradient id="crestGold" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#fff7d6" />
                <stop offset="32%" stopColor="#fbd36a" />
                <stop offset="68%" stopColor="#c98b24" />
                <stop offset="100%" stopColor="#704609" />
            </linearGradient>
            <linearGradient id="crestRed" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#ff4141" />
                <stop offset="48%" stopColor="#b91c1c" />
                <stop offset="100%" stopColor="#380407" />
            </linearGradient>
        </defs>
        <path
            d="M19 56C9.5 47.5 6.5 34.5 10 21c2.2 3.8 4.2 6.8 5.5 10.2-2-4.8-1-10.5 1.4-15.2 1.2 3.8 3 7 4.4 10M57 56c9.5-8.5 12.5-21.5 9-35-2.2 3.8-4.2 6.8-5.5 10.2 2-4.8 1-10.5-1.4-15.2-1.2 3.8-3 7-4.4 10"
            fill="none"
            stroke="url(#crestGold)"
            strokeWidth="3.2"
            strokeLinecap="round"
        />
        <path
            d="M21 60.5c5 3.6 10.5 5.4 17 5.4s12-1.8 17-5.4"
            fill="none"
            stroke="url(#crestGold)"
            strokeWidth="3"
            strokeLinecap="round"
        />
        <path
            d="M19 14h38v20c0 13-9 22.5-19 26.2C28 56.5 19 47 19 34V14Z"
            fill="url(#crestRed)"
            stroke="url(#crestGold)"
            strokeWidth="3"
        />
        <path
            d="M22.5 17.5h31v11c-9 3-21 5-31 4V17.5Z"
            fill="rgba(255,255,255,0.12)"
        />
        <circle cx="34" cy="25" r="3" fill="#ffffff" />
        <path
            d="M33 29l5.2 3 10.2-9c.8-.7 2.1-.3 2.3.7.2.7 0 1.4-.6 1.9l-10.4 9.8-1.6 7.1 5 6.2c.6.8.2 1.9-.6 2.2-.7.3-1.5 0-2-.6l-5.8-6.9-3.3 6.3c-.4.9-1.6 1.2-2.4.7-.7-.4-1-1.4-.6-2.2l4.3-9 1.4-6.7-4-1.9c-.8-.4-1.2-1.4-.8-2.2.4-.8 1.4-1.1 2.2-.7Z"
            fill="#ffffff"
        />
    </svg>
);

export const HudNavChassis: React.FC = () => (
    <svg
        viewBox="0 0 1440 94"
        preserveAspectRatio="none"
        className="absolute inset-0 w-full h-full pointer-events-none"
        aria-hidden="true"
    >
        <defs>
            <linearGradient id="hudBg" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#1c0d10" />
                <stop offset="50%" stopColor="#060508" />
                <stop offset="100%" stopColor="#19070a" />
            </linearGradient>
            <radialGradient id="hudRedAmbient" cx="50%" cy="55%" r="52%">
                <stop offset="0%" stopColor="rgba(255, 30, 42, 0.34)" />
                <stop offset="55%" stopColor="rgba(160, 14, 22, 0.14)" />
                <stop offset="100%" stopColor="rgba(0, 0, 0, 0)" />
            </radialGradient>
            <linearGradient id="hudGoldArmor" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#6e4710" />
                <stop offset="14%" stopColor="#f5c451" />
                <stop offset="30%" stopColor="#fff6cc" />
                <stop offset="50%" stopColor="#d49524" />
                <stop offset="70%" stopColor="#fff6cc" />
                <stop offset="86%" stopColor="#f5c451" />
                <stop offset="100%" stopColor="#6e4710" />
            </linearGradient>
            <linearGradient id="hudRedEnergy" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#880d14" />
                <stop offset="22%" stopColor="#ff2424" />
                <stop offset="50%" stopColor="#ff7a7a" />
                <stop offset="78%" stopColor="#ff2424" />
                <stop offset="100%" stopColor="#880d14" />
            </linearGradient>
            <linearGradient id="hudGlassTop" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="rgba(255,255,255,0.11)" />
                <stop offset="50%" stopColor="rgba(255,255,255,0.02)" />
                <stop offset="100%" stopColor="rgba(0,0,0,0)" />
            </linearGradient>
            <filter id="hudRedBloom" x="-15%" y="-120%" width="130%" height="340%">
                <feGaussianBlur stdDeviation="4.5" result="blur" />
                <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                </feMerge>
            </filter>
        </defs>

        {/* Outer Ambient Crimson Glow */}
        <path
            d="M 240 14 L 1165 14 M 240 80 L 1165 80"
            fill="none"
            stroke="rgba(255, 28, 38, 0.5)"
            strokeWidth="8"
            filter="url(#hudRedBloom)"
        />

        {/* Main Chamfered Chassis Body */}
        <path
            d="M 26 7 L 238 7 L 256 14 L 582 14 L 600 3 L 840 3 L 858 14 L 1152 14 L 1170 7 L 1414 7 L 1435 28 L 1435 66 L 1414 87 L 1170 87 L 1152 80 L 858 80 L 842 89 L 598 89 L 582 80 L 256 80 L 238 87 L 26 87 L 5 66 L 5 28 Z"
            fill="url(#hudBg)"
        />
        <path
            d="M 26 7 L 238 7 L 256 14 L 582 14 L 600 3 L 840 3 L 858 14 L 1152 14 L 1170 7 L 1414 7 L 1435 28 L 1435 66 L 1414 87 L 1170 87 L 1152 80 L 858 80 L 842 89 L 598 89 L 582 80 L 256 80 L 238 87 L 26 87 L 5 66 L 5 28 Z"
            fill="url(#hudRedAmbient)"
        />
        <path
            d="M 28 9 L 236 9 L 254 16 L 584 16 L 601 5 L 839 5 L 856 16 L 1154 16 L 1172 9 L 1412 9 L 1431 29 L 1431 44 L 9 44 L 9 29 Z"
            fill="url(#hudGlassTop)"
        />

        {/* CNC Gold Left & Right Armor Caps */}
        <path
            d="M 26 7 L 238 7 L 254 14 M 26 87 L 238 87 L 254 80 M 26 7 L 5 28 L 5 66 L 26 87"
            fill="none"
            stroke="url(#hudGoldArmor)"
            strokeWidth="2.8"
            strokeLinejoin="round"
        />
        <path
            d="M 1414 7 L 1170 7 L 1154 14 M 1414 87 L 1170 87 L 1154 80 M 1414 7 L 1435 28 L 1435 66 L 1414 87"
            fill="none"
            stroke="url(#hudGoldArmor)"
            strokeWidth="2.8"
            strokeLinejoin="round"
        />

        {/* Top Center Raised Metallic Crown Bridge */}
        <path
            d="M 582 14 L 600 3 L 840 3 L 858 14"
            fill="#161214"
            stroke="url(#hudGoldArmor)"
            strokeWidth="2.8"
            strokeLinejoin="round"
        />
        <line x1="624" y1="3.5" x2="816" y2="3.5" stroke="#fff9db" strokeWidth="2.4" />

        {/* Upper & Lower Glowing Crimson Energy Rails */}
        <path
            d="M 254 14 L 582 14 M 858 14 L 1154 14"
            fill="none"
            stroke="url(#hudRedEnergy)"
            strokeWidth="2.5"
            filter="url(#hudRedBloom)"
        />
        <path
            d="M 254 80 L 582 80 L 598 89 L 842 89 L 858 80 L 1154 80"
            fill="none"
            stroke="url(#hudRedEnergy)"
            strokeWidth="2.6"
            filter="url(#hudRedBloom)"
        />

        {/* Subtle Inner Bevels */}
        <path
            d="M 30 13 L 235 13 L 251 20 L 1157 20 L 1173 13 L 1410 13"
            fill="none"
            stroke="rgba(255,255,255,0.09)"
            strokeWidth="1"
        />
        <path
            d="M 30 81 L 235 81 L 251 74 L 1157 74 L 1173 81 L 1410 81"
            fill="none"
            stroke="rgba(255,255,255,0.07)"
            strokeWidth="1"
        />
    </svg>
);

const navItems: Array<{ Icon: React.FC<NavIconProps>; label: string; path: string; module: ClubModule }> = [
    { Icon: DashboardIcon, label: 'Dashboard', path: '/club/dashboard', module: 'dashboard' },
    { Icon: StudentsIcon, label: 'Alumnos', path: '/club/students', module: 'students' },
    { Icon: ClassesIcon, label: 'Horarios', path: '/club/courses', module: 'classes' },
    { Icon: AttendanceIcon, label: 'Asistencia', path: '/club/attendance', module: 'attendance' },
    { Icon: TaekwondoBeltIcon, label: 'Taekwondo', path: '/club/taekwondo', module: 'taekwondo' },
    { Icon: FinanceIcon, label: 'Finanzas', path: '/club/payments', module: 'payments' },
    { Icon: EventsIcon, label: 'Eventos', path: '/club/events', module: 'events' },
    { Icon: CommunicationIcon, label: 'Comunicación', path: '/club/communication', module: 'communication' },
    { Icon: StoreIcon, label: 'Tienda', path: '/club/ecommerce', module: 'ecommerce' },
    { Icon: AcademyIcon, label: 'Academia', path: '/club/academy', module: 'academy' },
    { Icon: SettingsIcon, label: 'Configuración', path: '/club/settings', module: 'settings' },
];

const PRIMARY_LG_COUNT = 6;

export const TopNavLayout: React.FC<TopNavLayoutProps> = ({ children }) => {
    const isInsideShell = useContext(TopNavShellContext);
    if (isInsideShell) {
        return <>{children}</>;
    }
    return <TopNavShell>{children}</TopNavShell>;
};

const TopNavShell: React.FC<TopNavLayoutProps> = ({ children }) => {
    const { isGlobalLoading } = useUiStore();
    const { user, logout } = useAuthStore();
    const { clubDetails, fetchClubDetails } = useClubStore();
    const location = useLocation();
    const navigate = useNavigate();

    const [isNotifOpen, setIsNotifOpen] = useState(false);
    const [isProfileOpen, setIsProfileOpen] = useState(false);
    const [isMoreOpen, setIsMoreOpen] = useState(false);
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const [notifications, setNotifications] = useState<NotificationItem[]>([]);
    const [isLoadingNotifs, setIsLoadingNotifs] = useState(false);

    const notifRef = useRef<HTMLDivElement>(null);
    const profileRef = useRef<HTMLDivElement>(null);
    const moreRef = useRef<HTMLDivElement>(null);
    const adminPhotoInputRef = useRef<HTMLInputElement>(null);

    const apiBase = (import.meta.env.VITE_API_URL || (import.meta.env.DEV ? 'http://localhost:4000/api' : '/api')).replace(/\/api\/?$/, '');
    const rawAdminPhoto = (user as any)?.profileImage as string | undefined;
    const adminPhotoUrl = rawAdminPhoto
        ? (rawAdminPhoto.startsWith('http') || rawAdminPhoto.startsWith('data:')
            ? rawAdminPhoto
            : `${apiBase}${rawAdminPhoto.startsWith('/') ? '' : '/'}${rawAdminPhoto}`)
        : null;

    const handleAdminPhotoChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file || !user) return;
        try {
            const formData = new FormData();
            formData.append('photo', file);
            const { data } = await api.post('/users/me/photo', formData, {
                headers: { 'Content-Type': 'multipart/form-data' },
            });
            if (data?.data?.profileImage) {
                useAuthStore.getState().setUser({ ...user, profileImage: data.data.profileImage } as any);
                Swal.fire({
                    toast: true,
                    position: 'top-end',
                    icon: 'success',
                    title: 'Foto de perfil actualizada',
                    showConfirmButton: false,
                    timer: 1800,
                });
            }
        } catch (err: any) {
            Swal.fire('Error', err?.response?.data?.message || 'No se pudo subir la foto', 'error');
        } finally {
            setIsProfileOpen(false);
            e.target.value = '';
        }
    };

    const fetchNotifications = async () => {
        setIsLoadingNotifs(true);
        try {
            const res = await notificationsService.getAll(1, 10);
            setNotifications(res.notifications || []);
        } catch (error) {
            console.error('Error fetching notifications:', error);
        } finally {
            setIsLoadingNotifs(false);
        }
    };

    useEffect(() => {
        fetchNotifications();
        fetchClubDetails();
    }, []);

    useEffect(() => {
        setIsMobileMenuOpen(false);
        setIsMoreOpen(false);
    }, [location.pathname]);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (notifRef.current && !notifRef.current.contains(event.target as Node)) {
                setIsNotifOpen(false);
            }
            if (profileRef.current && !profileRef.current.contains(event.target as Node)) {
                setIsProfileOpen(false);
            }
            if (moreRef.current && !moreRef.current.contains(event.target as Node)) {
                setIsMoreOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const unreadCount = notifications.filter(n => !n.isRead).length;

    const handleMarkAsRead = async (id: string) => {
        try {
            await notificationsService.markAsRead(id);
            setNotifications(prev => prev.map(n => n.id === id ? { ...n, isRead: true } : n));
        } catch (error) {
            console.error('Error marking notification as read:', error);
        }
    };

    const handleMarkAllRead = async () => {
        try {
            await notificationsService.markAllAsRead();
            setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
        } catch (error) {
            console.error('Error marking all notifications as read:', error);
        }
    };

    const handleLogout = async () => {
        setIsProfileOpen(false);
        await logout();
        navigate('/club/login');
    };

    const displayName = user ? `${user.firstName} ${user.lastName}`.trim() : 'Staff';
    const roleLabel = getRoleLabel(user?.role);
    const initials = `${user?.firstName?.[0] || 'U'}${user?.lastName?.[0] || ''}`.toUpperCase();

    const visibleNavItems = navItems.filter(item => canAccessModule(user?.role, item.module));
    const primaryLgItems = visibleNavItems.slice(0, PRIMARY_LG_COUNT);
    const overflowLgItems = visibleNavItems.slice(PRIMARY_LG_COUNT);
    const isOverflowActive = overflowLgItems.some(item => location.pathname.startsWith(item.path));

    const renderNavLink = (item: typeof navItems[number], compact = false) => {
        const { Icon, label, path } = item;
        const isActive = location.pathname.startsWith(path) && path !== '#';
        return (
            <Link
                to={path}
                key={path}
                className={`group relative flex flex-col items-center justify-center rounded-lg transition-all duration-200 ${
                    compact ? 'px-2.5 py-1.5 min-w-[72px]' : 'px-2 2xl:px-3 py-1.5 min-w-[68px] 2xl:min-w-[80px]'
                } ${
                    isActive
                        ? 'theme-nav-active text-white'
                        : 'text-gray-200 hover:text-white hover:bg-white/[0.05]'
                }`}
            >
                <span className="mb-1 transition-transform duration-200 group-hover:scale-110">
                    <Icon active={isActive} />
                </span>
                <span
                    className={`text-[11px] leading-none whitespace-nowrap tracking-wide ${
                        isActive ? 'font-bold text-white drop-shadow-[0_1px_3px_rgba(0,0,0,0.9)]' : 'font-medium text-gray-200'
                    }`}
                >
                    {label}
                </span>
                {isActive && (
                    <span className="absolute -bottom-[1px] left-1/2 -translate-x-1/2 w-4/5 h-[2.5px] bg-gradient-to-r from-[#ff2e2e] via-[#ffb4b4] to-[#ff2e2e] rounded-full shadow-[0_0_10px_#ff2e2e]" />
                )}
            </Link>
        );
    };

    return (
        <div className="min-h-screen bg-[#f4f7fb] font-sans text-gray-800 overflow-x-clip">
            <NavIconGradients />
            {/* Outer Dark Obsidian HUD Shell */}
            <header className="theme-nav-shell sticky top-0 z-40 w-full px-2 sm:px-4 py-2 select-none">
                <nav className="relative w-full max-w-[1800px] mx-auto min-h-[76px] lg:min-h-[92px] px-3 sm:px-5 xl:px-7 py-3.5 flex items-center justify-between gap-1.5 text-white">
                    <HudNavChassis />

                    {/* Left Brand Crest & Typography */}
                    <Link to="/club/dashboard" className="relative z-10 flex items-center gap-2.5 pr-2 shrink-0 group">
                        <ClubBrandIdentity
                            name={clubDetails?.name || user?.clubName}
                            logoUrl={
                                clubDetails?.logoUrl
                                    ? clubDetails.logoUrl.startsWith('http') || clubDetails.logoUrl.startsWith('data:')
                                        ? clubDetails.logoUrl
                                        : `${apiBase}${clubDetails.logoUrl.startsWith('/') ? '' : '/'}${clubDetails.logoUrl}`
                                    : null
                            }
                            defaultSubtitle="TAEKWONDO CLUB"
                        />

                        {/* Glowing Red Chevron Divider */}
                        <svg
                            viewBox="0 0 20 50"
                            className="hidden sm:block w-4 h-10 ml-1.5 shrink-0 drop-shadow-[0_0_10px_rgba(255,42,42,1)]"
                            aria-hidden="true"
                        >
                            <path
                                d="M3 4L15 25L3 46"
                                fill="none"
                                stroke="#ff4141"
                                strokeWidth="2.8"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            />
                        </svg>
                    </Link>

                    {/* Center Navigation Links (1360px+: All visible items comfortably spaced, zero overflow) */}
                    <div className="relative z-10 hidden min-[1360px]:flex flex-1 min-w-0 items-center justify-evenly gap-1 px-2">
                        {visibleNavItems.map(item => renderNavLink(item))}
                    </div>

                    {/* Center Navigation Links (LG 1024-1359px: Primary + Clean "Más" Dropdown) */}
                    <div className="relative z-10 hidden lg:flex min-[1360px]:hidden flex-1 min-w-0 items-center justify-evenly gap-1 px-2">
                        {primaryLgItems.map(item => renderNavLink(item, true))}

                        {overflowLgItems.length > 0 && (
                        <div className="relative" ref={moreRef}>
                            <button
                                type="button"
                                onClick={() => setIsMoreOpen(prev => !prev)}
                                className={`group relative flex flex-col items-center justify-center px-2.5 py-1.5 min-w-[68px] rounded-lg transition-all duration-200 ${
                                    isOverflowActive
                                        ? 'theme-nav-active text-white'
                                        : 'text-gray-200 hover:text-white hover:bg-white/[0.05]'
                                }`}
                            >
                                <span className="mb-1 text-[#fbd36a]">
                                    <FiGrid className="w-[18px] h-[18px]" />
                                </span>
                                <span className="text-[11px] font-medium leading-none flex items-center gap-0.5">
                                    Más <FiChevronDown className="w-3 h-3" />
                                </span>
                            </button>

                            {isMoreOpen && (
                                <div className="absolute right-0 mt-3 w-52 rounded-2xl bg-[#110a0c] border border-[rgba(245,196,81,0.35)] shadow-2xl py-2 z-50">
                                    {overflowLgItems.map(item => {
                                        const { Icon, label, path } = item;
                                        const active = location.pathname.startsWith(path);
                                        return (
                                            <Link
                                                key={path}
                                                to={path}
                                                className={`flex items-center gap-3 px-4 py-2.5 text-xs transition-colors ${
                                                    active
                                                        ? 'bg-[var(--theme-primary)]/25 text-white font-bold'
                                                        : 'text-gray-200 hover:text-white hover:bg-white/5'
                                                }`}
                                            >
                                                <Icon active={active} />
                                                <span>{label}</span>
                                            </Link>
                                        );
                                    })}
                                </div>
                            )}
                        </div>
                        )}
                    </div>

                    {/* Right Utility & Profile Section */}
                    <div className="relative z-10 flex items-center gap-2 sm:gap-3 pl-2 pr-1 shrink-0">
                        {/* Notifications Dropdown */}
                        <div className="relative" ref={notifRef}>
                            <button
                                type="button"
                                onClick={() => {
                                    const next = !isNotifOpen;
                                    setIsNotifOpen(next);
                                    setIsProfileOpen(false);
                                    if (next) fetchNotifications();
                                }}
                                className="relative p-1.5 hover:scale-105 transition-transform"
                                title="Notificaciones"
                            >
                                <BellIcon />
                                {unreadCount > 0 && (
                                    <span className="theme-badge-primary absolute -top-0.5 -right-0.5 min-w-[16px] h-4 px-1 rounded-full text-[9px] font-black flex items-center justify-center border border-[#070709]">
                                        {unreadCount > 9 ? '9+' : unreadCount}
                                    </span>
                                )}
                            </button>

                            {isNotifOpen && (
                                <div className="absolute right-0 mt-3 w-80 bg-white text-gray-800 rounded-2xl shadow-xl border border-gray-100 z-50 overflow-hidden">
                                    <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100 bg-gray-50/60">
                                        <span className="text-sm font-bold text-gray-900">
                                            Notificaciones {unreadCount > 0 && `(${unreadCount})`}
                                        </span>
                                        {unreadCount > 0 && (
                                            <button
                                                onClick={handleMarkAllRead}
                                                className="text-xs font-semibold text-[var(--theme-primary)] hover:underline flex items-center gap-1"
                                            >
                                                <FiCheck /> Marcar todas
                                            </button>
                                        )}
                                    </div>
                                    <div className="max-h-72 overflow-y-auto divide-y divide-gray-50">
                                        {isLoadingNotifs ? (
                                            <div className="p-3.5 space-y-3 animate-pulse">
                                                {[1, 2, 3].map((i) => (
                                                    <div key={i} className="space-y-1.5">
                                                        <div className="h-3 w-3/4 rounded bg-gray-200" />
                                                        <div className="h-2.5 w-full rounded bg-gray-100" />
                                                    </div>
                                                ))}
                                            </div>
                                        ) : notifications.length === 0 ? (
                                            <p className="p-6 text-xs text-center text-gray-400">No tienes notificaciones</p>
                                        ) : (
                                            notifications.map(n => (
                                                <div
                                                    key={n.id}
                                                    onClick={() => !n.isRead && handleMarkAsRead(n.id)}
                                                    className={`p-3.5 text-xs cursor-pointer transition-colors ${
                                                        n.isRead ? 'bg-white text-gray-500' : 'bg-red-50/40 hover:bg-red-50 text-gray-800 font-medium'
                                                    }`}
                                                >
                                                    <div className="flex items-start justify-between gap-2">
                                                        <p className="font-semibold text-gray-900">{n.title}</p>
                                                        {!n.isRead && <span className="w-2 h-2 rounded-full bg-[var(--theme-primary)] shrink-0 mt-1"></span>}
                                                    </div>
                                                    <p className="text-gray-600 mt-0.5">{n.message}</p>
                                                </div>
                                            ))
                                        )}
                                    </div>
                                </div>
                            )}
                        </div>

                        <button
                            type="button"
                            onClick={() => navigate('/club/courses')}
                            className="p-1.5 hover:scale-105 transition-transform"
                            title="Calendario y Clases"
                        >
                            <ClassesIcon />
                        </button>

                        {/* User Profile Capsule */}
                        <div className="relative" ref={profileRef}>
                            <button
                                type="button"
                                onClick={() => {
                                    setIsProfileOpen(!isProfileOpen);
                                    setIsNotifOpen(false);
                                }}
                                className="theme-profile-capsule flex items-center gap-2.5 cursor-pointer hover:brightness-110 pl-1.5 pr-3 py-1 rounded-full transition-all"
                            >
                                <div className="theme-avatar-ring w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-[#090608] overflow-hidden flex items-center justify-center text-white font-extrabold text-xs shrink-0">
                                    {adminPhotoUrl ? (
                                        <img src={adminPhotoUrl} alt={displayName} className="w-full h-full object-cover" />
                                    ) : (
                                        <span>{initials}</span>
                                    )}
                                </div>
                                <div className="hidden md:block text-left">
                                    <p className="text-xs font-bold text-white leading-tight flex items-center gap-1 whitespace-nowrap">
                                        <span>{displayName}</span>
                                        <FiChevronDown className="w-3.5 h-3.5 text-gray-300" />
                                    </p>
                                    <p className="text-[10px] font-medium text-[var(--theme-gold-muted)] leading-tight mt-0.5 whitespace-nowrap">
                                        {roleLabel}
                                    </p>
                                </div>
                            </button>

                            <input
                                ref={adminPhotoInputRef}
                                type="file"
                                accept="image/jpeg,image/png,image/webp,image/gif"
                                onChange={handleAdminPhotoChange}
                                className="hidden"
                            />

                            {isProfileOpen && (
                                <div className="absolute right-0 mt-3 w-52 bg-white text-gray-800 rounded-xl shadow-xl border border-gray-100 z-50 py-1.5 overflow-hidden">
                                    <div className="px-4 py-2 border-b border-gray-100">
                                        <p className="text-xs font-bold text-gray-900 truncate">{displayName}</p>
                                        <p className="text-[11px] text-gray-500 truncate">{user?.email || ''}</p>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => adminPhotoInputRef.current?.click()}
                                        className="w-full text-left px-4 py-2.5 text-xs font-medium text-gray-700 hover:bg-gray-50 flex items-center gap-2"
                                    >
                                        <FiCamera className="text-gray-400" /> Cambiar foto de perfil
                                    </button>
                                    {canAccessModule(user?.role, 'settings') && (
                                        <button
                                            onClick={() => {
                                                setIsProfileOpen(false);
                                                navigate('/club/settings');
                                            }}
                                            className="w-full text-left px-4 py-2.5 text-xs font-medium text-gray-700 hover:bg-gray-50 flex items-center gap-2"
                                        >
                                            <FiSettings className="text-gray-400" /> Configuración
                                        </button>
                                    )}
                                    <button
                                        onClick={handleLogout}
                                        className="w-full text-left px-4 py-2.5 text-xs font-semibold text-red-600 hover:bg-red-50 flex items-center gap-2"
                                    >
                                        <FiLogOut /> Cerrar sesión
                                    </button>
                                </div>
                            )}
                        </div>

                        {/* Mobile / Tablet Menu Toggle (< lg) */}
                        <button
                            type="button"
                            onClick={() => setIsMobileMenuOpen(prev => !prev)}
                            aria-label="Abrir menú de navegación"
                            className="lg:hidden p-2 rounded-xl border border-[rgba(245,196,81,0.35)] bg-[#140a0c] text-white hover:bg-[#220f13]"
                        >
                            {isMobileMenuOpen ? <FiX className="w-5 h-5" /> : <FiMenu className="w-5 h-5" />}
                        </button>
                    </div>
                </nav>

                {/* Mobile & Tablet Adaptive Drawer (< lg) */}
                {isMobileMenuOpen && (
                    <div className="lg:hidden mt-2 rounded-2xl border border-[rgba(245,196,81,0.35)] bg-[#0c0709] p-4 shadow-2xl">
                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2 max-w-3xl mx-auto">
                            {visibleNavItems.map(item => {
                                const { Icon, label, path } = item;
                                const isActive = location.pathname.startsWith(path);
                                return (
                                    <Link
                                        key={path}
                                        to={path}
                                        className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs transition-all ${
                                            isActive
                                                ? 'theme-nav-active text-white font-bold'
                                                : 'text-gray-200 bg-white/[0.04] border border-white/[0.07] hover:text-white hover:bg-white/[0.08]'
                                        }`}
                                    >
                                        <Icon active={isActive} />
                                        <span className="truncate">{label}</span>
                                    </Link>
                                );
                            })}
                        </div>
                    </div>
                )}
            </header>

            {/* Main Content */}
            <main className="p-6 max-w-[1600px] mx-auto relative min-h-[calc(100vh-92px)]">
                {isGlobalLoading && <Loader fullScreen text="Procesando..." />}
                <TopNavShellContext.Provider value={true}>
                    {children ?? <Outlet />}
                </TopNavShellContext.Provider>
            </main>
        </div>
    );
};
