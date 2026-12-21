import React, { useEffect, useState, useCallback } from 'react';
import { FiSearch, FiCheck, FiX, FiSave } from 'react-icons/fi';
import { studentsService } from '../../../../services/students.service';
import { classesService, type ClassGroup } from '../../../../services/classes.service';
import { attendanceService } from '../../../../services/attendance.service';
import { AttendanceStatus } from '../../../../types/attendance.types';
import { format } from 'date-fns';
import Swal from 'sweetalert2';
import { SkeletonTableRows, BeltIcon } from '../../../../components/ui';
import { useDebounce } from '../../../../hooks/useDebounce';
import { PremiumSelect } from '../../../../components/ui/PremiumSelect';

interface Props {
    selectedDate?: string;
}

export const AttendanceRegisterTab: React.FC<Props> = ({ selectedDate }) => {
    const [date, setDate] = useState(selectedDate || format(new Date(), 'yyyy-MM-dd'));
    const [classes, setClasses] = useState<ClassGroup[]>([]);
    const [selectedClassId, setSelectedClassId] = useState<string>('');
    const [search, setSearch] = useState('');
    const debouncedSearch = useDebounce(search, 300);
    const [students, setStudents] = useState<any[]>([]);
    const [statuses, setStatuses] = useState<Record<string, AttendanceStatus>>({});
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);

    useEffect(() => {
        if (selectedDate) setDate(selectedDate);
    }, [selectedDate]);

    useEffect(() => {
        classesService.getAll()
            .then(res => setClasses(res.data || []))
            .catch(() => {});
    }, []);

    const fetchStudentsAndAttendance = useCallback(async () => {
        setIsLoading(true);
        try {
            const [stuList, attRes] = await Promise.all([
                selectedClassId
                    ? classesService.getById(selectedClassId).then((cls: any) => {
                        const enrolled = (cls?.students || []).map((enr: any) => enr.student || enr).filter(Boolean);
                        if (!debouncedSearch.trim()) return enrolled;
                        const q = debouncedSearch.trim().toLowerCase();
                        return enrolled.filter((s: any) => {
                            const name = `${s.firstName ?? s.user?.firstName ?? ''} ${s.lastName ?? s.user?.lastName ?? ''}`.toLowerCase();
                            return name.includes(q);
                        });
                    })
                    : studentsService.getAll({ page: 1, limit: 100, search: debouncedSearch || undefined }).then((r) => r.data || []),
                attendanceService.getClubAttendance({ date, page: 1, limit: 200 }),
            ]);
            setStudents(stuList);

            const existingMap: Record<string, AttendanceStatus> = {};
            (attRes.data || []).forEach((a: any) => {
                existingMap[a.studentId] = a.status;
            });
            setStatuses(existingMap);
        } catch (error) {
            console.error('Error loading register list:', error);
        } finally {
            setIsLoading(false);
        }
    }, [date, debouncedSearch, selectedClassId]);

    useEffect(() => {
        fetchStudentsAndAttendance();
    }, [fetchStudentsAndAttendance]);

    const toggleStatus = (studentId: string, status: AttendanceStatus) => {
        setStatuses(prev => ({ ...prev, [studentId]: status }));
    };

    const handleMarkAllPresent = () => {
        const next: Record<string, AttendanceStatus> = { ...statuses };
        students.forEach(s => {
            next[s.id] = AttendanceStatus.PRESENT;
        });
        setStatuses(next);
    };

    const handleSaveBatch = async () => {
        const presentIds = Object.entries(statuses)
            .filter(([, st]) => st === AttendanceStatus.PRESENT)
            .map(([id]) => id);
        const absentIds = Object.entries(statuses)
            .filter(([, st]) => st === AttendanceStatus.ABSENT)
            .map(([id]) => id);

        if (presentIds.length === 0 && absentIds.length === 0) {
            Swal.fire('Atención', 'Marca al menos un alumno antes de guardar.', 'info');
            return;
        }

        setIsSaving(true);
        try {
            if (presentIds.length > 0) {
                await attendanceService.registerBatch(date, presentIds, AttendanceStatus.PRESENT);
            }
            if (absentIds.length > 0) {
                await attendanceService.registerBatch(date, absentIds, AttendanceStatus.ABSENT);
            }
            Swal.fire({ icon: 'success', title: 'Asistencia guardada', timer: 1400, showConfirmButton: false });
            fetchStudentsAndAttendance();
        } catch (error: any) {
            Swal.fire('Error', error?.response?.data?.message || 'Error al guardar asistencia', 'error');
        } finally {
            setIsSaving(false);
        }
    };

    const presentCount = students.filter(s => statuses[s.id] === AttendanceStatus.PRESENT).length;
    const absentCount = students.filter(s => statuses[s.id] === AttendanceStatus.ABSENT).length;
    const unmarkedCount = Math.max(0, students.length - presentCount - absentCount);

    return (
        <div className="theme-card-luxury overflow-hidden flex flex-col h-full min-h-[600px] relative">
            <span className="pointer-events-none absolute top-0 left-0 h-[2.5px] w-32 bg-gradient-to-r from-[var(--theme-primary)] via-[var(--theme-gold)] to-transparent z-20" aria-hidden="true" />
            {/* Header & Summary + Filters Bar */}
            <div className="p-6 border-b border-gray-100 bg-gray-50/40 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <h3 className="text-lg font-extrabold text-gray-900 flex items-center gap-2">
                        <span className="w-1 h-5 rounded-full bg-[var(--theme-primary)]" />
                        <span>Registro de Asistencia</span>
                    </h3>
                    <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
                        <span className="px-2.5 py-1 rounded-full bg-white border border-gray-200 text-gray-700 shadow-sm">
                            {students.length} alumnos
                        </span>
                        <span className="px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700">
                            {presentCount} presentes
                        </span>
                        <span className="px-2.5 py-1 rounded-full bg-red-50 border border-red-200 text-[var(--theme-primary)]">
                            {absentCount} ausentes
                        </span>
                        {unmarkedCount > 0 && (
                            <span className="px-2.5 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-800">
                                {unmarkedCount} sin marcar
                            </span>
                        )}
                    </div>
                </div>
                <div className="flex flex-wrap gap-4 items-end">
                <div className="w-full sm:w-48">
                    <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1.5 ml-1">Fecha</label>
                    <input
                        type="date"
                        value={date}
                        onChange={(e) => setDate(e.target.value)}
                        className="w-full px-4 py-2 bg-white border border-gray-200 rounded-xl text-sm font-semibold text-gray-700 focus:outline-none focus:border-[var(--theme-primary)] shadow-sm"
                    />
                </div>
                <div className="w-full sm:w-52">
                    <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1.5 ml-1">Clase</label>
                    <PremiumSelect
                        value={selectedClassId}
                        onChange={(e) => setSelectedClassId(e.target.value)}
                        className="w-full px-4 py-2 bg-white border border-gray-200 rounded-xl text-sm font-semibold text-gray-700 focus:outline-none focus:border-[var(--theme-primary)] shadow-sm"
                    >
                        <option value="">Todos los alumnos</option>
                        {classes.map(c => (
                            <option key={c.id} value={c.id}>{c.name}</option>
                        ))}
                    </PremiumSelect>
                </div>

                <div className="relative w-full sm:w-64">
                    <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input
                        type="text"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Buscar alumno..."
                        className="w-full pl-9 pr-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-[var(--theme-primary)] transition-colors shadow-sm"
                    />
                </div>

                <div className="ml-auto flex items-center gap-2">
                    <button
                        onClick={handleMarkAllPresent}
                        className="px-4 py-2.5 bg-white border border-gray-200 hover:border-[var(--theme-gold)]/70 hover:bg-amber-50/30 text-gray-700 rounded-xl text-xs font-bold shadow-sm transition-all"
                    >
                        Todos Presentes
                    </button>
                    <button
                        onClick={handleSaveBatch}
                        disabled={isSaving}
                        className="px-5 py-2.5 bg-gradient-to-r from-[var(--theme-primary)] to-[var(--theme-primary-dark)] hover:brightness-110 text-white rounded-xl text-xs font-bold shadow-md shadow-red-600/20 flex items-center gap-2 disabled:opacity-60 transition-all"
                    >
                        <FiSave />
                        <span>{isSaving ? 'Guardando...' : 'Guardar Asistencia'}</span>
                    </button>
                </div>
                </div>
            </div>

            {/* List */}
            <div className="flex-1 overflow-auto">
                <table className="w-full text-left border-collapse min-w-[700px]">
                    <thead className="bg-white sticky top-0 z-10 shadow-sm">
                        <tr className="border-b border-gray-100 text-[11px] uppercase tracking-wider text-gray-400 font-bold">
                            <th className="p-4 pl-6">Alumno</th>
                            <th className="p-4">Cinturón</th>
                            <th className="p-4 text-center">Estado</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50 text-sm">
                        {isLoading ? (
                            <SkeletonTableRows rows={5} columns={3} />
                        ) : students.length === 0 ? (
                            <tr>
                                <td colSpan={3} className="p-8 text-center text-gray-400">No se encontraron alumnos.</td>
                            </tr>
                        ) : (
                            students.map(student => {
                                const name = student.user ? `${student.user.firstName} ${student.user.lastName}` : (student.firstName || 'Alumno');
                                const initial = name.trim().charAt(0).toUpperCase() || 'A';
                                const current = statuses[student.id];
                                return (
                                    <tr key={student.id} className="hover:bg-gray-50/50 transition-colors">
                                        <td className="p-4 pl-6">
                                            <div className="flex items-center gap-3">
                                                <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[var(--theme-primary)] to-[var(--theme-primary-dark)] text-white font-extrabold text-xs flex items-center justify-center shrink-0 shadow-sm">
                                                    {initial}
                                                </div>
                                                <p className="font-bold text-gray-800 capitalize">{name}</p>
                                            </div>
                                        </td>
                                        <td className="p-4">
                                            <span className="inline-flex items-center gap-2 px-2.5 py-1 rounded-lg text-[11px] font-bold border border-gray-200 bg-gray-50/80 text-gray-700 capitalize">
                                                <BeltIcon color={student.beltLevel || 'Blanco'} className="w-5 h-2" />
                                                <span>{student.beltLevel || 'Blanco'}</span>
                                            </span>
                                        </td>
                                        <td className="p-4 text-center">
                                            <div className="inline-flex bg-white p-1 rounded-xl border border-gray-200/80 shadow-sm gap-1">
                                                <button
                                                    onClick={() => toggleStatus(student.id, AttendanceStatus.PRESENT)}
                                                    className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1 transition-all ${
                                                        current === AttendanceStatus.PRESENT
                                                            ? 'bg-emerald-600 text-white shadow-sm'
                                                            : 'text-gray-500 hover:text-gray-800 hover:bg-gray-50'
                                                    }`}
                                                >
                                                    <FiCheck /> Presente
                                                </button>
                                                <button
                                                    onClick={() => toggleStatus(student.id, AttendanceStatus.ABSENT)}
                                                    className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1 transition-all ${
                                                        current === AttendanceStatus.ABSENT
                                                            ? 'bg-gradient-to-r from-[var(--theme-primary)] to-[var(--theme-primary-dark)] text-white shadow-sm'
                                                            : 'text-gray-500 hover:text-gray-800 hover:bg-gray-50'
                                                    }`}
                                                >
                                                    <FiX /> Ausente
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
