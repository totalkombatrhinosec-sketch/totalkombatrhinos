import React from 'react';
import { useNavigate } from 'react-router-dom';
import { FiCalendar, FiCreditCard, FiDollarSign, FiClipboard } from 'react-icons/fi';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import type { ClubDashboardMetrics } from '../../services/analytics.service';
import { SkeletonList } from '../ui';

interface RemindersWidgetProps {
    remindersData?: ClubDashboardMetrics['reminders'];
    isLoading?: boolean;
}

export const RemindersWidget: React.FC<RemindersWidgetProps> = ({ remindersData, isLoading = false }) => {
    const navigate = useNavigate();

    const reminders = [
        {
            id: 1,
            title: 'Exámenes Próximos',
            subtitle: remindersData?.nextExamDate
                ? format(new Date(remindersData.nextExamDate), "d 'de' MMMM", { locale: es })
                : 'Sin exámenes programados',
            icon: <FiCalendar className="text-[var(--theme-primary)] text-lg" />,
            iconBg: 'bg-red-50',
            badgeText: String(remindersData?.upcomingExamsCount ?? 0),
            badgeColor: 'text-[var(--theme-primary)] border-red-200 bg-red-50',
            path: '/club/taekwondo'
        },
        {
            id: 2,
            title: 'Membresías por vencer',
            subtitle: `${remindersData?.expiringMembershipsCount ?? 0} membresías vencen en 7 días`,
            icon: <FiCreditCard className="text-[#b47b16] text-lg" />,
            iconBg: 'bg-amber-50',
            badgeText: String(remindersData?.expiringMembershipsCount ?? 0),
            badgeColor: 'text-[#b47b16] border-amber-200 bg-amber-50',
            path: '/club/taekwondo'
        },
        {
            id: 3,
            title: 'Pagos pendientes',
            subtitle: `${remindersData?.pendingPaymentsCount ?? 0} pagos pendientes por cobrar`,
            icon: <FiDollarSign className="text-[var(--theme-primary)] text-lg" />,
            iconBg: 'bg-red-50',
            badgeText: String(remindersData?.pendingPaymentsCount ?? 0),
            badgeColor: 'text-[var(--theme-primary)] border-red-200 bg-red-50',
            path: '/club/payments'
        },
        {
            id: 4,
            title: 'Evaluaciones pendientes',
            subtitle: `${remindersData?.pendingExamsCount ?? 0} evaluaciones por completar`,
            icon: <FiClipboard className="text-gray-800 text-lg" />,
            iconBg: 'bg-gray-100',
            badgeText: String(remindersData?.pendingExamsCount ?? 0),
            badgeColor: 'text-gray-800 border-gray-200 bg-gray-100',
            path: '/club/taekwondo'
        }
    ];

    return (
        <div className="theme-card-luxury p-6">
            <span
                className="pointer-events-none absolute top-0 left-0 h-[2.5px] w-24 bg-gradient-to-r from-[var(--theme-gold)] via-[var(--theme-primary)] to-transparent"
                aria-hidden="true"
            />
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-base font-extrabold text-gray-900 flex items-center gap-2.5">
                    <span className="w-1 h-5 rounded-full bg-[var(--theme-primary)]" />
                    <span>Recordatorios</span>
                </h2>
                <button onClick={() => navigate('/club/payments')} className="text-sm text-[var(--theme-primary)] font-semibold hover:underline transition-colors">
                    Ver todos
                </button>
            </div>

            {isLoading ? (
                <SkeletonList rows={4} className="space-y-3" />
            ) : (
                <div className="space-y-5">
                {reminders.map((item) => (
                    <div key={item.id} onClick={() => navigate(item.path)} className="flex items-center justify-between cursor-pointer hover:bg-gray-50 p-1.5 rounded-xl transition-colors">
                        <div className="flex items-center space-x-4">
                            <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${item.iconBg}`}>
                                {item.icon}
                            </div>
                            <div>
                                <p className="text-sm font-bold text-gray-800">{item.title}</p>
                                <p className="text-xs text-gray-500">{item.subtitle}</p>
                            </div>
                        </div>
                        <div className={`px-3 py-1 rounded-full border text-xs font-semibold ${item.badgeColor}`}>
                            {item.badgeText}
                        </div>
                    </div>
                ))}
                </div>
            )}
        </div>
    );
};
