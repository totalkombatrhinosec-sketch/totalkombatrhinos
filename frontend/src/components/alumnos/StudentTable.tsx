import React from 'react';
import { FiEye, FiUser } from 'react-icons/fi';
import { FaWhatsapp } from 'react-icons/fa';
import { formatDisplayEmail, toEcuadorWhatsAppNumber } from '../../utils/formatters';
import { Link } from 'react-router-dom';
import { differenceInYears } from 'date-fns';
import Swal from 'sweetalert2';
import { StudentStatus, type Student } from '../../types/students.types';
import { BeltIcon, StudentStatusBadge } from '../ui';
import { studentsService } from '../../services/students.service';
import { useAuthStore } from '../../store/auth.store';

interface Pagination {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
}

interface StudentTableProps {
    students: Student[];
    isLoading: boolean;
    pagination: Pagination;
    onPageChange: (page: number) => void;
    onRefresh?: () => void;
}

const BELT_COLORS: Record<string, string> = {
    blanco: 'bg-white border border-gray-300',
    amarillo: 'bg-yellow-400',
    naranja: 'bg-orange-500',
    verde: 'bg-green-600',
    azul: 'bg-blue-600',
    rojo: 'bg-red-600',
    negro: 'bg-gray-900',
};

export const StudentTable: React.FC<StudentTableProps> = ({
    students,
    isLoading,
    pagination,
    onPageChange,
    onRefresh,
}) => {
    const { total, page, totalPages } = pagination;
    const { user } = useAuthStore();
    const canChangeStatus = user?.role === 'CLUB_OWNER' || user?.role === 'CLUB_ADMIN';

    const handleToggleStatus = async (student: Student) => {
        if (!canChangeStatus) return;
        const fullName = `${student.firstName ?? student.user?.firstName ?? ''} ${student.lastName ?? student.user?.lastName ?? ''}`.trim();
        const isActive = student.status === StudentStatus.ACTIVE;
        const nextStatus = isActive ? StudentStatus.INACTIVE : StudentStatus.ACTIVE;

        const confirm = await Swal.fire({
            title: isActive ? '¿Desactivar alumno?' : '¿Reactivar alumno?',
            text: isActive
                ? `${fullName} pasará a estado Inactivo.`
                : `${fullName} volverá a estado Activo.`,
            icon: 'question',
            showCancelButton: true,
            confirmButtonText: isActive ? 'Sí, desactivar' : 'Sí, reactivar',
            cancelButtonText: 'Cancelar',
            confirmButtonColor: isActive ? '#374151' : '#059669',
        });
        if (!confirm.isConfirmed) return;

        try {
            await studentsService.changeStatus(student.id, nextStatus);
            Swal.fire({
                icon: 'success',
                title: isActive ? 'Alumno desactivado' : 'Alumno reactivado',
                timer: 1300,
                showConfirmButton: false,
            });
            onRefresh?.();
        } catch (error: any) {
            Swal.fire('Error', error?.response?.data?.message || 'No se pudo cambiar el estado.', 'error');
        }
    };

    return (
        <div className="theme-card-luxury flex flex-col">
            <span
                className="pointer-events-none absolute top-0 left-0 h-[2.5px] w-28 bg-gradient-to-r from-[var(--theme-primary)] via-[var(--theme-gold)] to-transparent"
                aria-hidden="true"
            />
            <div className="px-5 py-4 border-b border-gray-100 flex flex-wrap justify-between items-center gap-3 bg-white">
                <h2 className="text-sm font-extrabold text-gray-900 flex items-center gap-2.5">
                    <span className="w-1 h-4 rounded-full bg-[var(--theme-primary)]" />
                    <span>Total {total} alumnos</span>
                </h2>
            </div>

            <div className="overflow-x-auto flex-1">
                <table className="w-full text-left border-collapse">
                    <thead>
                        <tr className="bg-white border-b border-gray-100 text-[10px] uppercase tracking-wider text-gray-500">
                            <th className="p-4 font-semibold">Alumno</th>
                            <th className="p-4 font-semibold">Cinturón</th>
                            <th className="p-4 font-semibold text-center">Edad</th>
                            <th className="p-4 font-semibold">Estado</th>
                            <th className="p-4 font-semibold text-center">Acciones</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                        {isLoading ? (
                            Array.from({ length: 6 }).map((_, i) => (
                                <tr key={i} className="animate-pulse">
                                    <td className="p-4">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 rounded-full bg-gray-100" />
                                            <div className="space-y-1.5">
                                                <div className="w-32 h-3 bg-gray-100 rounded" />
                                                <div className="w-24 h-2.5 bg-gray-100 rounded" />
                                            </div>
                                        </div>
                                    </td>
                                    <td className="p-4"><div className="w-20 h-3 bg-gray-100 rounded" /></td>
                                    <td className="p-4 text-center"><div className="w-6 h-3 bg-gray-100 rounded mx-auto" /></td>
                                    <td className="p-4"><div className="w-14 h-5 bg-gray-100 rounded-full" /></td>
                                    <td className="p-4 text-center"><div className="w-6 h-6 bg-gray-100 rounded mx-auto" /></td>
                                </tr>
                            ))
                        ) : students.length === 0 ? (
                            <tr>
                                <td colSpan={5} className="py-20 text-center">
                                    <FiUser className="text-4xl text-gray-200 mx-auto mb-3" />
                                    <p className="font-semibold text-gray-500">No se encontraron alumnos</p>
                                    <p className="text-xs text-gray-400 mt-1">Intenta con otros filtros o agrega un nuevo alumno.</p>
                                </td>
                            </tr>
                        ) : (
                            students.map(student => {
                                const beltKey = (student.beltLevel || 'blanco').toLowerCase();
                                const beltColor = BELT_COLORS[beltKey] || 'bg-gray-200';
                                const fullName = `${student.firstName ?? student.user?.firstName ?? ''} ${student.lastName ?? student.user?.lastName ?? ''}`.trim();
                                const email = formatDisplayEmail(student.email ?? student.user?.email);
                                const calculatedAge = student.birthDate ? differenceInYears(new Date(), new Date(student.birthDate)) : null;
                                const age = calculatedAge !== null ? `${calculatedAge} años` : '—';

                                return (
                                    <tr key={student.id} className="hover:bg-red-50/20 transition-colors">
                                        <td className="p-4">
                                            <div className="flex items-center gap-3">
                                                {student.user?.profileImage ? (
                                                    <img
                                                        src={student.user.profileImage}
                                                        alt={fullName}
                                                        className="w-10 h-10 rounded-full border border-gray-200 object-cover"
                                                    />
                                                ) : (
                                                    <div className="theme-squircle-red w-10 h-10 rounded-xl flex items-center justify-center text-white font-extrabold text-sm shrink-0">
                                                        {fullName.charAt(0).toUpperCase()}
                                                    </div>
                                                )}
                                                <div>
                                                    <p className="text-sm font-bold text-gray-800">{fullName}</p>
                                                    <p className="text-xs text-gray-500">{email}</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="p-4">
                                            <div className="flex items-center gap-2.5">
                                                <BeltIcon color={student.beltLevel || 'blanco'} className="w-7 h-2.5 shrink-0 drop-shadow-sm" />
                                                <p className="text-sm font-semibold text-gray-800 capitalize">{student.beltLevel || 'Blanco'}</p>
                                            </div>
                                        </td>
                                        <td className="p-4 text-center text-sm font-medium text-gray-700">{age}</td>
                                        <td className="p-4">
                                            {canChangeStatus ? (
                                                <button
                                                    type="button"
                                                    onClick={() => handleToggleStatus(student)}
                                                    title={student.status === StudentStatus.ACTIVE ? 'Clic para desactivar' : 'Clic para reactivar'}
                                                    className="cursor-pointer transition-transform hover:scale-105 focus:outline-none"
                                                >
                                                    <StudentStatusBadge status={student.status} />
                                                </button>
                                            ) : (
                                                <StudentStatusBadge status={student.status} />
                                            )}
                                        </td>
                                        <td className="p-4 text-center">
                                            <div className="inline-flex items-center justify-center gap-2">
                                                {(() => {
                                                    const waPhone = toEcuadorWhatsAppNumber(student.phone);
                                                    return waPhone ? (
                                                        <a
                                                            href={`https://wa.me/${waPhone}`}
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                            title={`Abrir WhatsApp (${student.phone})`}
                                                            aria-label={`Enviar WhatsApp a ${fullName}`}
                                                            className="inline-flex items-center justify-center w-8 h-8 rounded-xl bg-gradient-to-b from-[#065f46] to-[#022c22] border border-[#10b981]/55 text-white hover:text-white hover:from-[#047857] hover:to-[#064e3b] hover:border-[#34d399] hover:-translate-y-0.5 transition-all shadow-[0_2px_10px_rgba(16,185,129,0.25)]"
                                                        >
                                                            <FaWhatsapp className="text-base text-white" />
                                                        </a>
                                                    ) : (
                                                        <span
                                                            title="Sin teléfono registrado"
                                                            aria-label="Sin teléfono registrado"
                                                            className="inline-flex items-center justify-center w-8 h-8 rounded-xl bg-gray-50 border border-gray-200 text-gray-300 cursor-not-allowed"
                                                        >
                                                            <FaWhatsapp className="text-base" />
                                                        </span>
                                                    );
                                                })()}
                                                <Link
                                                    to={`/club/students/${student.id}`}
                                                    title="Ver perfil del alumno"
                                                    className="group/btn inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-gradient-to-b from-[#1a161b] to-[#0b0a0e] border border-[#d49a2a]/45 text-xs font-bold text-white hover:from-[#262028] hover:to-[#131118] hover:border-[#f5c451] hover:-translate-y-0.5 transition-all shadow-sm hover:shadow-[0_4px_14px_rgba(212,154,42,0.28)]"
                                                >
                                                    <FiEye className="text-sm text-[#f5c451] group-hover/btn:text-[#ffd875] transition-colors" />
                                                    <span>Ver</span>
                                                </Link>
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })
                        )}
                    </tbody>
                </table>
            </div>

            {/* Pagination */}
            <div className="p-4 border-t border-gray-100 flex items-center justify-between bg-white text-sm">
                <span className="text-gray-500">
                    Mostrando {students.length} de {total} alumnos
                </span>
                <div className="flex items-center gap-1">
                    <button
                        onClick={() => onPageChange(page - 1)}
                        disabled={page <= 1}
                        className="w-8 h-8 flex items-center justify-center rounded-lg border border-gray-200 text-gray-400 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                        &lt;
                    </button>
                    {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => i + 1).map(p => (
                        <button
                            key={p}
                            onClick={() => onPageChange(p)}
                            className={`w-8 h-8 flex items-center justify-center rounded-lg font-semibold transition-colors ${
                                p === page
                                    ? 'bg-[var(--theme-primary)] text-white shadow-sm'
                                    : 'hover:bg-gray-50 text-gray-600'
                            }`}
                        >
                            {p}
                        </button>
                    ))}
                    <button
                        onClick={() => onPageChange(page + 1)}
                        disabled={page >= totalPages}
                        className="w-8 h-8 flex items-center justify-center rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                        &gt;
                    </button>
                </div>
            </div>
        </div>
    );
};
