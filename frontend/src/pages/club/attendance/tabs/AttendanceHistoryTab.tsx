import React, { useEffect, useState, useCallback } from 'react';
import { FiSearch, FiCheck, FiX, FiTrash2, FiRefreshCw, FiCalendar } from 'react-icons/fi';
import { attendanceService } from '../../../../services/attendance.service';
import { AttendanceStatus } from '../../../../types/attendance.types';
import { format, startOfMonth, endOfMonth } from 'date-fns';
import { es } from 'date-fns/locale';
import Swal from 'sweetalert2';
import { SkeletonTableRows } from '../../../../components/ui';
import { useDebounce } from '../../../../hooks/useDebounce';
import { PremiumSelect } from '../../../../components/ui/PremiumSelect';

export const AttendanceHistoryTab: React.FC = () => {
    const [records, setRecords] = useState<any[]>([]);
    const [startDate, setStartDate] = useState(format(startOfMonth(new Date()), 'yyyy-MM-dd'));
    const [endDate, setEndDate] = useState(format(endOfMonth(new Date()), 'yyyy-MM-dd'));
    const [statusFilter, setStatusFilter] = useState<string>('');
    const [search, setSearch] = useState('');
    const debouncedSearch = useDebounce(search, 300);
    const [isLoading, setIsLoading] = useState(true);

    const fetchHistory = useCallback(async () => {
        setIsLoading(true);
        try {
            const res = await attendanceService.getClubAttendance({
                startDate: startDate || undefined,
                endDate: endDate || undefined,
                status: statusFilter || undefined,
                search: debouncedSearch || undefined,
                page: 1,
                limit: 100,
            });
            setRecords(res.data || []);
        } catch (error) {
            console.error('Error fetching attendance history:', error);
        } finally {
            setIsLoading(false);
        }
    }, [startDate, endDate, statusFilter, debouncedSearch]);

    useEffect(() => {
        fetchHistory();
    }, [fetchHistory]);

    const handleToggleStatus = async (record: any) => {
        const nextStatus = record.status === AttendanceStatus.PRESENT
            ? AttendanceStatus.ABSENT
            : AttendanceStatus.PRESENT;
        try {
            await attendanceService.updateStatus(record.id, nextStatus);
            fetchHistory();
        } catch {
            Swal.fire('Error', 'No se pudo actualizar el estado', 'error');
        }
    };

    const handleDelete = async (id: string) => {
        const confirm = await Swal.fire({
            title: '¿Eliminar registro?',
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#ef4444',
            confirmButtonText: 'Eliminar',
            cancelButtonText: 'Cancelar',
        });
        if (!confirm.isConfirmed) return;
        try {
            await attendanceService.remove(id);
            fetchHistory();
        } catch {
            Swal.fire('Error', 'No se pudo eliminar el registro', 'error');
        }
    };

    return (
        <div className="theme-card-luxury overflow-hidden flex flex-col h-full min-h-[600px] relative">
            <span className="pointer-events-none absolute top-0 left-0 h-[2.5px] w-32 bg-gradient-to-r from-[var(--theme-primary)] via-[var(--theme-gold)] to-transparent z-20" aria-hidden="true" />
            {/* Header / Filters */}
            <div className="p-6 border-b border-gray-100 bg-gray-50/40 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-lg font-extrabold text-gray-900 flex items-center gap-2">
                        <span className="w-1 h-5 rounded-full bg-[var(--theme-primary)]" />
                        <span>Historial de Asistencia</span>
                    </h3>
                    <span className="text-xs font-bold text-gray-600 bg-white border border-gray-200/80 px-3 py-1 rounded-full shadow-sm">
                        {records.length} registro{records.length === 1 ? '' : 's'}
                    </span>
                </div>
                <div className="flex flex-wrap justify-between items-center gap-4">
                <div className="flex flex-wrap gap-3 w-full lg:w-auto">
                    <div className="flex items-center gap-2 px-3 py-2 bg-white border border-gray-200 rounded-xl shadow-sm">
                        <span className="text-[10px] font-bold text-gray-400 uppercase">Desde</span>
                        <input
                            type="date"
                            value={startDate}
                            onChange={(e) => setStartDate(e.target.value)}
                            className="text-sm font-semibold text-gray-700 border-none outline-none bg-transparent"
                        />
                    </div>
                    <div className="flex items-center gap-2 px-3 py-2 bg-white border border-gray-200 rounded-xl shadow-sm">
                        <span className="text-[10px] font-bold text-gray-400 uppercase">Hasta</span>
                        <input
                            type="date"
                            value={endDate}
                            onChange={(e) => setEndDate(e.target.value)}
                            className="text-sm font-semibold text-gray-700 border-none outline-none bg-transparent"
                        />
                    </div>

                    <PremiumSelect
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                        className="px-4 py-2 bg-white border border-gray-200 rounded-xl text-sm font-semibold text-gray-700 shadow-sm outline-none"
                    >
                        <option value="">Todos los estados</option>
                        <option value={AttendanceStatus.PRESENT}>Presentes</option>
                        <option value={AttendanceStatus.ABSENT}>Ausentes</option>
                    </PremiumSelect>
                </div>

                <div className="flex gap-3 w-full lg:w-auto relative">
                    <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input
                        type="text"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Buscar alumno..."
                        className="w-full lg:w-64 pl-9 pr-4 py-2 bg-white border border-gray-200 rounded-xl text-sm outline-none focus:border-[var(--theme-primary)] shadow-sm transition-colors"
                    />
                </div>
                </div>
            </div>

            {/* Table */}
            <div className="flex-1 overflow-auto">
                <table className="w-full text-left border-collapse min-w-[800px]">
                    <thead className="bg-white sticky top-0 z-10 shadow-sm">
                        <tr className="border-b border-gray-100 text-[11px] uppercase tracking-wider text-gray-400 font-bold">
                            <th className="p-4 pl-6">Fecha</th>
                            <th className="p-4">Alumno</th>
                            <th className="p-4">Cinturón</th>
                            <th className="p-4 text-center">Estado</th>
                            <th className="p-4 text-center">Puntos</th>
                            <th className="p-4 pr-6 text-right">Acciones</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50 text-sm">
                        {isLoading ? (
                            <SkeletonTableRows rows={5} columns={6} />
                        ) : records.length === 0 ? (
                            <tr>
                                <td colSpan={6} className="py-16 text-center">
                                    <div className="theme-squircle-gold w-12 h-12 rounded-xl text-gray-950 flex items-center justify-center mx-auto mb-3 -rotate-3">
                                        <FiCalendar className="text-xl" />
                                    </div>
                                    <p className="text-sm font-bold text-gray-700">No hay registros en este rango de fechas</p>
                                    <p className="text-xs text-gray-400 mt-1">Prueba cambiando las fechas o el filtro de estado.</p>
                                </td>
                            </tr>
                        ) : (
                            records.map(record => {
                                const name = record.student?.user
                                    ? `${record.student.user.firstName} ${record.student.user.lastName}`
                                    : 'Alumno';
                                const dateStr = String(record.date).split('T')[0];
                                return (
                                    <tr key={record.id} className="hover:bg-gray-50/50 transition-colors group">
                                        <td className="p-4 pl-6 font-semibold text-gray-600">
                                            {format(new Date(`${dateStr}T12:00:00`), 'dd MMM yyyy', { locale: es })}
                                        </td>
                                        <td className="p-4">
                                            <div className="flex items-center gap-3">
                                                <img
                                                    src={`https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&size=32`}
                                                    alt="avatar"
                                                    className="w-8 h-8 rounded-full border border-gray-100"
                                                />
                                                <p className="font-bold text-gray-800">{name}</p>
                                            </div>
                                        </td>
                                        <td className="p-4 text-gray-600 font-medium">{record.student?.beltLevel || 'Blanco'}</td>
                                        <td className="p-4 text-center">
                                            {record.status === AttendanceStatus.PRESENT ? (
                                                <span className="inline-flex items-center gap-1 text-xs font-bold text-green-600 bg-green-50 px-2.5 py-1 rounded-full border border-green-100">
                                                    <FiCheck /> Presente
                                                </span>
                                            ) : (
                                                <span className="inline-flex items-center gap-1 text-xs font-bold text-red-600 bg-red-50 px-2.5 py-1 rounded-full border border-red-100">
                                                    <FiX /> Ausente
                                                </span>
                                            )}
                                        </td>
                                        <td className="p-4 text-center font-medium text-gray-700">+{record.pointsEarned ?? 0}</td>
                                        <td className="p-4 pr-6 text-right">
                                            <div className="inline-flex items-center gap-2">
                                                <button
                                                    onClick={() => handleToggleStatus(record)}
                                                    className="p-1.5 text-gray-400 hover:text-[var(--theme-primary)] hover:bg-red-50 rounded-lg transition-colors"
                                                    title="Cambiar estado"
                                                >
                                                    <FiRefreshCw />
                                                </button>
                                                <button
                                                    onClick={() => handleDelete(record.id)}
                                                    className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                                                    title="Eliminar"
                                                >
                                                    <FiTrash2 />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};
