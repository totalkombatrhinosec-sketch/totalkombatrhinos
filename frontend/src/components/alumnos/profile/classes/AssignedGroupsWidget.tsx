import React from 'react';
import { FiUsers, FiLogOut, FiStar } from 'react-icons/fi';
import { StudentClassGroup, studentsService } from '../../../../services/students.service';
import Swal from 'sweetalert2';

interface Props {
    classes?: StudentClassGroup[];
    isLoading?: boolean;
    studentId?: string;
    onUnassign?: () => void;
}

export const AssignedGroupsWidget: React.FC<Props> = ({ classes = [], isLoading = false, studentId, onUnassign }) => {
    const handleUnassign = async (classId: string) => {
        if (!studentId) return;
        
        const result = await Swal.fire({
            title: '¿Dar de baja?',
            text: 'El alumno será removido de este grupo.',
            icon: 'warning',
            showCancelButton: true,
            confirmButtonText: 'Sí, dar de baja',
            cancelButtonText: 'Cancelar',
            confirmButtonColor: '#d33'
        });

        if (result.isConfirmed) {
            try {
                await studentsService.removeClass(studentId, classId);
                Swal.fire('Éxito', 'Alumno dado de baja', 'success');
                if (onUnassign) onUnassign();
            } catch (error) {
                Swal.fire('Error', 'No se pudo dar de baja', 'error');
            }
        }
    };

    return (
        <div className="flex flex-col gap-6 min-w-0">
            {/* Grupos Activos */}
            <div className="theme-card-luxury p-6 flex flex-col">
                <span className="pointer-events-none absolute top-0 left-0 h-[2.5px] w-24 bg-gradient-to-r from-[var(--theme-gold)] via-[var(--theme-primary)] to-transparent" aria-hidden="true" />
                <div className="flex justify-between items-center mb-6">
                    <h3 className="text-sm font-extrabold text-gray-900 flex items-center gap-2">
                        <span className="w-1 h-4 rounded-full bg-[var(--theme-gold)]" />
                        <span>Grupos Asignados</span>
                    </h3>
                    <div className="text-[10px] font-bold text-[var(--theme-primary)] bg-red-50 border border-red-100 px-2.5 py-1 rounded-full">
                        {classes.length} GRUPOS
                    </div>
                </div>

                {isLoading ? (
                    <div className="space-y-3 animate-pulse">
                        {[1, 2].map((i) => (
                            <div key={i} className="p-4 rounded-xl border border-gray-100 bg-gray-50/50 space-y-2.5">
                                <div className="flex items-center gap-2">
                                    <div className="w-7 h-7 rounded-lg bg-gray-200/80" />
                                    <div className="h-4 w-32 rounded bg-gray-200" />
                                </div>
                                <div className="h-3 w-44 rounded bg-gray-100" />
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="space-y-4">
                        {classes.map((enrollment) => {
                            const grp = enrollment.classGroup;
                            if (!grp) return null;
                            
                            return (
                                <div key={enrollment.id} className="p-4 rounded-xl border border-gray-100 bg-gray-50/50 hover:bg-gray-50 transition-colors group">
                                    <div className="flex justify-between items-start mb-2">
                                        <div className="flex items-center gap-2">
                                            <div className="p-1.5 rounded-lg bg-red-50 text-[var(--theme-primary)] border border-red-100">
                                                <FiUsers className="text-sm" />
                                            </div>
                                            <h4 className="font-bold text-gray-800 text-sm">{grp.name}</h4>
                                        </div>
                                        <button 
                                            onClick={() => handleUnassign(grp.id)}
                                            className="text-gray-400 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100 p-1"
                                            title="Dar de baja"
                                        >
                                            <FiLogOut className="text-sm" />
                                        </button>
                                    </div>
                                    <div className="pl-9 space-y-1">
                                        <p className="text-[11px] text-gray-500">{grp.subtitle}</p>
                                        <div className="flex items-center gap-1 text-[11px] font-medium text-gray-700 mt-2">
                                            <FiStar className="text-yellow-400" />
                                            <span>Instructor: {grp.instructorName}</span>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}

                        {classes.length === 0 && (
                            <div className="text-center p-4 text-gray-500 text-sm">
                                No está inscrito en ningún grupo.
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};
