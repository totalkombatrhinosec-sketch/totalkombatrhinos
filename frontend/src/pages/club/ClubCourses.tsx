
import React, { useEffect, useState } from 'react';
import { DashboardLayout } from '../../components/layout/DashboardLayout';
import { Card } from '../../components/ui/Card/Card';
import { Modal } from '../../components/ui/Modal/Modal';
import { SkeletonCardGrid } from '../../components/ui';
import { coursesService } from '../../services/courses.service';
import { Course } from '../../types/courses.types';
import { HiPlus, HiPencil, HiTrash, HiBookOpen, HiCurrencyDollar, HiCheckCircle, HiXCircle } from 'react-icons/hi';
import './ClubCourses.css';
import { PremiumSelect } from '../../components/ui/PremiumSelect';


const BELTS = ['BLANCO', 'AMARILLO', 'VERDE', 'AZUL', 'ROJO', 'NEGRO']; // Simplified for selection

const ClubCourses: React.FC = () => {
    const [courses, setCourses] = useState<Course[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    // Modal State
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [currentCourse, setCurrentCourse] = useState<Partial<Course>>({});
    const [formLoading, setFormLoading] = useState(false);

    useEffect(() => {
        fetchCourses();
    }, []);

    const fetchCourses = async () => {
        setIsLoading(true);
        try {
            const response = await coursesService.getAll(1, 100); // Fetch all for now
            if (response.data && Array.isArray(response.data)) {
                setCourses(response.data);
            } else if ((response as any).success && Array.isArray((response as any).data)) {
                setCourses((response as any).data);
            } else {
                setCourses([]);
            }
        } catch (error) {
            console.error('Error fetching courses:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const handleOpenCreate = () => {
        setIsEditing(false);
        setCurrentCourse({
            title: '',
            description: '',
            price: 0,
            isFree: false,
            isActive: true,
            beltRequired: null
        });
        setIsModalOpen(true);
    };

    const handleOpenEdit = (course: Course) => {
        setIsEditing(true);
        setCurrentCourse({ ...course });
        setIsModalOpen(true);
    };

    const handleDelete = async (id: string) => {
        if (!confirm('¿Estás seguro de eliminar este curso?')) return;
        try {
            await coursesService.delete(id);
            setCourses(prev => prev.filter(c => c.id !== id));
        } catch (error) {
            console.error('Error deleting course:', error);
            alert('Error al eliminar curso');
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setFormLoading(true);
        try {
            const courseData = {
                ...currentCourse,
                price: currentCourse.isFree ? 0 : currentCourse.price
            };

            if (isEditing && currentCourse.id) {
                const updated = await coursesService.update(currentCourse.id, courseData);
                setCourses(prev => prev.map(c => c.id === updated.id ? updated : c));
            } else {
                const created = await coursesService.create(courseData);
                setCourses(prev => [created, ...prev]);
            }
            setIsModalOpen(false);
        } catch (error) {
            console.error('Error saving course:', error);
            alert('Error al guardar curso');
        } finally {
            setFormLoading(false);
        }
    };

    return (
        <DashboardLayout>
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
                <div>
                    <h1 className="text-2xl font-bold">Gestión de Cursos</h1>
                    <p className="text-text-secondary">Administra los cursos y clases disponibles</p>
                </div>
                <button
                    onClick={handleOpenCreate}
                    className="btn-primary flex items-center gap-2"
                >
                    <HiPlus /> Nuevo Curso
                </button>
            </div>

            {isLoading ? (
                <SkeletonCardGrid count={3} columnsClass="grid-cols-1 md:grid-cols-2 lg:grid-cols-3" cardHeightClass="h-52" />
            ) : courses.length === 0 ? (
                <div className="empty-state-container">
                    <div className="empty-state-icon-wrapper">
                        <HiBookOpen />
                    </div>
                    <h3 className="empty-state-title">No hay cursos creados</h3>
                    <p className="empty-state-description">Crea cursos para que tus alumnos puedan inscribirse.</p>
                    <button onClick={handleOpenCreate} className="btn-link">
                        Crear primer curso
                    </button>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {courses.map(course => (
                        <Card key={course.id} className="flex flex-col h-full hover:shadow-lg transition-shadow border-t-4 border-t-accent-primary">
                            <div className="flex justify-between items-start mb-4">
                                <div className="p-2 bg-accent-primary/10 rounded-lg text-accent-primary">
                                    <HiBookOpen className="text-2xl" />
                                </div>
                                <div className={`px-2 py-1 rounded text-xs font-bold uppercase ${course.isActive ? 'bg-green-500/10 text-green-500' : 'bg-gray-500/10 text-gray-500'}`}>
                                    {course.isActive ? 'Activo' : 'Inactivo'}
                                </div>
                            </div>

                            <h3 className="text-lg font-bold text-text-primary mb-2">{course.title}</h3>
                            <p className="text-text-secondary text-sm mb-4 line-clamp-3 flex-1">
                                {course.description}
                            </p>

                            <div className="space-y-3 mb-6">
                                <div className="flex items-center justify-between text-sm">
                                    <span className="text-text-secondary">Cinturón Requerido:</span>
                                    <span className="font-semibold text-text-primary capitalize">
                                        {course.beltRequired || 'Ninguno'}
                                    </span>
                                </div>
                                <div className="flex items-center justify-between text-sm">
                                    <span className="text-text-secondary">Precio:</span>
                                    <span className="font-bold text-accent-primary text-lg">
                                        {course.isFree ? 'GRATIS' : `$${(course.price || 0).toFixed(2)}`}
                                    </span>
                                </div>
                            </div>

                            <div className="flex gap-2 pt-4 border-t border-border mt-auto">
                                <button
                                    onClick={() => handleOpenEdit(course)}
                                    className="flex-1 py-2 rounded-md bg-bg-secondary text-text-primary text-sm font-medium hover:bg-bg-secondary/80 flex items-center justify-center gap-2"
                                >
                                    <HiPencil /> Editar
                                </button>
                                <button
                                    onClick={() => handleDelete(course.id)}
                                    className="px-3 py-2 rounded-md bg-red-500/10 text-red-500 text-sm font-medium hover:bg-red-500/20"
                                >
                                    <HiTrash />
                                </button>
                            </div>
                        </Card>
                    ))}
                </div>
            )}

            <Modal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                title={isEditing ? 'Editar Curso' : 'Nuevo Curso'}
                maxWidth="600px"
            >
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-text-secondary mb-1">Título del Curso</label>
                        <input
                            type="text"
                            required
                            className="w-full p-2.5 rounded-lg bg-bg-secondary border border-border focus:border-accent-primary outline-none transition-all"
                            value={currentCourse.title || ''}
                            onChange={(e) => setCurrentCourse({ ...currentCourse, title: e.target.value })}
                            placeholder="Ej. Curso de Defensa Personal"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-text-secondary mb-1">Descripción</label>
                        <textarea
                            required
                            className="w-full p-2.5 rounded-lg bg-bg-secondary border border-border focus:border-accent-primary outline-none transition-all min-h-[100px]"
                            value={currentCourse.description || ''}
                            onChange={(e) => setCurrentCourse({ ...currentCourse, description: e.target.value })}
                            placeholder="Detalles sobre el contenido del curso..."
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-text-secondary mb-1">Cinturón Requerido</label>
                            <PremiumSelect
                                className="w-full p-2.5 rounded-lg bg-bg-secondary border border-border focus:border-accent-primary outline-none transition-all"
                                value={currentCourse.beltRequired || ''}
                                onChange={(e) => setCurrentCourse({ ...currentCourse, beltRequired: e.target.value || null })}
                            >
                                <option value="">Ninguno (Abierto a todos)</option>
                                {BELTS.map(belt => (
                                    <option key={belt} value={belt}>{belt}</option>
                                ))}
                            </PremiumSelect>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-text-secondary mb-1">Estado</label>
                            <div className="flex gap-4 mt-2">
                                <label className="flex items-center gap-2 cursor-pointer">
                                    <input
                                        type="radio"
                                        checked={currentCourse.isActive === true}
                                        onChange={() => setCurrentCourse({ ...currentCourse, isActive: true })}
                                        className="accent-accent-primary"
                                    />
                                    <span className="text-sm">Activo</span>
                                </label>
                                <label className="flex items-center gap-2 cursor-pointer">
                                    <input
                                        type="radio"
                                        checked={currentCourse.isActive === false}
                                        onChange={() => setCurrentCourse({ ...currentCourse, isActive: false })}
                                        className="accent-accent-primary"
                                    />
                                    <span className="text-sm">Inactivo</span>
                                </label>
                            </div>
                        </div>
                    </div>

                    <div className="p-4 bg-bg-secondary/50 rounded-lg border border-border">
                        <label className="flex items-center gap-2 cursor-pointer mb-3">
                            <input
                                type="checkbox"
                                checked={currentCourse.isFree || false}
                                onChange={(e) => setCurrentCourse({ ...currentCourse, isFree: e.target.checked })}
                                className="w-4 h-4 rounded border-gray-300 text-accent-primary focus:ring-accent-primary"
                            />
                            <span className="font-medium text-text-primary">Este curso es gratuito</span>
                        </label>

                        {!currentCourse.isFree && (
                            <div className="animate-fade-in">
                                <label className="block text-sm font-medium text-text-secondary mb-1">Precio ($)</label>
                                <input
                                    type="number"
                                    required={!currentCourse.isFree}
                                    min="0"
                                    step="0.01"
                                    className="w-full p-2.5 rounded-lg bg-bg-secondary border border-border focus:border-accent-primary outline-none transition-all"
                                    value={currentCourse.price || ''}
                                    onChange={(e) => setCurrentCourse({ ...currentCourse, price: parseFloat(e.target.value) })}
                                />
                            </div>
                        )}
                    </div>

                    <div className="pt-4 flex justify-end gap-3">
                        <button
                            type="button"
                            onClick={() => setIsModalOpen(false)}
                            className="px-4 py-2 rounded-lg text-text-secondary hover:bg-bg-secondary transition-colors"
                        >
                            Cancelar
                        </button>
                        <button
                            type="submit"
                            disabled={formLoading}
                            className="btn-primary"
                        >
                            {formLoading ? 'Guardando...' : (isEditing ? 'Actualizar' : 'Crear Curso')}
                        </button>
                    </div>
                </form>
            </Modal>
        </DashboardLayout>
    );
};

export default ClubCourses;
