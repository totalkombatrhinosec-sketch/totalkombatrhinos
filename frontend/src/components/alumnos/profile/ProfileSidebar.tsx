import React, { useEffect, useState } from 'react';
import { FiHome, FiCheckSquare, FiAward, FiFileText, FiDollarSign, FiCreditCard, FiCalendar, FiClock, FiFolder, FiMessageSquare } from 'react-icons/fi';

import type { Student } from '../../../types/students.types';
import { StudentStatusBadge } from '../../ui';

const API_BASE = (import.meta.env.VITE_API_URL || (import.meta.env.DEV ? 'http://localhost:4000/api' : '/api')).replace(/\/api\/?$/, '');

const resolvePhotoUrl = (url?: string | null): string | null => {
    if (!url) return null;
    if (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('data:')) return url;
    return `${API_BASE}${url.startsWith('/') ? '' : '/'}${url}`;
};

const menuItems = [
    { id: 'resumen', icon: FiHome, label: 'Resumen' },
    { id: 'asistencia', icon: FiCheckSquare, label: 'Asistencia' },
    { id: 'cinturones', icon: FiAward, label: 'Cinturones' },
    { id: 'examenes', icon: FiFileText, label: 'Exámenes' },
    { id: 'pagos', icon: FiDollarSign, label: 'Pagos' },
    { id: 'membresia', icon: FiCreditCard, label: 'Membresía' },
    { id: 'clases', icon: FiCalendar, label: 'Clases' },
    { id: 'eventos', icon: FiClock, label: 'Eventos' },
    { id: 'documentos', icon: FiFolder, label: 'Documentos' },
    { id: 'notas', icon: FiMessageSquare, label: 'Notas' },
];

interface ProfileSidebarProps {
    activeTab: string;
    onTabChange: (tab: string) => void;
    student?: Student | null;
}

export const ProfileSidebar: React.FC<ProfileSidebarProps> = ({ activeTab, onTabChange, student }) => {
    const fullName = student ? `${student.firstName ?? student.user?.firstName ?? ''} ${student.lastName ?? student.user?.lastName ?? ''}`.trim() : 'Cargando...';
    const customId = student?.customId ?? '—';
    const isActive = student?.status === 'ACTIVE';
    const photoUrl = resolvePhotoUrl(student?.profileImage || student?.user?.profileImage);
    const [imgError, setImgError] = useState(false);

    useEffect(() => {
        setImgError(false);
    }, [photoUrl]);

    // Get initials for avatar
    const getInitials = (name: string) => {
        if (!name || name === 'Cargando...') return '?';
        const parts = name.split(' ');
        if (parts.length >= 2) {
            return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
        }
        return name[0].toUpperCase();
    };

    return (
        <div className="theme-card-luxury overflow-hidden flex flex-col items-center pt-6 pb-3">
            <span
                className="pointer-events-none absolute top-0 left-0 h-[2.5px] w-full bg-gradient-to-r from-[var(--theme-primary)] via-[var(--theme-gold)] to-transparent"
                aria-hidden="true"
            />
            {/* Avatar & Basic Info */}
            {!student ? (
                <div className="flex flex-col items-center animate-pulse px-4 w-full">
                    <div className="w-20 h-20 rounded-2xl bg-gray-200/80 border-2 border-white shadow-sm" />
                    <div className="h-4 w-28 rounded bg-gray-200 mt-3" />
                    <div className="h-3 w-16 rounded bg-gray-100 mt-1.5" />
                </div>
            ) : (
                <>
                    <div className="relative shrink-0">
                        {photoUrl && !imgError ? (
                            <img
                                src={photoUrl}
                                alt={fullName}
                                onError={() => setImgError(true)}
                                className="w-20 h-20 rounded-2xl object-cover border-2 border-white shadow-md"
                            />
                        ) : (
                            <div className="theme-squircle-red w-20 h-20 rounded-2xl border-2 border-white flex items-center justify-center text-white text-2xl font-extrabold tracking-tight">
                                {getInitials(fullName)}
                            </div>
                        )}
                        <span className={`absolute -bottom-1 -right-1 w-4 h-4 border-2 border-white rounded-full shadow-xs ${isActive ? 'bg-emerald-500' : 'bg-gray-400'}`}></span>
                    </div>
                    
                    <h2 className="text-base font-extrabold text-gray-900 mt-3.5 capitalize text-center px-3 truncate max-w-full shrink-0" title={fullName}>{fullName}</h2>
                </>
            )}
            <p className="text-[11px] text-gray-400 mt-0.5 mb-2.5 font-semibold tracking-wide shrink-0">ID: {customId}</p>
            <StudentStatusBadge status={student?.status} className="mb-5" />
            
            {/* Navigation Menu */}
            <div className="w-full px-3 pt-3 border-t border-gray-100/80 space-y-1 max-h-[calc(100vh-19rem)] overflow-y-auto hide-scrollbar">
                {menuItems.map((item) => {
                    const Icon = item.icon;
                    const isTabActive = activeTab === item.id;
                    return (
                        <button
                            key={item.id}
                            onClick={() => onTabChange(item.id)}
                            className={`group w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-sm transition-all ${
                                isTabActive 
                                ? 'bg-gradient-to-r from-[#b91c1c] to-[#dc2626] text-white font-bold shadow-[0_4px_14px_rgba(220,38,38,0.28)]' 
                                : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900 font-medium'
                            }`}
                        >
                            <div className="flex items-center gap-3 min-w-0">
                                <span
                                    className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 transition-colors ${
                                        isTabActive
                                            ? 'bg-white/15 text-[#f5c451]'
                                            : 'bg-gray-50 border border-gray-100 text-gray-400 group-hover:bg-red-50/70 group-hover:border-red-100 group-hover:text-[var(--theme-primary)]'
                                    }`}
                                >
                                    <Icon className="text-sm" />
                                </span>
                                <span className="truncate">{item.label}</span>
                            </div>
                            {isTabActive && (
                                <span className="w-1.5 h-1.5 rounded-full bg-[#f5c451] shrink-0 shadow-[0_0_6px_#f5c451]" />
                            )}
                        </button>
                    );
                })}
            </div>
        </div>
    );
};
