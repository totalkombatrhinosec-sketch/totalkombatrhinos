import React, { useState, useEffect } from 'react';
import { ClassesMetricsRow } from './ClassesMetricsRow';
import { WeeklyScheduleCard } from './WeeklyScheduleCard';
import { AssignedGroupsWidget } from './AssignedGroupsWidget';
import { FiDownload, FiPlus, FiLoader } from 'react-icons/fi';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { studentsService, StudentClassGroup } from '../../../../services/students.service';
import { classesService } from '../../../../services/classes.service';
import Swal from 'sweetalert2';

interface Props {
    studentId?: string;
}

export const StudentClassesTab: React.FC<Props> = ({ studentId }) => {
    const [classes, setClasses] = useState<StudentClassGroup[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);

    const fetchClasses = async () => {
        if (!studentId) return;
        setIsLoading(true);
        try {
            const data = await studentsService.getClasses(studentId);
            setClasses(data || []);
        } catch (error) {
            console.error('Error fetching student classes:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const handleAssignNewGroup = async () => {
        if (!studentId) return;
        try {
            const res = await classesService.getAll();
            const assignedIds = classes.map(c => c.classGroupId);
            const filtered = (res.data || []).filter(c => !assignedIds.includes(c.id));
            
            if (filtered.length === 0) {
                Swal.fire('Información', 'No hay grupos disponibles para asignar o el alumno ya está en todos.', 'info');
                return;
            }

            const options: Record<string, string> = {};
            filtered.forEach(c => {
                const t = c.scheduleTemplate;
                const scheduleText = t ? ` (${t.daysOfWeek?.map((d: string) => d.substring(0, 3)).join('-')} ${t.startTime?.substring(0,5)} - ${t.endTime?.substring(0,5)})` : '';
                options[c.id] = `${c.name}${scheduleText}`;
            });

            const { value: selectedId, isConfirmed } = await Swal.fire({
                title: 'Asignar a nuevo grupo',
                text: 'Seleccione el grupo al que desea inscribir al alumno',
                input: 'select',
                inputOptions: options,
                inputPlaceholder: 'Seleccionar grupo...',
                showCancelButton: true,
                confirmButtonText: 'Asignar',
                cancelButtonText: 'Cancelar',
                inputValidator: (value) => {
                    return new Promise((resolve) => {
                        if (value) {
                            resolve(null);
                        } else {
                            resolve('Debe seleccionar un grupo');
                        }
                    });
                }
            });

            if (isConfirmed && selectedId) {
                await studentsService.assignClass(studentId, selectedId);
                Swal.fire('Éxito', 'Alumno asignado correctamente', 'success');
                fetchClasses();
            }
        } catch (error: any) {
            Swal.fire('Error', error?.response?.data?.message || 'No se pudo cargar o asignar el grupo', 'error');
        }
    };

    const handleDownloadPDF = async () => {
        setIsGeneratingPdf(true);
        try {
            // Small delay to allow React to render the loading spinner
            await new Promise(r => setTimeout(r, 50));

            const doc = new jsPDF();
            
            // Header
            doc.setFontSize(20);
            doc.setTextColor(40, 40, 40);
            doc.text('Reporte de Clases y Horarios', 14, 22);
            
            doc.setFontSize(10);
            doc.setTextColor(100, 100, 100);
            doc.text(`Fecha de emisión: ${new Date().toLocaleDateString('es-ES')}`, 14, 30);
            
            // Tabla 1: Grupos Asignados
            doc.setFontSize(14);
            doc.setTextColor(60, 60, 60);
            doc.text('Grupos Asignados', 14, 45);
            
            const gruposData = classes.map(c => {
                const grp = c.classGroup;
                return [
                    grp?.name || 'N/A',
                    grp?.level || 'N/A',
                    grp?.beltColor || 'Todos',
                    grp?.instructorName || 'N/A'
                ];
            });

            autoTable(doc, {
                startY: 50,
                head: [['Grupo', 'Nivel', 'Cinturones', 'Profesor']],
                body: gruposData,
                theme: 'striped',
                headStyles: { fillColor: [108, 92, 231] } // #6c5ce7
            });

            // Tabla 2: Cronograma
            const finalY = (doc as any).lastAutoTable.finalY || 50;
            doc.setFontSize(14);
            doc.text('Cronograma Semanal', 14, finalY + 15);

            const daysOrder = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];
            const builtSchedule = daysOrder.map(day => ({ day, sessions: [] as any[] }));
            
            classes.forEach(c => {
                const grp = c.classGroup;
                if (!grp || !grp.scheduleTemplate) return;
                const t = grp.scheduleTemplate;
                t.daysOfWeek?.forEach((d: string) => {
                    const dayObj = builtSchedule.find(x => x.day === d);
                    if (dayObj) {
                        dayObj.sessions.push({
                            time: `${t.startTime.substring(0, 5)} - ${t.endTime.substring(0, 5)}`,
                            group: grp.name,
                            instructor: grp.instructorName || 'No asignado'
                        });
                    }
                });
            });

            const scheduleData: any[] = [];
            builtSchedule.forEach(d => {
                d.sessions.sort((a, b) => a.time.localeCompare(b.time));
                d.sessions.forEach(s => {
                    scheduleData.push([d.day, s.time, s.group, s.instructor]);
                });
            });

            if (scheduleData.length > 0) {
                autoTable(doc, {
                    startY: finalY + 20,
                    head: [['Día', 'Horario', 'Grupo', 'Profesor']],
                    body: scheduleData,
                    theme: 'striped',
                    headStyles: { fillColor: [225, 29, 42] }
                });
            } else {
                doc.setFontSize(10);
                doc.text('No hay horarios registrados.', 14, finalY + 25);
            }

            doc.save('horario_clases.pdf');
        } catch (error) {
            console.error('Error generating PDF:', error);
            Swal.fire('Error', 'No se pudo generar el PDF', 'error');
        } finally {
            setIsGeneratingPdf(false);
        }
    };

    useEffect(() => {
        fetchClasses();
    }, [studentId]);

    return (
        <div className="flex flex-col h-full min-w-0">
            {/* Header & Actions */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-2 gap-4">
                <div>
                    <h2 className="text-2xl font-extrabold text-gray-900 tracking-tight flex items-center gap-2.5">
                        <span className="w-1.5 h-6 rounded-full bg-gradient-to-b from-[var(--theme-primary)] to-[var(--theme-gold)]" />
                        <span>Clases y Horarios</span>
                    </h2>
                    <p className="text-sm text-gray-500 mt-1">Grupos asignados y cronograma de entrenamiento.</p>
                </div>
                
                <div className="flex items-center gap-3">
                    <button 
                        onClick={handleDownloadPDF}
                        disabled={isGeneratingPdf}
                        className="bg-white border border-gray-200 hover:border-[var(--theme-gold)]/70 hover:bg-amber-50/30 text-gray-700 px-4 py-2.5 rounded-xl flex items-center gap-2 text-sm font-semibold transition-all shadow-sm disabled:opacity-50"
                    >
                        {isGeneratingPdf ? <FiLoader className="text-[var(--theme-primary)] animate-spin" /> : <FiDownload className="text-[var(--theme-primary)]" />}
                        <span>{isGeneratingPdf ? 'Generando...' : 'Descargar PDF'}</span>
                    </button>
                    <button 
                        onClick={handleAssignNewGroup}
                        className="bg-gradient-to-r from-[var(--theme-primary)] to-[var(--theme-primary-dark)] hover:brightness-110 text-white px-4 py-2.5 rounded-xl flex items-center gap-2 shadow-md shadow-red-600/20 transition-all font-semibold text-sm"
                    >
                        <FiPlus />
                        <span>Asignar a nuevo grupo</span>
                    </button>
                </div>
            </div>
            
            <ClassesMetricsRow classes={classes} />
            
            <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 items-start">
                <div className="xl:col-span-2 min-w-0">
                    <WeeklyScheduleCard classes={classes} isLoading={isLoading} />
                </div>
                <div className="xl:col-span-1 min-w-0">
                    <AssignedGroupsWidget classes={classes} isLoading={isLoading} studentId={studentId} onUnassign={fetchClasses} />
                </div>
            </div>
        </div>
    );
};
