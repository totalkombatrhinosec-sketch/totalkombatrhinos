import React from 'react';
import { FiCalendar, FiPhone, FiMail, FiUser, FiMapPin, FiUsers, FiClock } from 'react-icons/fi';

import type { Student } from '../../../types/students.types';
import { differenceInYears, format } from 'date-fns';

interface StudentHeaderInfoProps {
    student?: Student | null;
    classes?: any[];
}

export const StudentHeaderInfo: React.FC<StudentHeaderInfoProps> = ({ student, classes = [] }) => {
    if (!student) return null;

    const fullName = `${student.firstName ?? student.user?.firstName ?? ''} ${student.lastName ?? student.user?.lastName ?? ''}`.trim();
    const email = student.email ?? student.user?.email ?? '—';
    const phone = student.phone ?? '—';
    const gender = student.gender ?? '—';
    const rawAddress = student.address?.trim();
    const address = rawAddress ? rawAddress.charAt(0).toUpperCase() + rawAddress.slice(1) : '—';
    const customId = student.customId ?? '—';
    
    const getLocalDate = (dateString: string | Date) => {
        return new Date(dateString.toString().split('T')[0].replace(/-/g, '/'));
    };

    const calculatedAge = student.birthDate ? differenceInYears(new Date(), getLocalDate(student.birthDate)) : null;
    const age = calculatedAge !== null ? `${calculatedAge} años` : '—';
    const formattedBirthDate = student.birthDate ? format(getLocalDate(student.birthDate), 'dd/MM/yyyy') : '—';

    // Join date
    const formattedJoinDate = student.joinDate ? format(getLocalDate(student.joinDate), 'dd/MM/yyyy') : '—';

    let joinTimeStr = '—';
    if (student.createdAt) {
        const dateObj = new Date(student.createdAt);
        const correctedTime = new Date(dateObj.getTime() - (dateObj.getTimezoneOffset() * 60000));
        joinTimeStr = format(correctedTime, 'HH:mm');
    }

    const groupName = classes.length > 0 ? classes[0].classGroup?.name || 'Grupo asignado' : 'Sin grupo';
    const groupSub = classes.length > 1
        ? `+${classes.length - 1} grupo${classes.length > 2 ? 's' : ''} más`
        : classes.length === 1
            ? classes[0].classGroup?.instructorName || 'Clase asignada'
            : 'Sin clases asignadas';

    const personalItems = [
        {
            label: 'Edad',
            value: age,
            sub: formattedBirthDate,
            icon: <FiCalendar className="text-xs" />,
            badgeClass: 'theme-squircle-red',
        },
        {
            label: 'Género',
            value: gender,
            icon: <FiUser className="text-xs" />,
            badgeClass: 'theme-squircle-gold',
        },
        {
            label: 'Teléfono',
            value: phone,
            icon: <FiPhone className="text-xs" />,
            badgeClass: 'theme-squircle-dark',
        },
        {
            label: 'Email',
            value: email,
            icon: <FiMail className="text-xs" />,
            badgeClass: 'theme-squircle-red',
        },
    ];

    const clubItems = [
        {
            label: 'Dirección',
            value: address,
            icon: <FiMapPin className="text-xs" />,
            badgeClass: 'theme-squircle-dark',
            colSpan: 'lg:col-span-2',
        },
        {
            label: 'Grupo asignado',
            value: groupName,
            sub: groupSub,
            icon: <FiUsers className="text-xs" />,
            badgeClass: 'theme-squircle-red',
        },
        {
            label: 'Fecha de ingreso',
            value: formattedJoinDate,
            sub: joinTimeStr !== '—' ? `A las ${joinTimeStr}` : undefined,
            icon: <FiClock className="text-xs" />,
            badgeClass: 'theme-squircle-gold',
        },
    ];

    return (
        <div className="theme-card-luxury p-5 mb-6">
            <span
                className="pointer-events-none absolute top-0 left-0 h-[2.5px] w-28 bg-gradient-to-r from-[var(--theme-primary)] via-[var(--theme-gold)] to-transparent"
                aria-hidden="true"
            />

            {/* Header */}
            <div className="flex items-center justify-between gap-3 mb-4 pb-3 border-b border-gray-100">
                <h2 className="text-sm font-extrabold text-gray-900 flex items-center gap-2 tracking-tight">
                    <span className="w-1 h-4 rounded-full bg-[var(--theme-primary)]" />
                    <span>Ficha del Alumno</span>
                </h2>
                <span className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider">
                    Datos personales y club
                </span>
            </div>

            <div className="flex-1 flex flex-col justify-center">
                {/* Nivel 1: Datos Personales y Contacto */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pb-4 border-b border-gray-100">
                    {personalItems.map((item) => (
                        <div key={item.label} className="flex items-start gap-3 min-w-0">
                            <div className={`${item.badgeClass} w-8 h-8 rounded-xl text-white flex items-center justify-center shrink-0 mt-0.5`}>
                                {item.icon}
                            </div>
                            <div className="min-w-0 flex-1">
                                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{item.label}</p>
                                <p className="text-sm font-extrabold text-gray-900 truncate mt-0.5" title={item.value}>
                                    {item.value}
                                </p>
                                {item.sub && (
                                    <p className="text-[11px] text-gray-500 font-medium truncate">{item.sub}</p>
                                )}
                            </div>
                        </div>
                    ))}
                </div>

                {/* Nivel 2: Ubicación y Asignación del Club */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-4">
                    {clubItems.map((item) => (
                        <div key={item.label} className={`flex items-start gap-3 min-w-0 ${item.colSpan || ''}`}>
                            <div className={`${item.badgeClass} w-8 h-8 rounded-xl text-white flex items-center justify-center shrink-0 mt-0.5`}>
                                {item.icon}
                            </div>
                            <div className="min-w-0 flex-1">
                                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{item.label}</p>
                                <p className="text-sm font-extrabold text-gray-900 truncate mt-0.5" title={item.value}>
                                    {item.value}
                                </p>
                                {item.sub && (
                                    <p className="text-[11px] text-gray-500 font-medium truncate">{item.sub}</p>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};
