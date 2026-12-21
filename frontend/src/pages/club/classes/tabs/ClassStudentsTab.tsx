import React, { useEffect, useState } from 'react';
import { FiUserPlus, FiTrash2, FiSearch } from 'react-icons/fi';
import type { ClassGroup } from '../../../../services/classes.service';
import { studentsService } from '../../../../services/students.service';
import Swal from 'sweetalert2';
import { PremiumSelect } from '../../../../components/ui/PremiumSelect';

interface Props {
    classData?: ClassGroup | null;
    onRefresh?: () => void;
}

export const ClassStudentsTab: React.FC<Props> = ({ classData, onRefresh }) => {
    const [search, setSearch] = useState('');
    const [allStudents, setAllStudents] = useState<any[]>([]);
    const [selectedStudentId, setSelectedStudentId] = useState('');
    const [isAssigning, setIsAssigning] = useState(false);

    useEffect(() => {
        studentsService.getAll({ page: 1, limit: 100 })
            .then(res => setAllStudents(res.data || []))
            .catch(() => {});
    }, []);

    const enrolled = classData?.enrolledStudents || [];
    const filtered = enrolled.filter((item: any) => {
        const name = item.student?.user ? `${item.student.user.firstName} ${item.student.user.lastName}` : '';
        return name.toLowerCase().includes(search.toLowerCase());
    });

    const handleAssign = async () => {
        if (!classData?.id || !selectedStudentId) return;
        setIsAssigning(true);
        try {
            await studentsService.assignClass(selectedStudentId, classData.id);
            setSelectedStudentId('');
            Swal.fire({ icon: 'success', title: 'Alumno inscrito', timer: 1200, showConfirmButton: false });
            if (onRefresh) onRefresh();
        } catch (err: any) {
            Swal.fire('Error', err?.response?.data?.message || 'No se pudo inscribir al alumno', 'error');
        } finally {
            setIsAssigning(false);
        }
    };

    const handleRemove = async (studentId: string) => {
        if (!classData?.id) return;
        try {
            await studentsService.removeClass(studentId, classData.id);
            if (onRefresh) onRefresh();
        } catch {
            Swal.fire('Error', 'No se pudo retirar al alumno', 'error');
        }
    };

    return (
        <div className="theme-card-luxury overflow-hidden">
            <div className="p-4 border-b border-gray-100 flex flex-wrap gap-3 justify-between items-center bg-gray-50/50">
                <div className="relative w-64">
                    <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input
                        type="text"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Buscar alumno inscrito..."
                        className="w-full pl-9 pr-4 py-2 bg-white border border-gray-200 rounded-lg text-sm outline-none"
                    />
                </div>
                <div className="flex items-center gap-2">
                    <PremiumSelect
                        value={selectedStudentId}
                        onChange={(e) => setSelectedStudentId(e.target.value)}
                        className="border border-gray-200 bg-white rounded-lg px-3 py-2 text-sm"
                    >
                        <option value="">Seleccionar alumno...</option>
                        {allStudents.map(s => (
                            <option key={s.id} value={s.id}>
                                {s.user ? `${s.user.firstName} ${s.user.lastName}` : s.firstName}
                            </option>
                        ))}
                    </PremiumSelect>
                    <button
                        onClick={handleAssign}
                        disabled={!selectedStudentId || isAssigning}
                        className="bg-[var(--theme-primary)] hover:bg-[var(--theme-primary-dark)] text-white px-4 py-2 rounded-lg text-sm font-bold flex items-center gap-2 disabled:opacity-50"
                    >
                        <FiUserPlus /> Inscribir
                    </button>
                </div>
            </div>

            <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                    <thead className="border-b border-gray-100 text-xs uppercase text-gray-400">
                        <tr>
                            <th className="p-4">Alumno</th>
                            <th className="p-4">Cinturón</th>
                            <th className="p-4">Puntos</th>
                            <th className="p-4 text-right">Acciones</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                        {filtered.length === 0 ? (
                            <tr><td colSpan={4} className="p-8 text-center text-gray-400">No hay alumnos inscritos en esta clase.</td></tr>
                        ) : (
                            filtered.map((item: any) => {
                                const st = item.student;
                                const name = st?.user ? `${st.user.firstName} ${st.user.lastName}` : 'Alumno';
                                return (
                                    <tr key={item.enrollmentId || st?.id} className="hover:bg-gray-50/50">
                                        <td className="p-4 font-bold text-gray-800">{name}</td>
                                        <td className="p-4 text-gray-600">{st?.beltLevel || 'Blanco'}</td>
                                        <td className="p-4 text-gray-600">{st?.points ?? 0} pts</td>
                                        <td className="p-4 text-right">
                                            <button
                                                onClick={() => st?.id && handleRemove(st.id)}
                                                className="p-1.5 text-gray-400 hover:text-red-500 rounded-lg"
                                                title="Retirar de la clase"
                                            >
                                                <FiTrash2 />
                                            </button>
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
