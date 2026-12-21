import React, { useEffect, useState } from 'react';
import { ExamsMetricsRow } from './ExamsMetricsRow';
import { ExamsHistoryTable } from './ExamsHistoryTable';
import { ExamsPerformanceBars } from './ExamsPerformanceBars';
import { NextExamRequirements } from './NextExamRequirements';
import { ExamFormModal } from './ExamFormModal';
import { taekwondoService } from '../../../../services/taekwondo.service';
import type { Exam, ExamStatus } from '../../../../types/taekwondo.types';
import { FiDownload, FiPlus, FiChevronDown } from 'react-icons/fi';

import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import Swal from 'sweetalert2';

interface StudentExamsTabProps {
    studentId?: string;
    studentName?: string;
}

export const StudentExamsTab: React.FC<StudentExamsTabProps> = ({ studentId, studentName }) => {
    const [exams, setExams] = useState<Exam[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);

    const fetchExams = async () => {
        if (!studentId) return;
        setIsLoading(true);
        try {
            const res = await taekwondoService.getExams(studentId);
            setExams(res.data);
        } catch (err) {
            console.error('Error fetching exams:', err);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchExams();
    }, [studentId]);

    const handleCreateExam = async (data: { 
        targetBeltId: string; 
        date: string; 
        status: ExamStatus; 
        score?: number; 
        evaluator?: string; 
        notes?: string 
    }) => {
        if (!studentId) return;
        await taekwondoService.createExam({
            studentId,
            ...data
        });
        await fetchExams();
        Swal.fire({
            icon: 'success',
            title: 'Examen guardado',
            toast: true,
            position: 'top-end',
            showConfirmButton: false,
            timer: 3000
        });
    };

    const generarPdfReporte = () => {
        try {
            const doc = new jsPDF();
            
            const capitalizedName = studentName
                ? studentName.split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join(' ')
                : 'Desconocido';
            
            doc.setFontSize(18);
            doc.text('Reporte de Exámenes - Taekwondo', 14, 22);
            
            doc.setFontSize(11);
            doc.setTextColor(100);
            doc.text(`Alumno: ${capitalizedName}`, 14, 32);
            doc.text(`Fecha de Emisión: ${format(new Date(), "dd 'de' MMMM 'de' yyyy", { locale: es })}`, 14, 38);

            const tableColumn = ["Fecha", "Grado Evaluado", "Puntaje", "Estado", "Evaluador"];
            const tableRows: any[] = [];

            exams.forEach((exam) => {
                const examDate = exam.date ? new Date(exam.date) : new Date();
                
                let estadoStr = '';
                if (exam.status === 'PASSED') estadoStr = 'Aprobado';
                else if (exam.status === 'FAILED') estadoStr = 'Reprobado';
                else estadoStr = 'Pendiente';

                const rowData = [
                    format(examDate, "dd MMM yyyy", { locale: es }),
                    exam.targetBelt?.name || '—',
                    exam.score != null ? `${exam.score}/100` : '—',
                    estadoStr,
                    exam.evaluator || '—'
                ];
                tableRows.push(rowData);
            });

            autoTable(doc, {
                head: [tableColumn],
                body: tableRows,
                startY: 46,
                styles: { fontSize: 10, cellPadding: 3 },
                headStyles: { fillColor: [225, 29, 42] },
                alternateRowStyles: { fillColor: [248, 249, 250] },
            });

            const fileName = `Examenes_${capitalizedName.replace(/\s+/g, '_')}.pdf`;
            doc.save(fileName);
        } catch (error) {
            console.error('Error generando PDF:', error);
            Swal.fire({
                icon: 'error',
                title: 'Error',
                text: 'Hubo un problema al generar el reporte de exámenes.'
            });
        }
    };

    return (
        <div className="flex flex-col h-full min-w-0">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-2 gap-4">
                <div>
                    <h2 className="text-2xl font-extrabold text-gray-900 tracking-tight flex items-center gap-2.5">
                        <span className="w-1.5 h-6 rounded-full bg-gradient-to-b from-[var(--theme-primary)] to-[var(--theme-gold)]" />
                        <span>Exámenes</span>
                    </h2>
                    <p className="text-sm text-gray-500 mt-1">Historial de evaluaciones teóricas y prácticas.</p>
                </div>
                <div className="flex items-center gap-3">
                    <button 
                        onClick={generarPdfReporte}
                        className="bg-white border border-gray-200 hover:border-[var(--theme-gold)]/70 hover:bg-amber-50/30 text-gray-700 px-4 py-2.5 rounded-xl flex items-center gap-2 text-sm font-semibold transition-all shadow-sm"
                    >
                        <FiDownload className="text-[var(--theme-primary)]" />
                        <span>Descargar reporte</span>
                    </button>
                    <button 
                        onClick={() => setIsModalOpen(true)}
                        className="bg-gradient-to-r from-[var(--theme-primary)] to-[var(--theme-primary-dark)] hover:brightness-110 text-white px-4 py-2.5 rounded-xl flex items-center gap-2 shadow-md shadow-red-600/20 transition-all font-semibold text-sm"
                    >
                        <FiPlus />
                        <span>Programar examen</span>
                        <FiChevronDown className="ml-0.5 opacity-80" />
                    </button>
                </div>
            </div>

            <ExamsMetricsRow exams={exams} isLoading={isLoading} />

            <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
                <div className="xl:col-span-2 min-w-0 flex flex-col h-full">
                    <ExamsHistoryTable exams={exams} isLoading={isLoading} />
                </div>
                <div className="xl:col-span-1 min-w-0 flex flex-col gap-6">
                    <ExamsPerformanceBars exams={exams} />
                    <NextExamRequirements exams={exams} />
                </div>
            </div>

            <ExamFormModal 
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onSubmit={handleCreateExam}
            />
        </div>
    );
};
