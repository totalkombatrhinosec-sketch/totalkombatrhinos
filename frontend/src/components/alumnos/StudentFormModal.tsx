import React, { useState, useEffect, useRef } from 'react';
import { FiCamera } from 'react-icons/fi';
import { Modal, Input, Button } from '../ui';
import { studentsService } from '../../services/students.service';
import { beltsService, Belt } from '../../services/belts.service';
import Swal from 'sweetalert2';
import type { Student } from '../../types/students.types';
import { PremiumSelect } from '../ui/PremiumSelect';

const API_BASE = (import.meta.env.VITE_API_URL || (import.meta.env.DEV ? 'http://localhost:4000/api' : '/api')).replace(/\/api\/?$/, '');

const resolvePhotoUrl = (url?: string | null): string | null => {
    if (!url) return null;
    if (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('data:') || url.startsWith('blob:')) return url;
    return `${API_BASE}${url.startsWith('/') ? '' : '/'}${url}`;
};

interface StudentFormModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSuccess: () => void;
    studentToEdit?: Student | null;
}

export const StudentFormModal: React.FC<StudentFormModalProps> = ({ isOpen, onClose, onSuccess, studentToEdit }) => {
    const [isLoading, setIsLoading] = useState(false);
    const [belts, setBelts] = useState<Belt[]>([]);
    const [photoFile, setPhotoFile] = useState<File | null>(null);
    const [photoPreview, setPhotoPreview] = useState<string | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [formData, setFormData] = useState({
        firstName: '',
        lastName: '',
        email: '',
        beltLevel: 'Blanco',
        birthDate: '',
        phone: '',
        gender: 'Masculino',
        address: ''
    });

    useEffect(() => {
        if (isOpen) {
            const fetchBelts = async () => {
                try {
                    const res = await beltsService.getAll();
                    const sorted = res.data.sort((a, b) => a.order - b.order);
                    setBelts(sorted);
                    // Default to the first belt if creating a new student and none is set
                    if (!studentToEdit && sorted.length > 0 && formData.beltLevel === 'Blanco') {
                        setFormData(prev => ({ ...prev, beltLevel: sorted[0].name }));
                    }
                } catch (error) {
                    console.error('Error fetching belts:', error);
                }
            };
            fetchBelts();
        }
    }, [isOpen]);

    useEffect(() => {
        setPhotoFile(null);
        if (studentToEdit) {
            setPhotoPreview(resolvePhotoUrl(studentToEdit.profileImage || studentToEdit.user?.profileImage));
            setFormData({
                firstName: studentToEdit.firstName || studentToEdit.user?.firstName || '',
                lastName: studentToEdit.lastName || studentToEdit.user?.lastName || '',
                email: studentToEdit.email || studentToEdit.user?.email || '',
                beltLevel: studentToEdit.beltLevel || 'Blanco',
                birthDate: studentToEdit.birthDate ? new Date(studentToEdit.birthDate).toISOString().split('T')[0] : '',
                phone: studentToEdit.phone || '',
                gender: studentToEdit.gender || 'Masculino',
                address: studentToEdit.address || ''
            });
        } else {
            setPhotoPreview(null);
            // Reset form for creation
            setFormData({
                firstName: '',
                lastName: '',
                email: '',
                beltLevel: belts.length > 0 ? belts[0].name : 'Blanco',
                birthDate: '',
                phone: '',
                gender: 'Masculino',
                address: ''
            });
        }
    }, [studentToEdit, isOpen, belts]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handlePhotoSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        setPhotoFile(file);
        setPhotoPreview(URL.createObjectURL(file));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        try {
            if (studentToEdit) {
                await studentsService.update(studentToEdit.id, formData);
                if (photoFile) {
                    await studentsService.uploadPhoto(studentToEdit.id, photoFile);
                }
                Swal.fire('¡Éxito!', 'Alumno actualizado correctamente', 'success');
            } else {
                const created = await studentsService.create(formData);
                if (photoFile && created?.id) {
                    await studentsService.uploadPhoto(created.id, photoFile);
                }
                Swal.fire('¡Éxito!', 'Alumno registrado correctamente', 'success');
            }
            onSuccess();
            onClose();
        } catch (error: any) {
            console.error('Error saving student:', error);
            Swal.fire('Error', error.response?.data?.message || 'Ocurrió un error al guardar el alumno', 'error');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title={studentToEdit ? "Editar Alumno" : "Registrar Nuevo Alumno"} maxWidth="500px">
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                {/* Profile Photo Picker */}
                <div className="flex items-center gap-4 pb-2 border-b border-gray-100">
                    <div className="relative w-16 h-16 rounded-2xl overflow-hidden bg-gray-100 border border-gray-200 flex items-center justify-center shrink-0">
                        {photoPreview ? (
                            <img src={photoPreview} alt="Foto del alumno" className="w-full h-full object-cover" />
                        ) : (
                            <span className="text-xl font-extrabold text-gray-400">
                                {(formData.firstName?.[0] || 'A').toUpperCase()}
                            </span>
                        )}
                    </div>
                    <div className="flex-1 min-w-0">
                        <input
                            ref={fileInputRef}
                            type="file"
                            accept="image/jpeg,image/png,image/webp,image/gif"
                            onChange={handlePhotoSelect}
                            className="hidden"
                        />
                        <button
                            type="button"
                            onClick={() => fileInputRef.current?.click()}
                            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-800 text-xs font-bold transition-colors"
                        >
                            <FiCamera />
                            <span>{photoPreview ? 'Cambiar foto' : 'Subir foto de perfil'}</span>
                        </button>
                        <p className="text-[11px] text-gray-400 mt-1">
                            Se optimiza automáticamente (WebP) y reemplaza la anterior.
                        </p>
                    </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                    <Input
                        label="Nombre"
                        name="firstName"
                        value={formData.firstName}
                        onChange={handleChange}
                        required
                    />
                    <Input
                        label="Apellidos"
                        name="lastName"
                        value={formData.lastName}
                        onChange={handleChange}
                        required
                    />
                </div>
                
                <Input
                    label="Correo Electrónico"
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    required
                    helperText="Se enviará un correo para establecer la contraseña."
                />
                
                <div className="grid grid-cols-2 gap-4">
                    <Input
                        label="Fecha de Nacimiento"
                        type="date"
                        name="birthDate"
                        value={formData.birthDate}
                        onChange={handleChange}
                        required
                    />
                    <div className="input-group input-group--full">
                        <label className="input-group__label">Cinturón Inicial</label>
                        <PremiumSelect 
                            name="beltLevel" 
                            value={formData.beltLevel} 
                            onChange={handleChange}
                            className="input-wrapper__field"
                            style={{ width: '100%', padding: '0.5rem 1rem', borderRadius: '0.375rem', border: '1px solid var(--border-color)', backgroundColor: 'var(--surface-color)', color: 'var(--text-color)' }}
                        >
                            {belts.length > 0 ? (
                                belts.map(belt => (
                                    <option key={belt.id} value={belt.name}>{belt.name}</option>
                                ))
                            ) : (
                                <option value="Blanco">Blanco</option>
                            )}
                        </PremiumSelect>
                        {belts.length === 0 && (
                            <p className="text-xs text-red-500 mt-1">Configura cinturones en Taekwondo</p>
                        )}
                    </div>
                </div>

                    <div className="input-group input-group--full">
                        <label className="input-group__label">Género</label>
                        <PremiumSelect 
                            name="gender" 
                            value={formData.gender} 
                            onChange={handleChange}
                            className="input-wrapper__field"
                            style={{ width: '100%', padding: '0.5rem 1rem', borderRadius: '0.375rem', border: '1px solid var(--border-color)', backgroundColor: 'var(--surface-color)', color: 'var(--text-color)' }}
                        >
                            <option value="Masculino">Masculino</option>
                            <option value="Femenino">Femenino</option>
                            <option value="Otro">Otro</option>
                        </PremiumSelect>
                    </div>

                <div className="grid grid-cols-2 gap-4">
                    <Input
                        label="Teléfono (Opcional)"
                        type="tel"
                        name="phone"
                        value={formData.phone}
                        onChange={handleChange}
                    />
                    <Input
                        label="Dirección (Opcional)"
                        type="text"
                        name="address"
                        value={formData.address}
                        onChange={handleChange}
                    />
                </div>

                <div className="flex justify-end gap-3 mt-4">
                    <Button type="button" variant="ghost" onClick={onClose} disabled={isLoading}>
                        Cancelar
                    </Button>
                    <Button type="submit" variant="primary" disabled={isLoading}>
                        {isLoading ? 'Guardando...' : (studentToEdit ? 'Guardar Cambios' : 'Registrar Alumno')}
                    </Button>
                </div>
            </form>
        </Modal>
    );
};
