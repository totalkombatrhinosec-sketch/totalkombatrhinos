import React, { useState } from 'react';
import { FiChevronDown } from 'react-icons/fi';
import { Modal } from '../../../ui';
import { attendanceService } from '../../../../services/attendance.service';
import { AttendanceStatus } from '../../../../types/attendance.types';
import Swal from 'sweetalert2';
import { PremiumSelect } from '../../../ui/PremiumSelect';

interface ManualAttendanceModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSuccess: () => void;
    studentId: string;
}

export const ManualAttendanceModal: React.FC<ManualAttendanceModalProps> = ({
    isOpen,
    onClose,
    onSuccess,
    studentId
}) => {
    // Default to today in YYYY-MM-DD format
    const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
    const [status, setStatus] = useState<AttendanceStatus>(AttendanceStatus.PRESENT);
    const [isLoading, setIsLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        
        setIsLoading(true);
        try {
            await attendanceService.register(studentId, date, status);
            Swal.fire({
                title: '¡Registrado!',
                text: 'La asistencia se ha registrado correctamente.',
                icon: 'success',
                timer: 2000,
                showConfirmButton: false
            });
            onSuccess();
            onClose();
        } catch (error: any) {
            console.error('Error registering attendance:', error);
            Swal.fire(
                'Error', 
                error.response?.data?.message || 'Ocurrió un error al registrar la asistencia.', 
                'error'
            );
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title="Registrar Asistencia Manual" maxWidth="420px">
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                
                <div className="flex flex-col gap-1.5">
                    <label className="text-[11px] font-bold text-gray-500 uppercase tracking-wider">Fecha de Asistencia</label>
                    <input
                        type="date"
                        value={date}
                        onChange={(e) => setDate(e.target.value)}
                        required
                        max={new Date().toISOString().split('T')[0]} // No future dates
                        className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-gray-50/70 focus:bg-white text-sm font-semibold text-gray-900 focus:outline-none focus:ring-2 focus:ring-[var(--theme-primary)]/20 focus:border-[var(--theme-primary)] transition-colors"
                    />
                </div>

                <div className="flex flex-col gap-1.5">
                    <label className="text-[11px] font-bold text-gray-500 uppercase tracking-wider">Estado</label>
                    <div className="relative">
                        <PremiumSelect
                            value={status}
                            onChange={(e) => setStatus(e.target.value as AttendanceStatus)}
                            required
                            className="appearance-none w-full px-3.5 py-2.5 pr-9 rounded-xl border border-gray-200 bg-gray-50/70 focus:bg-white text-sm font-semibold text-gray-900 focus:outline-none focus:ring-2 focus:ring-[var(--theme-primary)]/20 focus:border-[var(--theme-primary)] transition-colors cursor-pointer"
                        >
                            <option value={AttendanceStatus.PRESENT}>Presente (Otorga 5 pts)</option>
                            <option value={AttendanceStatus.LATE}>Tardanza (Otorga 3 pts)</option>
                            <option value={AttendanceStatus.EXCUSED}>Justificado (Sin puntos)</option>
                            <option value={AttendanceStatus.ABSENT}>Ausente (Sin puntos)</option>
                        </PremiumSelect>
                        <FiChevronDown className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm" />
                    </div>
                </div>

                <div className="flex justify-end gap-2.5 mt-2 pt-4 border-t border-gray-100">
                    <button
                        type="button"
                        onClick={onClose}
                        disabled={isLoading}
                        className="px-4 py-2 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 text-sm font-semibold text-gray-600 transition-colors disabled:opacity-50"
                    >
                        Cancelar
                    </button>
                    <button
                        type="submit"
                        disabled={isLoading}
                        className="theme-btn-primary hover:brightness-110 text-white px-5 py-2 rounded-xl text-sm font-bold transition-all disabled:opacity-50"
                    >
                        {isLoading ? 'Guardando...' : 'Guardar Registro'}
                    </button>
                </div>
            </form>
        </Modal>
    );
};
