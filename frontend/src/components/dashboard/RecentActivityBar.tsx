import React from 'react';
import { useNavigate } from 'react-router-dom';
import { FiUserPlus, FiCheckCircle, FiDollarSign } from 'react-icons/fi';
import { formatDistanceToNow } from 'date-fns';
import { es } from 'date-fns/locale';
import type { ClubDashboardMetrics } from '../../services/analytics.service';

interface RecentActivityBarProps {
    activities?: ClubDashboardMetrics['recentActivities'];
    isLoading?: boolean;
}

export const RecentActivityBar: React.FC<RecentActivityBarProps> = ({ activities = [], isLoading = false }) => {
    const navigate = useNavigate();

    const getVisual = (type: string) => {
        if (type === 'payment') return { icon: <FiDollarSign className="text-[#b47b16]" />, bg: 'bg-amber-50' };
        if (type === 'attendance') return { icon: <FiCheckCircle className="text-gray-800" />, bg: 'bg-gray-100' };
        return { icon: <FiUserPlus className="text-[var(--theme-primary)]" />, bg: 'bg-red-50' };
    };

    return (
        <div className="theme-card-luxury p-6 mt-6">
            <span
                className="pointer-events-none absolute top-0 left-0 h-[2.5px] w-28 bg-gradient-to-r from-[var(--theme-primary)] via-[var(--theme-gold)] to-transparent"
                aria-hidden="true"
            />
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-lg font-extrabold text-gray-900 flex items-center gap-2.5">
                    <span className="w-1 h-5 rounded-full bg-[var(--theme-primary)]" />
                    <span>Actividad Reciente</span>
                </h2>
                <button onClick={() => navigate('/club/students')} className="text-sm text-[var(--theme-primary)] font-semibold hover:underline transition-colors">
                    Ver todo
                </button>
            </div>

            {isLoading ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 animate-pulse">
                    {[1, 2, 3, 4].map((i) => (
                        <div key={i} className="flex items-center gap-3.5 p-2">
                            <div className="w-10 h-10 rounded-full bg-gray-200/80 shrink-0" />
                            <div className="space-y-2 flex-1">
                                <div className="h-3 w-28 rounded bg-gray-200" />
                                <div className="h-2.5 w-36 rounded bg-gray-100" />
                                <div className="h-2 w-16 rounded bg-gray-100" />
                            </div>
                        </div>
                    ))}
                </div>
            ) : activities.length === 0 ? (
                <p className="text-sm text-gray-400 text-center py-4">No hay actividad reciente registrada.</p>
            ) : (
                <div className="flex justify-between items-start overflow-x-auto hide-scrollbar gap-4">
                    {activities.map((activity, index) => {
                        const visual = getVisual(activity.type);
                        const timeAgo = formatDistanceToNow(new Date(activity.timestamp), { addSuffix: true, locale: es });
                        return (
                            <div key={activity.id} className={`flex items-center space-x-4 min-w-[200px] ${index !== activities.length - 1 ? 'border-r border-gray-100 pr-4' : ''}`}>
                                <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${visual.bg}`}>
                                    {visual.icon}
                                </div>
                                <div>
                                    <p className="text-xs font-bold text-gray-800 leading-tight mb-1">{activity.title}</p>
                                    <p className="text-xs text-gray-800 font-medium leading-tight">{activity.desc}</p>
                                    <p className="text-[10px] text-gray-400 mt-1">{timeAgo}</p>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
};
