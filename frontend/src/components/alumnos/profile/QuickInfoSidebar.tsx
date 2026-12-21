import React from 'react';
import { FiHash, FiCalendar, FiUser, FiPhone, FiMail, FiMapPin } from 'react-icons/fi';

import type { Student } from '../../../types/students.types';
import { differenceInYears, format } from 'date-fns';
import { es } from 'date-fns/locale';

interface QuickInfoSidebarProps {
    student?: Student | null;
}

export const QuickInfoSidebar: React.FC<QuickInfoSidebarProps> = ({ student }) => {
    if (!student) return null;

    const email = student.email ?? student.user?.email ?? '—';
    const calculatedAge = student.birthDate ? differenceInYears(new Date(), new Date(student.birthDate)) : null;
    const age = calculatedAge !== null ? `${calculatedAge} años` : '—';
    const formattedBirthDate = student.birthDate ? format(new Date(student.birthDate), 'dd/MM/yyyy') : '—';
    const phone = student.phone ?? '—';
    const gender = student.gender ?? '—';
    const address = student.address ?? '—';
    const customId = student.customId ?? '—';

    return (
        <div className="theme-card-luxury p-6 mb-6">
            <span className="pointer-events-none absolute top-0 left-0 h-[2.5px] w-24 bg-gradient-to-r from-[var(--theme-primary)] via-[var(--theme-gold)] to-transparent" aria-hidden="true" />
            <h3 className="text-sm font-extrabold text-gray-900 mb-6 flex items-center gap-2">
                <span className="w-1 h-4 rounded-full bg-[var(--theme-primary)]" />
                <span>Información rápida</span>
            </h3>
            
            <div className="space-y-4">
                <div className="flex justify-between items-start">
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                        <FiHash className="text-[var(--theme-primary)]" />
                        <span>ID de alumno</span>
                    </div>
                    <span className="text-sm font-semibold text-gray-800">{customId}</span>
                </div>
                
                <div className="flex justify-between items-start">
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                        <FiCalendar className="text-[var(--theme-primary)]" />
                        <span>Fecha de nacimiento</span>
                    </div>
                    <span className="text-sm font-semibold text-gray-800">{formattedBirthDate}</span>
                </div>
                
                <div className="flex justify-between items-start">
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                        <FiCalendar className="text-[var(--theme-primary)]" />
                        <span>Edad</span>
                    </div>
                    <span className="text-sm font-semibold text-gray-800">{age}</span>
                </div>
                
                <div className="flex justify-between items-start">
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                        <FiUser className="text-[var(--theme-primary)]" />
                        <span>Género</span>
                    </div>
                    <span className="text-sm font-semibold text-gray-800">{gender}</span>
                </div>
                
                <div className="flex justify-between items-start">
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                        <FiPhone className="text-[var(--theme-primary)]" />
                        <span>Teléfono</span>
                    </div>
                    <span className="text-sm font-semibold text-gray-800">{phone}</span>
                </div>
                
                <div className="flex justify-between items-start">
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                        <FiMail className="text-[var(--theme-primary)]" />
                        <span>Email</span>
                    </div>
                    <span className="text-sm font-semibold text-gray-800 truncate max-w-[120px]" title={email}>{email}</span>
                </div>
                
                <div className="flex justify-between items-start">
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                        <FiMapPin className="text-[var(--theme-primary)] mt-1" />
                        <span>Dirección</span>
                    </div>
                    <span className="text-sm font-semibold text-gray-800 text-right max-w-[120px] break-words">{address}</span>
                </div>
            </div>
        </div>
    );
};
