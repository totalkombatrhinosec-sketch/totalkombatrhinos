import React, { useState } from 'react';
import { Modal, Input, Button } from '../ui';
import { studentsService } from '../../services/students.service';
import Swal from 'sweetalert2';

interface DeleteStudentModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSuccess: () => void;
    studentId: string;
    studentName: string;
}

export const DeleteStudentModal: React.FC<DeleteStudentModalProps> = ({ 
    isOpen, 
    onClose, 
    onSuccess, 
    studentId,
    studentName
}) => {
    const [isLoading, setIsLoading] = useState(false);
    const [confirmationText, setConfirmationText] = useState('');
    const [password, setPassword] = useState('');

    const EXPECTED_TEXT = "SI ELIMINAR DEFINITIVAMENTE";
    const isFormValid = confirmationText === EXPECTED_TEXT && password.length > 0;

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!isFormValid) return;
        
        setIsLoading(true);
        try {
            await studentsService.delete(studentId, password);
            Swal.fire('¡Eliminado!', 'El alumno y todos sus datos han sido eliminados del sistema.', 'success');
            onSuccess();
            onClose();
        } catch (error: any) {
            console.error('Error deleting student:', error);
            if (error.response?.status === 401) {
                Swal.fire('Acceso Denegado', 'La contraseña ingresada es incorrecta.', 'error');
            } else {
                Swal.fire('Error', error.response?.data?.message || 'Ocurrió un error al eliminar el alumno', 'error');
            }
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title="PELIGRO: Eliminar Alumno" maxWidth="500px">
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-lg text-sm mb-2">
                    <p className="font-bold mb-1">⚠️ Acción Irreversible</p>
                    <p>
                        Estás a punto de eliminar a <strong>{studentName}</strong>. 
                        Esto borrará completamente al alumno, su usuario de acceso, progreso, asistencia y 
                        cualquier dato asociado en la base de datos de forma definitiva.
                    </p>
                </div>

                <div className="flex flex-col gap-1">
                    <label className="text-sm font-medium text-gray-700">
                        Para continuar, escribe <strong>{EXPECTED_TEXT}</strong>
                    </label>
                    <Input
                        name="confirmationText"
                        value={confirmationText}
                        onChange={(e) => setConfirmationText(e.target.value)}
                        placeholder="Escribe la frase de confirmación..."
                        required
                    />
                </div>

                <div className="flex flex-col gap-1">
                    <label className="text-sm font-medium text-gray-700">
                        Contraseña de Administrador
                    </label>
                    <Input
                        type="password"
                        name="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Ingresa tu contraseña para autorizar..."
                        required
                    />
                </div>

                <div className="flex justify-end gap-3 mt-4">
                    <Button type="button" variant="ghost" onClick={onClose} disabled={isLoading}>
                        Cancelar
                    </Button>
                    <Button 
                        type="submit" 
                        variant="danger" 
                        disabled={!isFormValid || isLoading}
                        style={{
                            backgroundColor: isFormValid ? '#ef4444' : '#fca5a5',
                            color: 'white',
                            cursor: isFormValid ? 'pointer' : 'not-allowed'
                        }}
                        className="px-4 py-2 rounded-lg font-medium transition-colors"
                    >
                        {isLoading ? 'Eliminando...' : 'Eliminar Alumno Definitivamente'}
                    </Button>
                </div>
            </form>
        </Modal>
    );
};
