import React, { useEffect, useState } from 'react';
import { FiAlertTriangle, FiUserX } from 'react-icons/fi';
import { Modal, Button } from '../ui';
import { studentsService } from '../../services/students.service';
import { StudentStatus } from '../../types/students.types';
import Swal from 'sweetalert2';

interface DependencyItem {
    key: string;
    label: string;
    count: number;
}

interface DeleteStudentModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSuccess: () => void;
    onDeactivated?: () => void;
    studentId: string;
    studentName: string;
    studentStatus?: StudentStatus | string;
}

export const DeleteStudentModal: React.FC<DeleteStudentModalProps> = ({
    isOpen,
    onClose,
    onSuccess,
    onDeactivated,
    studentId,
    studentName,
    studentStatus,
}) => {
    const [isChecking, setIsChecking] = useState(false);
    const [canDelete, setCanDelete] = useState(true);
    const [dependencies, setDependencies] = useState<DependencyItem[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [isDeactivating, setIsDeactivating] = useState(false);
    const [confirmationText, setConfirmationText] = useState('');
    const [password, setPassword] = useState('');

    const EXPECTED_TEXT = 'SI ELIMINAR DEFINITIVAMENTE';
    const isFormValid = canDelete && confirmationText === EXPECTED_TEXT && password.length > 0;

    useEffect(() => {
        if (!isOpen || !studentId) return;
        setConfirmationText('');
        setPassword('');
        setIsChecking(true);
        setDependencies([]);
        setCanDelete(false);

        studentsService.getDeleteCheck(studentId)
            .then((res) => {
                setCanDelete(res.canDelete);
                setDependencies(res.dependencies || []);
            })
            .catch(() => {
                setCanDelete(true);
                setDependencies([]);
            })
            .finally(() => setIsChecking(false));
    }, [isOpen, studentId]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!isFormValid) return;

        setIsLoading(true);
        try {
            await studentsService.delete(studentId, password);
            Swal.fire('¡Eliminado!', 'El alumno y su usuario de acceso fueron eliminados.', 'success');
            onSuccess();
            onClose();
        } catch (error: any) {
            if (error.response?.status === 409) {
                setCanDelete(false);
                setDependencies(error.response?.data?.dependencies || []);
                Swal.fire('No se puede eliminar', error.response?.data?.message || 'El alumno tiene datos asociados.', 'warning');
            } else if (error.response?.status === 401) {
                Swal.fire('Acceso Denegado', 'La contraseña ingresada es incorrecta.', 'error');
            } else {
                Swal.fire('Error', error.response?.data?.message || 'Ocurrió un error al eliminar el alumno', 'error');
            }
        } finally {
            setIsLoading(false);
        }
    };

    const handleDeactivate = async () => {
        setIsDeactivating(true);
        try {
            await studentsService.changeStatus(studentId, StudentStatus.INACTIVE);
            Swal.fire({
                icon: 'success',
                title: 'Alumno desactivado',
                text: `${studentName} pasó a estado Inactivo.`,
                timer: 1600,
                showConfirmButton: false,
            });
            if (onDeactivated) onDeactivated();
            onClose();
        } catch (error: any) {
            Swal.fire('Error', error?.response?.data?.message || 'No se pudo cambiar el estado del alumno.', 'error');
        } finally {
            setIsDeactivating(false);
        }
    };

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            title={canDelete ? 'Eliminar Alumno' : 'No se puede eliminar este alumno'}
            maxWidth="520px"
        >
            {isChecking ? (
                <div className="space-y-3 py-4 animate-pulse">
                    <div className="h-14 rounded-xl bg-gray-100" />
                    <div className="h-10 rounded-xl bg-gray-100" />
                    <div className="h-10 rounded-xl bg-gray-100 w-2/3" />
                </div>
            ) : !canDelete ? (
                <div className="flex flex-col gap-4">
                    <div className="bg-amber-50 border border-amber-200 text-amber-900 p-4 rounded-xl text-sm">
                        <p className="font-bold flex items-center gap-2 mb-1">
                            <FiAlertTriangle className="text-amber-600 shrink-0" />
                            <span>Alumno con datos registrados</span>
                        </p>
                        <p className="text-amber-800 text-xs leading-relaxed">
                            No se puede eliminar definitivamente a <strong>{studentName}</strong> porque tiene historial asociado en los siguientes módulos:
                        </p>
                    </div>

                    <div className="rounded-xl border border-gray-200 bg-white divide-y divide-gray-100 max-h-56 overflow-y-auto">
                        {dependencies.map((dep) => (
                            <div key={dep.key} className="px-4 py-2.5 flex items-center justify-between text-sm">
                                <span className="font-medium text-gray-700">{dep.label}</span>
                                <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-gray-100 text-gray-800">
                                    {dep.count} {dep.count === 1 ? 'registro' : 'registros'}
                                </span>
                            </div>
                        ))}
                    </div>

                    <p className="text-xs text-gray-500">
                        Para conservar la integridad del historial y las finanzas, solo se pueden eliminar alumnos recién creados sin datos asociados.
                    </p>

                    <div className="flex justify-end gap-2.5 mt-2">
                        <Button type="button" variant="ghost" onClick={onClose} disabled={isDeactivating}>
                            Cerrar
                        </Button>
                        {studentStatus !== StudentStatus.INACTIVE && (
                            <button
                                type="button"
                                onClick={handleDeactivate}
                                disabled={isDeactivating}
                                className="px-4 py-2 rounded-xl bg-gray-900 hover:bg-gray-800 text-white text-sm font-bold flex items-center gap-2 transition-colors disabled:opacity-50"
                            >
                                <FiUserX />
                                <span>{isDeactivating ? 'Desactivando...' : 'Pasar a Inactivo'}</span>
                            </button>
                        )}
                    </div>
                </div>
            ) : (
                <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                    <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-xl text-sm">
                        <p className="font-bold mb-1">Acción irreversible</p>
                        <p className="text-xs leading-relaxed">
                            <strong>{studentName}</strong> no tiene datos asociados registrados. Al confirmar, se eliminará el alumno y su usuario de acceso de forma definitiva.
                        </p>
                    </div>

                    <div className="flex flex-col gap-1">
                        <label className="text-xs font-semibold text-gray-700">
                            Para continuar, escribe <strong>{EXPECTED_TEXT}</strong>
                        </label>
                        <input
                            type="text"
                            name="confirmationText"
                            value={confirmationText}
                            onChange={(e) => setConfirmationText(e.target.value)}
                            placeholder="Escribe la frase de confirmación..."
                            required
                            className="w-full px-3.5 py-2.5 text-sm text-gray-900 bg-gray-50 border border-gray-200 rounded-xl placeholder:text-gray-400 focus:bg-white focus:border-[var(--theme-primary)] focus:ring-2 focus:ring-[var(--theme-primary)]/15 outline-none transition-all"
                        />
                    </div>

                    <div className="flex flex-col gap-1">
                        <label className="text-xs font-semibold text-gray-700">
                            Contraseña de Administrador
                        </label>
                        <input
                            type="password"
                            name="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="Ingresa tu contraseña para autorizar..."
                            required
                            className="w-full px-3.5 py-2.5 text-sm text-gray-900 bg-gray-50 border border-gray-200 rounded-xl placeholder:text-gray-400 focus:bg-white focus:border-[var(--theme-primary)] focus:ring-2 focus:ring-[var(--theme-primary)]/15 outline-none transition-all"
                        />
                    </div>

                    <div className="flex justify-end gap-3 mt-2">
                        <Button type="button" variant="ghost" onClick={onClose} disabled={isLoading}>
                            Cancelar
                        </Button>
                        <Button
                            type="submit"
                            variant="danger"
                            disabled={!isFormValid || isLoading}
                            style={{
                                backgroundColor: isFormValid ? '#dc2626' : '#fca5a5',
                                color: 'white',
                                cursor: isFormValid ? 'pointer' : 'not-allowed',
                            }}
                            className="px-4 py-2 rounded-xl font-bold text-sm transition-colors"
                        >
                            {isLoading ? 'Eliminando...' : 'Eliminar Definitivamente'}
                        </Button>
                    </div>
                </form>
            )}
        </Modal>
    );
};
