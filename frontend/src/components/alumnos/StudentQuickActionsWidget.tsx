import React, { useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiUserPlus, FiDownload, FiUsers, FiRefreshCw, FiMessageSquare } from 'react-icons/fi';
import Swal from 'sweetalert2';
import { studentsService } from '../../services/students.service';

interface Props {
    onNewStudent?: () => void;
    onImportSuccess?: () => void;
}

export const StudentQuickActionsWidget: React.FC<Props> = ({ onNewStudent, onImportSuccess }) => {
    const navigate = useNavigate();
    const fileInputRef = useRef<HTMLInputElement | null>(null);

    const handleImportClick = async () => {
        const choice = await Swal.fire({
            title: 'Importar Alumnos desde CSV',
            html: `
                <p class="text-sm text-gray-600 mb-3">
                    Sube un archivo <strong>.csv</strong> con las columnas:<br/>
                    <code>firstName,lastName,email,beltLevel,phone</code>
                </p>
            `,
            icon: 'info',
            showCancelButton: true,
            showDenyButton: true,
            confirmButtonText: 'Seleccionar archivo CSV',
            denyButtonText: 'Descargar plantilla',
            cancelButtonText: 'Cancelar',
            confirmButtonColor: '#6c5ce7',
        });

        if (choice.isDenied) {
            const template = 'firstName,lastName,email,beltLevel,phone\nCarlos,Mendoza,carlos@ejemplo.com,Blanco,+593999999999\n';
            const blob = new Blob([template], { type: 'text/csv;charset=utf-8;' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = 'plantilla_alumnos.csv';
            a.click();
            URL.revokeObjectURL(url);
            return;
        }

        if (choice.isConfirmed) {
            fileInputRef.current?.click();
        }
    };

    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        e.target.value = '';
        if (!file) return;

        try {
            const text = await file.text();
            const lines = text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
            if (lines.length < 2) {
                Swal.fire('Archivo vacío', 'El CSV debe incluir cabecera y al menos una fila.', 'warning');
                return;
            }

            const headers = lines[0].split(',').map((h) => h.trim().replace(/^"|"$/g, ''));
            const rows = lines.slice(1).map((line) => {
                const cols = line.split(',').map((c) => c.trim().replace(/^"|"$/g, ''));
                const obj: Record<string, string> = {};
                headers.forEach((h, idx) => {
                    obj[h] = cols[idx] || '';
                });
                return {
                    firstName: obj.firstName || obj.nombre || '',
                    lastName: obj.lastName || obj.apellido || '',
                    email: obj.email || '',
                    beltLevel: obj.beltLevel || obj.cinturon || 'Blanco',
                    phone: obj.phone || obj.telefono || '',
                };
            }).filter((r) => r.firstName && r.lastName && r.email);

            if (rows.length === 0) {
                Swal.fire('Sin registros válidos', 'Verifica que cada fila tenga firstName, lastName y email.', 'warning');
                return;
            }

            const result = await studentsService.importStudents(rows);
            onImportSuccess?.();
            Swal.fire({
                icon: result.createdCount > 0 ? 'success' : 'warning',
                title: 'Importación completada',
                text: `Creados: ${result.createdCount} • Omitidos: ${result.skippedCount}`,
                confirmButtonColor: '#6c5ce7',
            });
        } catch (error: any) {
            Swal.fire('Error', error?.response?.data?.message || 'No se pudo procesar el archivo CSV.', 'error');
        }
    };

    return (
        <div className="theme-card-luxury p-6">
            <span
                className="pointer-events-none absolute top-0 left-0 h-[2.5px] w-24 bg-gradient-to-r from-[var(--theme-primary)] via-[var(--theme-gold)] to-transparent"
                aria-hidden="true"
            />
            <h3 className="text-base font-extrabold text-gray-900 mb-4 flex items-center gap-2.5">
                <span className="w-1 h-5 rounded-full bg-[var(--theme-primary)]" />
                <span>Acciones rápidas</span>
            </h3>
            <input
                ref={fileInputRef}
                type="file"
                accept=".csv,text/csv"
                className="hidden"
                onChange={handleFileChange}
            />

            <div className="space-y-2">
                <button
                    onClick={onNewStudent}
                    className="w-full flex items-center space-x-3 text-sm text-gray-700 hover:text-[var(--theme-primary)] hover:bg-red-50/70 p-2.5 rounded-xl transition-colors text-left group"
                >
                    <span className="theme-squircle-red w-8 h-8 rounded-xl text-white flex items-center justify-center -rotate-3 shrink-0 group-hover:scale-105 transition-transform">
                        <FiUserPlus className="text-sm" />
                    </span>
                    <span className="font-semibold">Nuevo alumno</span>
                </button>

                <button
                    onClick={handleImportClick}
                    className="w-full flex items-center space-x-3 text-sm text-gray-700 hover:text-[var(--theme-primary)] hover:bg-red-50/70 p-2.5 rounded-xl transition-colors text-left group"
                >
                    <span className="theme-squircle-gold w-8 h-8 rounded-xl text-white flex items-center justify-center -rotate-3 shrink-0 group-hover:scale-105 transition-transform">
                        <FiDownload className="text-sm" />
                    </span>
                    <span className="font-semibold">Importar alumnos</span>
                </button>

                <button
                    onClick={() => navigate('/club/courses')}
                    className="w-full flex items-center space-x-3 text-sm text-gray-700 hover:text-[var(--theme-primary)] hover:bg-red-50/70 p-2.5 rounded-xl transition-colors text-left group"
                >
                    <span className="theme-squircle-dark w-8 h-8 rounded-xl text-white flex items-center justify-center -rotate-3 shrink-0 group-hover:scale-105 transition-transform">
                        <FiUsers className="text-sm" />
                    </span>
                    <span className="font-semibold">Asignar a grupo</span>
                </button>

                <button
                    onClick={() => navigate('/club/taekwondo')}
                    className="w-full flex items-center space-x-3 text-sm text-gray-700 hover:text-[var(--theme-primary)] hover:bg-red-50/70 p-2.5 rounded-xl transition-colors text-left group"
                >
                    <span className="theme-squircle-gold w-8 h-8 rounded-xl text-white flex items-center justify-center -rotate-3 shrink-0 group-hover:scale-105 transition-transform">
                        <FiRefreshCw className="text-sm" />
                    </span>
                    <span className="font-semibold">Renovar membresías</span>
                </button>

                <button
                    onClick={() => navigate('/club/communication')}
                    className="w-full flex items-center space-x-3 text-sm text-gray-700 hover:text-[var(--theme-primary)] hover:bg-red-50/70 p-2.5 rounded-xl transition-colors text-left group"
                >
                    <span className="theme-squircle-red w-8 h-8 rounded-xl text-white flex items-center justify-center -rotate-3 shrink-0 group-hover:scale-105 transition-transform">
                        <FiMessageSquare className="text-sm" />
                    </span>
                    <span className="font-semibold">Enviar comunicado</span>
                </button>
            </div>
        </div>
    );
};
