import React, { useEffect, useState } from 'react';
import { FiCalendar, FiCheckCircle, FiCreditCard, FiAward } from 'react-icons/fi';
import { SkeletonMetricCard } from '../../ui';
import { attendanceService } from '../../../services/attendance.service';
import { paymentsService } from '../../../services/payments.service';
import { membershipsService } from '../../../services/memberships.service';
import { taekwondoService } from '../../../services/taekwondo.service';
import { AttendanceStatus } from '../../../types/attendance.types';
import { PaymentStatus } from '../../../types/payments.types';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

interface ProfileMetricsGridProps {
    studentId?: string;
    attendances?: any[];
    attendancesLoading?: boolean;
}

export const ProfileMetricsGrid: React.FC<ProfileMetricsGridProps> = ({
    studentId,
    attendances,
    attendancesLoading,
}) => {
    const [isLoading, setIsLoading] = useState(true);
    const [attendanceRate, setAttendanceRate] = useState(0);
    const [presentCount, setPresentCount] = useState(0);
    const [totalAttCount, setTotalAttCount] = useState(0);
    const [paymentStatusText, setPaymentStatusText] = useState('Al día');
    const [paymentSubText, setPaymentSubText] = useState('Sin pagos pendientes');
    const [membershipName, setMembershipName] = useState('Sin plan');
    const [membershipSub, setMembershipSub] = useState('Sin membresía activa');
    const [nextExamText, setNextExamText] = useState('Sin programar');
    const [nextExamSub, setNextExamSub] = useState('Sin exámenes pendientes');

    useEffect(() => {
        if (attendances === undefined) return;
        const present = attendances.filter(a => a.status === AttendanceStatus.PRESENT).length;
        setPresentCount(present);
        setTotalAttCount(attendances.length);
        setAttendanceRate(attendances.length > 0 ? Math.round((present / attendances.length) * 100) : 0);
    }, [attendances]);

    useEffect(() => {
        if (!studentId) return;
        setIsLoading(true);

        const requests: Promise<unknown>[] = [
            paymentsService.getByStudent(studentId, 1, 50)
                .then(res => {
                    const list = res.data || [];
                    const late = list.filter(p => p.status === PaymentStatus.LATE);
                    const pending = list.filter(p => p.status === PaymentStatus.PENDING);
                    if (late.length > 0) {
                        setPaymentStatusText('Atrasado');
                        setPaymentSubText(`${late.length} cobro(s) vencido(s)`);
                    } else if (pending.length > 0) {
                        setPaymentStatusText('Pendiente');
                        setPaymentSubText(`${pending.length} cobro(s) por pagar`);
                    } else {
                        setPaymentStatusText('Al día');
                        setPaymentSubText('Sin pagos pendientes');
                    }
                }),
            membershipsService.getStudentMemberships(studentId)
                .then(res => {
                    const active = (res.data || []).find((m: any) => m.status === 'ACTIVO');
                    if (active) {
                        setMembershipName(active.plan?.name || 'Activa');
                        setMembershipSub(active.endDate ? `Vence el ${format(new Date(active.endDate), 'dd/MM/yyyy')}` : 'Activa');
                    }
                }),
            taekwondoService.getExams(studentId)
                .then(res => {
                    const pending = (res.data || []).filter((e: any) => e.status === 'PENDING');
                    if (pending.length > 0) {
                        const next = pending[0];
                        setNextExamText(next.date ? format(new Date(next.date), 'dd MMM yyyy', { locale: es }) : 'Programado');
                        setNextExamSub(next.targetBelt?.name ? `Objetivo: ${next.targetBelt.name}` : 'Pendiente');
                    }
                }),
        ];

        if (attendances === undefined) {
            requests.push(
                attendanceService.getByStudent(studentId, { page: 1, limit: 100 })
                    .then(res => {
                        const list = res.data || [];
                        const present = list.filter(a => a.status === AttendanceStatus.PRESENT).length;
                        setPresentCount(present);
                        setTotalAttCount(list.length);
                        setAttendanceRate(list.length > 0 ? Math.round((present / list.length) * 100) : 0);
                    })
            );
        }

        Promise.allSettled(requests).finally(() => setIsLoading(false));
    }, [studentId]);

    if (isLoading || attendancesLoading) {
        return (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-5">
                {[1, 2, 3, 4].map((i) => (
                    <SkeletonMetricCard key={i} />
                ))}
            </div>
        );
    }

    const cards = [
        {
            title: 'Asistencia',
            value: `${attendanceRate}%`,
            subtitle: `${presentCount} de ${totalAttCount} clases`,
            icon: <FiCalendar className="text-base" />,
            squircleClass: 'theme-squircle-red',
            accentClass: 'from-[var(--theme-primary)] via-[var(--theme-gold)] to-transparent',
            subtitleClass: 'text-gray-500',
        },
        {
            title: 'Estado de pagos',
            value: paymentStatusText,
            subtitle: paymentSubText,
            icon: <FiCheckCircle className="text-base" />,
            squircleClass: 'theme-squircle-gold',
            accentClass: 'from-[var(--theme-gold)] via-[var(--theme-primary)] to-transparent',
            subtitleClass: paymentStatusText === 'Atrasado' ? 'text-[var(--theme-primary)] font-semibold' : 'text-gray-500',
        },
        {
            title: 'Membresía',
            value: membershipName,
            subtitle: membershipSub,
            icon: <FiCreditCard className="text-base" />,
            squircleClass: 'theme-squircle-dark',
            accentClass: 'from-[var(--theme-obsidian)] via-[var(--theme-gold)] to-transparent',
            subtitleClass: 'text-gray-500',
        },
        {
            title: 'Próximo examen',
            value: nextExamText,
            subtitle: nextExamSub,
            icon: <FiAward className="text-base" />,
            squircleClass: 'theme-squircle-red',
            accentClass: 'from-[var(--theme-primary)] via-[var(--theme-gold)] to-transparent',
            subtitleClass: 'text-[var(--theme-primary)] font-semibold',
        },
    ];

    return (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-5">
            {cards.map((card) => (
                <div key={card.title} className="theme-card-luxury p-4 flex flex-col justify-between">
                    <span
                        className={`pointer-events-none absolute top-0 left-0 h-[2.5px] w-20 bg-gradient-to-r ${card.accentClass}`}
                        aria-hidden="true"
                    />
                    <div>
                        <div className="flex items-center gap-2.5 mb-3">
                            <div className={`${card.squircleClass} w-9 h-9 rounded-xl text-white flex items-center justify-center -rotate-3 shrink-0`}>
                                {card.icon}
                            </div>
                            <h3 className="text-xs font-bold text-gray-500 leading-tight">{card.title}</h3>
                        </div>
                        <p className="text-lg font-black text-gray-900 leading-snug">{card.value}</p>
                    </div>
                    <p className={`text-[11px] mt-3 pt-2.5 border-t border-gray-100 leading-snug ${card.subtitleClass}`}>
                        {card.subtitle}
                    </p>
                </div>
            ))}
        </div>
    );
};
