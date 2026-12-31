import React, { useState, useEffect } from 'react';
import { FiPlus, FiEdit2, FiTrash2, FiUser } from 'react-icons/fi';
import { taekwondoService, Instructor } from '../../../../services/taekwondo.service';
import Swal from 'sweetalert2';
import { InstructorFormModal } from './InstructorFormModal';

export const InstructorsTab: React.FC = () => {
    const [instructors, setInstructors] = useState<Instructor[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedInstructor, setSelectedInstructor] = useState<Instructor | null>(null);

    const fetchInstructors = async () => {
        setIsLoading(true);
        try {
            const response = await taekwondoService.getInstructors();
            setInstructors(response.data);
        } catch (error) {
            console.error('Error fetching instructors:', error);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchInstructors();
    }, []);

    const handleDelete = async (id: string) => {
        const result = await Swal.fire({
            title: '¿Eliminar instructor?',
            text: 'El instructor ya no estará disponible para asignar a nuevas clases.',
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#e74c3c',
            cancelButtonColor: '#95a5a6',
            confirmButtonText: 'Sí, eliminar',
            cancelButtonText: 'Cancelar'
        });

        if (result.isConfirmed) {
            try {
                await taekwondoService.deleteInstructor(id);
                fetchInstructors();
                Swal.fire({ icon: 'success', title: 'Instructor eliminado', toast: true, position: 'top-end', showConfirmButton: false, timer: 3000 });
            } catch (error) {
                console.error('Error deleting instructor:', error);
                Swal.fire({ icon: 'error', title: 'Error', text: 'No se pudo eliminar el instructor.' });
            }
        }
    };

    return (
        <div className="flex flex-col h-full min-w-0 fade-in">
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h2 className="text-xl font-extrabold text-gray-900 flex items-center gap-2">
                        <span className="w-1 h-5 rounded-full bg-[var(--theme-primary)]" />
                        <span>Staff de Instructores</span>
                    </h2>
                    <p className="text-sm text-gray-500 mt-0.5">Gestiona los instructores y maestros de tu academia.</p>
                </div>
                <button
                    onClick={() => { setSelectedInstructor(null); setIsModalOpen(true); }}
                    className="bg-gradient-to-r from-[var(--theme-primary)] to-[var(--theme-primary-dark)] hover:brightness-110 text-white px-4 py-2.5 rounded-xl flex items-center gap-2 shadow-md shadow-red-600/20 transition-all font-bold text-sm"
                >
                    <FiPlus />
                    <span>Nuevo Instructor</span>
                </button>
            </div>

            {isLoading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-pulse">
                    {[1, 2, 3].map(i => (
                        <div key={i} className="bg-gray-100 rounded-2xl h-32"></div>
                    ))}
                </div>
            ) : instructors.length === 0 ? (
                <div className="theme-card-luxury p-12 text-center">
                    <span className="pointer-events-none absolute top-0 left-0 h-[2.5px] w-28 bg-gradient-to-r from-[var(--theme-primary)] via-[var(--theme-gold)] to-transparent" aria-hidden="true" />
                    <p className="text-gray-500 mb-4">No has registrado ningún instructor todavía.</p>
                    <button
                        onClick={() => { setSelectedInstructor(null); setIsModalOpen(true); }}
                        className="bg-white border-2 border-dashed border-[var(--theme-primary)] text-[var(--theme-primary)] hover:bg-red-50 px-6 py-2.5 rounded-xl font-bold transition-colors"
                    >
                        Añadir tu primer instructor
                    </button>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {instructors.map(instructor => (
                        <div key={instructor.id} className="theme-card-luxury p-5 flex items-center gap-4 relative group">
                            <span className="pointer-events-none absolute top-0 left-0 h-[2.5px] w-20 bg-gradient-to-r from-[var(--theme-primary)] via-[var(--theme-gold)] to-transparent" aria-hidden="true" />
                            
                            <div className="absolute top-3 right-3 flex gap-1.5">
                                <button
                                    onClick={() => { setSelectedInstructor(instructor); setIsModalOpen(true); }}
                                    title="Editar instructor"
                                    className="p-1.5 bg-gray-50 hover:bg-gray-100 text-gray-500 hover:text-gray-800 rounded-lg border border-gray-100 transition-colors"
                                >
                                    <FiEdit2 size={13} />
                                </button>
                                <button
                                    onClick={() => handleDelete(instructor.id)}
                                    title="Eliminar instructor"
                                    className="p-1.5 bg-gray-50 hover:bg-gray-100 text-gray-500 hover:text-gray-800 rounded-lg border border-gray-100 transition-colors"
                                >
                                    <FiTrash2 size={13} />
                                </button>
                            </div>

                            <div className="w-14 h-14 theme-squircle-red text-white rounded-2xl flex items-center justify-center flex-shrink-0 overflow-hidden">
                                {instructor.photo ? (
                                    <img src={instructor.photo} alt={instructor.name} className="w-full h-full object-cover" />
                                ) : (
                                    <FiUser className="text-2xl" />
                                )}
                            </div>

                            <div className="flex-1 min-w-0 pr-10">
                                <h3 className="text-md font-bold text-gray-800 truncate">{instructor.name}</h3>
                                <p className="text-sm font-semibold text-[var(--theme-primary)]">{instructor.degree}</p>
                                <p className="text-[10px] text-gray-400 mt-1 uppercase tracking-wider">{instructor.status}</p>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            <InstructorFormModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onSave={fetchInstructors}
                instructor={selectedInstructor}
            />
        </div>
    );
};
