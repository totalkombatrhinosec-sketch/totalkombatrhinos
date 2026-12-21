import React, { useState, useEffect } from 'react';
import { FiX, FiUser, FiAward } from 'react-icons/fi';
import { taekwondoService, Instructor } from '../../../../services/taekwondo.service';
import Swal from 'sweetalert2';
import { PremiumSelect } from '../../../../components/ui/PremiumSelect';

interface InstructorFormModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSave: () => void;
    instructor: Instructor | null;
}

export const InstructorFormModal: React.FC<InstructorFormModalProps> = ({ isOpen, onClose, onSave, instructor }) => {
    const [name, setName] = useState('');
    const [degree, setDegree] = useState('');
    const [status, setStatus] = useState('Activo');
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        if (isOpen) {
            if (instructor) {
                setName(instructor.name);
                setDegree(instructor.degree);
                setStatus(instructor.status);
            } else {
                setName('');
                setDegree('');
                setStatus('Activo');
            }
        }
    }, [isOpen, instructor]);

    if (!isOpen) return null;

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!name) return;

        setIsSubmitting(true);
        try {
            const payload = { name, degree, status };

            if (instructor) {
                await taekwondoService.updateInstructor(instructor.id, payload);
                Swal.fire({ icon: 'success', title: 'Instructor actualizado', toast: true, position: 'top-end', showConfirmButton: false, timer: 3000 });
            } else {
                await taekwondoService.createInstructor(payload);
                Swal.fire({ icon: 'success', title: 'Instructor creado', toast: true, position: 'top-end', showConfirmButton: false, timer: 3000 });
            }
            onSave();
            onClose();
        } catch (error) {
            console.error('Error saving instructor:', error);
            Swal.fire({ icon: 'error', title: 'Error', text: 'No se pudo guardar el instructor.' });
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/40 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="bg-white rounded-2xl w-full max-w-sm shadow-2xl overflow-hidden flex flex-col">
                <div className="flex justify-between items-center p-5 border-b border-gray-100 bg-gray-50/50">
                    <h2 className="text-xl font-bold text-gray-800">
                        {instructor ? 'Editar Instructor' : 'Nuevo Instructor'}
                    </h2>
                    <button onClick={onClose} className="text-gray-400 hover:text-gray-600 hover:bg-gray-100 p-2 rounded-full transition-colors">
                        <FiX className="text-xl" />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="p-6 space-y-5">
                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-1.5 flex items-center gap-1.5">
                            <FiUser className="text-gray-400" />
                            Nombre Completo
                        </label>
                        <input
                            type="text"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            required
                            placeholder="Ej. Sabum Alejandro"
                            className="w-full border border-gray-200 rounded-xl px-4 py-3 bg-gray-50/50 focus:bg-white focus:border-[var(--theme-primary)] focus:ring-4 focus:ring-[var(--theme-primary)]/10 transition-all outline-none text-gray-800"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-1.5 flex items-center gap-1.5">
                            <FiAward className="text-gray-400" />
                            Grado (Dan/Kup)
                        </label>
                        <input
                            type="text"
                            value={degree}
                            onChange={(e) => setDegree(e.target.value)}
                            placeholder="Ej. 3° Dan"
                            className="w-full border border-gray-200 rounded-xl px-4 py-3 bg-gray-50/50 focus:bg-white focus:border-[var(--theme-primary)] focus:ring-4 focus:ring-[var(--theme-primary)]/10 transition-all outline-none text-gray-800"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-1.5">Estado</label>
                        <PremiumSelect
                            value={status}
                            onChange={(e) => setStatus(e.target.value)}
                            className="w-full border border-gray-200 rounded-xl px-4 py-3 bg-gray-50/50 focus:bg-white focus:border-[var(--theme-primary)] focus:ring-4 focus:ring-[var(--theme-primary)]/10 transition-all outline-none text-gray-800"
                        >
                            <option value="Activo">Activo</option>
                            <option value="Inactivo">Inactivo</option>
                        </PremiumSelect>
                    </div>
                </form>

                <div className="p-5 border-t border-gray-100 flex justify-end gap-3 bg-gray-50">
                    <button
                        type="button"
                        onClick={onClose}
                        className="px-5 py-2.5 rounded-xl font-medium text-gray-600 hover:bg-gray-200 transition-colors"
                        disabled={isSubmitting}
                    >
                        Cancelar
                    </button>
                    <button
                        type="button"
                        onClick={handleSubmit}
                        disabled={isSubmitting || !name}
                        className="px-6 py-2.5 bg-[var(--theme-primary)] hover:bg-[var(--theme-primary-dark)] text-white rounded-xl font-semibold shadow-md shadow-red-600/20 transition-all disabled:opacity-50"
                    >
                        {isSubmitting ? 'Guardando...' : 'Guardar'}
                    </button>
                </div>
            </div>
        </div>
    );
};
