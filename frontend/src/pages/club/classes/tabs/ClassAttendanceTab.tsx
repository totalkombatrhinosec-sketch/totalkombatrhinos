import React, { useState } from 'react';
import { FiCheck, FiX, FiSave } from 'react-icons/fi';
import { format } from 'date-fns';
import type { ClassGroup } from '../../../../services/classes.service';
import { attendanceService } from '../../../../services/attendance.service';
import { AttendanceStatus } from '../../../../types/attendance.types';
import Swal from 'sweetalert2';

interface Props {
    classData?: ClassGroup | null;
}

export const ClassAttendanceTab: React.FC<Props> = ({ classData }) => {
    const [date, setDate] = useState(format(new Date(), 'yyyy-MM-dd'));
    const [marks, setMarks] = useState<Record<string, AttendanceStatus>>({});
    const [isSaving, setIsSaving] = useState(false);

    const enrolled = classData?.enrolledStudents || [];

    const handleSave = async () => {
        const presentIds = Object.entries(marks).filter(([, v]) => v === AttendanceStatus.PRESENT).map(([id]) => id);
        const absentIds = Object.entries(marks).filter(([, v]) => v === AttendanceStatus.ABSENT).map(([id]) => id);

        if (presentIds.length === 0 && absentIds.length === 0) {
            Swal.fire('Atención', 'Marca al menos un alumno.', 'info');
            return;
        }
        setIsSaving(true);
        try {
            if (presentIds.length > 0) await attendanceService.registerBatch(date, presentIds, AttendanceStatus.PRESENT);
            if (absentIds.length > 0) await attendanceService.registerBatch(date, absentIds, AttendanceStatus.ABSENT);
            Swal.fire({ icon: 'success', title: 'Asistencia registrada', timer: 1300, showConfirmButton: false });
        } catch {
            Swal.fire('Error', 'No se pudo guardar la asistencia', 'error');
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <div className="theme-card-luxury p-6 space-y-4">
            <div className="flex flex-wrap justify-between items-center gap-3">
                <div className="flex items-center gap-3">
                    <label className="text-xs font-bold text-gray-500 uppercase">Fecha:</label>
                    <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="border border-gray-200 rounded-lg px-3 py-1.5 text-sm" />
                </div>
                <button
                    onClick={handleSave}
                    disabled={isSaving || enrolled.length === 0}
                    className="bg-[var(--theme-primary)] hover:bg-[var(--theme-primary-dark)] text-white px-4 py-2 rounded-xl text-sm font-bold flex items-center gap-2 disabled:opacity-50"
                >
                    <FiSave /> {isSaving ? 'Guardando...' : 'Guardar Asistencia'}
                </button>
            </div>

            {enrolled.length === 0 ? (
                <p className="text-sm text-gray-400 text-center py-8">No hay alumnos inscritos en esta clase.</p>
            ) : (
                <div className="divide-y divide-gray-50">
                    {enrolled.map((item: any) => {
                        const st = item.student;
                        const name = st?.user ? `${st.user.firstName} ${st.user.lastName}` : 'Alumno';
                        const status = marks[st?.id];
                        return (
                            <div key={st?.id} className="py-3 flex items-center justify-between">
                                <div>
                                    <p className="font-bold text-gray-800 text-sm">{name}</p>
                                    <p className="text-xs text-gray-400">{st?.beltLevel || 'Blanco'}</p>
                                </div>
                                <div className="flex gap-2">
                                    <button
                                        onClick={() => setMarks(p => ({ ...p, [st.id]: AttendanceStatus.PRESENT }))}
                                        className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1 ${status === AttendanceStatus.PRESENT ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}
                                    >
                                        <FiCheck /> Presente
                                    </button>
                                    <button
                                        onClick={() => setMarks(p => ({ ...p, [st.id]: AttendanceStatus.ABSENT }))}
                                        className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1 ${status === AttendanceStatus.ABSENT ? 'bg-red-100 text-red-700' : 'bg-gray-100 text-gray-500'}`}
                                    >
                                        <FiX /> Ausente
                                    </button>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
};
