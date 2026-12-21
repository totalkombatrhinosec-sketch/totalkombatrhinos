import React, { useEffect, useState } from 'react';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import Swal from 'sweetalert2';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { AttendanceMetricsRow } from './AttendanceMetricsRow';
import { AttendanceFilters } from './AttendanceFilters';
import { AttendanceHistoryTable } from './AttendanceHistoryTable';
import { AttendanceWeeklyChart } from './AttendanceWeeklyChart';
import { attendanceService } from '../../../../services/attendance.service';
import type { Attendance } from '../../../../types/attendance.types';
import { FiDownload, FiFileText, FiPrinter, FiPlus } from 'react-icons/fi';
import { ManualAttendanceModal } from './ManualAttendanceModal';

const STATUS_LABELS: Record<string, string> = {
    PRESENT: 'Presente',
    ABSENT: 'Ausente',
    LATE: 'Tardanza',
    EXCUSED: 'Justificado',
};

interface StudentAttendanceTabProps {
    studentId?: string;
}

export const StudentAttendanceTab: React.FC<StudentAttendanceTabProps> = ({ studentId }) => {
    const [attendance, setAttendance] = useState<Attendance[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [dateFilter, setDateFilter] = useState<{ startDate?: string; endDate?: string; status?: string }>({});
    const [isModalOpen, setIsModalOpen] = useState(false);

    const fetchAttendance = async () => {
        if (!studentId) return;
        setIsLoading(true);
        try {
            const res = await attendanceService.getByStudent(studentId, {
                limit: 200,
                ...dateFilter,
            });
            setAttendance(res.data);
        } catch (err) {
            console.error('Error fetching attendance:', err);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchAttendance();
    }, [studentId, dateFilter]);

    const getFilterSummary = () => {
        const parts: string[] = [];
        if (dateFilter.startDate) parts.push(`Desde: ${dateFilter.startDate}`);
        if (dateFilter.endDate) parts.push(`Hasta: ${dateFilter.endDate}`);
        if (dateFilter.status) parts.push(`Estado: ${STATUS_LABELS[dateFilter.status] || dateFilter.status}`);
        return parts.length > 0 ? parts.join(' | ') : 'Todos los registros (sin filtros)';
    };

    const getFormattedRows = () =>
        attendance.map((a) => {
            const dateStr = a.date
                ? format(new Date(`${String(a.date).split('T')[0]}T12:00:00`), 'dd/MM/yyyy', { locale: es })
                : '—';
            const className = a.class?.name ?? 'Clase general';
            const statusLabel = STATUS_LABELS[a.status] || a.status;
            const points = a.pointsEarned ? `+${a.pointsEarned}` : '0';
            const notes = a.notes ?? '—';
            return { dateStr, className, statusLabel, points, notes };
        });

    const handleExportExcel = () => {
        if (attendance.length === 0) {
            Swal.fire('Sin registros', 'No hay registros de asistencia para exportar con los filtros aplicados.', 'info');
            return;
        }
        const rows = getFormattedRows();
        const escapeHtml = (val: string) =>
            val.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

        const html = `
            <html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns="http://www.w3.org/TR/REC-html40">
            <head><meta charset="UTF-8" /></head>
            <body>
                <h3>Reporte de Asistencia del Alumno</h3>
                <p><strong>Filtros aplicados:</strong> ${escapeHtml(getFilterSummary())}</p>
                <p><strong>Total de registros:</strong> ${rows.length}</p>
                <table border="1" cellspacing="0" cellpadding="6">
                    <thead>
                        <tr style="background-color:#b91c1c;color:#ffffff;font-weight:bold;">
                            <th>Fecha</th>
                            <th>Clase / Grupo</th>
                            <th>Estado</th>
                            <th>Puntos</th>
                            <th>Nota</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${rows
                            .map(
                                (r) => `<tr>
                                    <td>${escapeHtml(r.dateStr)}</td>
                                    <td>${escapeHtml(r.className)}</td>
                                    <td>${escapeHtml(r.statusLabel)}</td>
                                    <td>${escapeHtml(r.points)}</td>
                                    <td>${escapeHtml(r.notes)}</td>
                                </tr>`
                            )
                            .join('')}
                    </tbody>
                </table>
            </body>
            </html>
        `;
        const blob = new Blob(['\uFEFF', html], { type: 'application/vnd.ms-excel;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `asistencia_alumno_${new Date().toISOString().slice(0, 10)}.xls`;
        a.click();
        URL.revokeObjectURL(url);
    };

    const handleExportPDF = () => {
        if (attendance.length === 0) {
            Swal.fire('Sin registros', 'No hay registros de asistencia para exportar con los filtros aplicados.', 'info');
            return;
        }
        const rows = getFormattedRows();
        const doc = new jsPDF();

        // Header banner
        doc.setFillColor(185, 28, 28);
        doc.rect(0, 0, 210, 28, 'F');
        doc.setTextColor(255, 255, 255);
        doc.setFontSize(16);
        doc.text('Reporte de Asistencia del Alumno', 14, 13);
        doc.setFontSize(9);
        doc.text(`Generado: ${format(new Date(), 'dd/MM/yyyy HH:mm')}  |  Filtros: ${getFilterSummary()}`, 14, 21);

        // Summary
        const present = attendance.filter(a => a.status === 'PRESENT').length;
        const late = attendance.filter(a => a.status === 'LATE').length;
        const excused = attendance.filter(a => a.status === 'EXCUSED').length;
        const absent = attendance.filter(a => a.status === 'ABSENT').length;

        doc.setTextColor(55, 65, 81);
        doc.setFontSize(10);
        doc.text(
            `Total: ${attendance.length}   |   Presentes: ${present}   |   Tardanzas: ${late}   |   Justificadas: ${excused}   |   Ausencias: ${absent}`,
            14,
            37
        );

        autoTable(doc, {
            startY: 43,
            head: [['Fecha', 'Clase / Grupo', 'Estado', 'Puntos', 'Nota']],
            body: rows.map(r => [r.dateStr, r.className, r.statusLabel, r.points, r.notes]),
            headStyles: { fillColor: [185, 28, 28], textColor: [255, 255, 255], fontStyle: 'bold' },
            alternateRowStyles: { fillColor: [249, 250, 251] },
            styles: { fontSize: 9, cellPadding: 3 },
        });

        doc.save(`asistencia_alumno_${new Date().toISOString().slice(0, 10)}.pdf`);
    };

    const handlePrint = () => {
        if (attendance.length === 0) {
            Swal.fire('Sin registros', 'No hay registros de asistencia para imprimir con los filtros aplicados.', 'info');
            return;
        }
        const rows = getFormattedRows();
        const printWin = window.open('', '_blank', 'width=900,height=650');
        if (!printWin) {
            window.print();
            return;
        }
        const escapeHtml = (val: string) =>
            val.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

        printWin.document.write(`
            <html>
            <head>
                <title>Reporte de Asistencia</title>
                <style>
                    body { font-family: system-ui, -apple-system, sans-serif; padding: 28px; color: #111827; }
                    h1 { margin: 0 0 6px; font-size: 20px; color: #b91c1c; }
                    .meta { font-size: 12px; color: #4b5563; margin-bottom: 18px; }
                    table { width: 100%; border-collapse: collapse; font-size: 12px; }
                    th { background: #b91c1c; color: #fff; text-align: left; padding: 9px 10px; }
                    td { border-bottom: 1px solid #e5e7eb; padding: 8px 10px; }
                    tr:nth-child(even) td { background: #f9fafb; }
                </style>
            </head>
            <body>
                <h1>Reporte de Asistencia del Alumno</h1>
                <div class="meta">
                    <strong>Filtros:</strong> ${escapeHtml(getFilterSummary())} &nbsp;|&nbsp;
                    <strong>Total:</strong> ${rows.length} registros &nbsp;|&nbsp;
                    <strong>Fecha:</strong> ${format(new Date(), 'dd/MM/yyyy HH:mm')}
                </div>
                <table>
                    <thead>
                        <tr>
                            <th>Fecha</th>
                            <th>Clase / Grupo</th>
                            <th>Estado</th>
                            <th>Puntos</th>
                            <th>Nota</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${rows
                            .map(
                                (r) => `<tr>
                                    <td>${escapeHtml(r.dateStr)}</td>
                                    <td>${escapeHtml(r.className)}</td>
                                    <td>${escapeHtml(r.statusLabel)}</td>
                                    <td>${escapeHtml(r.points)}</td>
                                    <td>${escapeHtml(r.notes)}</td>
                                </tr>`
                            )
                            .join('')}
                    </tbody>
                </table>
            </body>
            </html>
        `);
        printWin.document.close();
        printWin.focus();
        setTimeout(() => {
            printWin.print();
        }, 250);
    };

    return (
        <div className="flex flex-col h-full min-w-0">
            {/* Header & Actions */}
            <div className="theme-card-luxury p-4 sm:p-5 mb-5 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <span
                    className="pointer-events-none absolute top-0 left-0 h-[2.5px] w-28 bg-gradient-to-r from-[var(--theme-primary)] via-[var(--theme-gold)] to-transparent"
                    aria-hidden="true"
                />
                <div>
                    <h2 className="text-xl font-extrabold text-gray-900 flex items-center gap-2.5 tracking-tight">
                        <span className="w-1 h-5 rounded-full bg-[var(--theme-primary)]" />
                        <span>Asistencia</span>
                    </h2>
                    <p className="text-xs text-gray-500 mt-0.5 pl-3.5">Historial, rachas y control de clases del alumno.</p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                    <button
                        type="button"
                        onClick={handleExportExcel}
                        className="bg-white border border-emerald-200 hover:border-emerald-300 hover:bg-emerald-50/50 text-emerald-700 px-3.5 py-2 rounded-xl flex items-center gap-2 text-xs sm:text-sm font-semibold transition-all shadow-xs"
                    >
                        <FiDownload className="text-emerald-600" />
                        <span>Excel</span>
                    </button>
                    <button
                        type="button"
                        onClick={handleExportPDF}
                        className="bg-white border border-red-200 hover:border-red-300 hover:bg-red-50/50 text-[var(--theme-primary)] px-3.5 py-2 rounded-xl flex items-center gap-2 text-xs sm:text-sm font-semibold transition-all shadow-xs"
                    >
                        <FiFileText className="text-[var(--theme-primary)]" />
                        <span>PDF</span>
                    </button>
                    <button
                        type="button"
                        onClick={handlePrint}
                        className="bg-white border border-gray-200 hover:border-gray-300 hover:bg-gray-50 text-gray-700 px-3.5 py-2 rounded-xl flex items-center gap-2 text-xs sm:text-sm font-semibold transition-all shadow-xs"
                    >
                        <FiPrinter className="text-[#b47b16]" />
                        <span>Imprimir</span>
                    </button>
                    <button
                        type="button"
                        onClick={() => setIsModalOpen(true)}
                        className="theme-btn-primary hover:brightness-110 text-white px-4 py-2 rounded-xl flex items-center gap-2 transition-all font-bold text-xs sm:text-sm"
                    >
                        <FiPlus />
                        <span>Registrar asistencia</span>
                    </button>
                </div>
            </div>

            <AttendanceMetricsRow attendance={attendance} isLoading={isLoading} />
            <AttendanceFilters onFilterChange={setDateFilter} />

            <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
                <div className="xl:col-span-2 min-w-0">
                    <AttendanceHistoryTable
                        attendance={attendance}
                        isLoading={isLoading}
                        hasActiveFilters={Boolean(dateFilter.startDate || dateFilter.endDate || dateFilter.status)}
                    />
                </div>
                <div className="xl:col-span-1 min-w-0 flex flex-col gap-6">
                    <AttendanceWeeklyChart attendance={attendance} />
                </div>
            </div>

            {studentId && (
                <ManualAttendanceModal
                    isOpen={isModalOpen}
                    onClose={() => setIsModalOpen(false)}
                    onSuccess={fetchAttendance}
                    studentId={studentId}
                />
            )}
        </div>
    );
};
