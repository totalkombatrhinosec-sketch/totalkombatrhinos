import React, { useEffect, useState } from 'react';
import { BeltsMetricsRow } from './BeltsMetricsRow';
import { BeltsHistoryTable } from './BeltsHistoryTable';
import { BeltTimeChart } from './BeltTimeChart';
import { taekwondoService } from '../../../../services/taekwondo.service';
import type { BeltPromotion } from '../../../../types/taekwondo.types';
import { FiPrinter, FiAward, FiChevronDown } from 'react-icons/fi';
import { PromotionFormModal } from './PromotionFormModal';

import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import Swal from 'sweetalert2';

interface StudentBeltsTabProps {
    studentId?: string;
    currentBelt?: string;
    studentName?: string;
    onPromotionSuccess?: () => void;
}

export const StudentBeltsTab: React.FC<StudentBeltsTabProps> = ({ studentId, currentBelt, studentName, onPromotionSuccess }) => {
    const [promotions, setPromotions] = useState<BeltPromotion[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);

    const fetchPromotions = async () => {
        if (!studentId) return;
        setIsLoading(true);
        try {
            const res = await taekwondoService.getPromotions(studentId);
            setPromotions(res.data);
        } catch (err) {
            console.error('Error fetching promotions:', err);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchPromotions();
    }, [studentId]);

    const handleCreatePromotion = async (data: { toBeltName: string; date: string; notes?: string }) => {
        if (!studentId) return;
        await taekwondoService.createPromotion({
            studentId,
            ...data
        });
        await fetchPromotions();
        if (onPromotionSuccess) onPromotionSuccess();
    };

    const generarPdfHistorial = () => {
        try {
            const doc = new jsPDF();
            
            const capitalizedName = studentName
                ? studentName.split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join(' ')
                : 'Desconocido';
            
            // Título del documento
            doc.setFontSize(18);
            doc.text('Historial de Cinturones - Taekwondo', 14, 22);
            
            // Datos del alumno
            doc.setFontSize(11);
            doc.setTextColor(100);
            doc.text(`Alumno: ${capitalizedName}`, 14, 32);
            doc.text(`Cinturón Actual: ${currentBelt || 'Ninguno'}`, 14, 38);
            doc.text(`Fecha de Emisión: ${format(new Date(), "dd 'de' MMMM 'de' yyyy", { locale: es })}`, 14, 44);

            // Tabla de historial
            const tableColumn = ["#", "Grado Anterior", "Nuevo Grado", "Fecha Obtenida", "Notas"];
            const tableRows: any[] = [];

            promotions.forEach((promo, index) => {
                const promoDate = promo.date ? new Date(promo.date) : new Date();
                const promoData = [
                    promotions.length - index, // Número
                    promo.fromBelt?.name || '—',
                    promo.toBelt?.name || '—',
                    format(promoDate, "dd MMM yyyy", { locale: es }),
                    promo.notes || ''
                ];
                tableRows.push(promoData);
            });

            autoTable(doc, {
                head: [tableColumn],
                body: tableRows,
                startY: 52,
                styles: { fontSize: 10, cellPadding: 3 },
                headStyles: { fillColor: [185, 28, 28] },
                alternateRowStyles: { fillColor: [248, 249, 250] },
            });

            // Footer
            const pageCount = (doc as any).internal.getNumberOfPages();
            for (let i = 1; i <= pageCount; i++) {
                doc.setPage(i);
                doc.setFontSize(8);
                doc.setTextColor(150);
                doc.text(
                    `Página ${i} de ${pageCount}`,
                    doc.internal.pageSize.getWidth() / 2,
                    doc.internal.pageSize.getHeight() - 10,
                    { align: 'center' }
                );
            }

            const fileName = `Historial_Cinturones_${capitalizedName.replace(/\s+/g, '_')}.pdf`;
            doc.save(fileName);
        } catch (error) {
            console.error('Error generando PDF:', error);
            Swal.fire({
                icon: 'error',
                title: 'Error al generar el PDF',
                text: 'Hubo un problema al crear el archivo. Por favor, asegúrate de haber recargado la página e inténtalo de nuevo.'
            });
        }
    };

    return (
        <div className="flex flex-col h-full min-w-0">
            <div className="theme-card-luxury p-4 sm:p-5 mb-5 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <span
                    className="pointer-events-none absolute top-0 left-0 h-[2.5px] w-28 bg-gradient-to-r from-[var(--theme-primary)] via-[var(--theme-gold)] to-transparent"
                    aria-hidden="true"
                />
                <div>
                    <h2 className="text-xl font-extrabold text-gray-900 flex items-center gap-2.5 tracking-tight">
                        <span className="w-1 h-5 rounded-full bg-[var(--theme-primary)]" />
                        <span>Cinturones</span>
                    </h2>
                    <p className="text-xs text-gray-500 mt-0.5 pl-3.5">Historial y progreso de grados del alumno.</p>
                </div>
                <div className="flex flex-wrap items-center gap-2.5">
                    <button 
                        onClick={generarPdfHistorial}
                        className="bg-white border border-red-200 hover:border-red-300 hover:bg-red-50/50 text-[var(--theme-primary)] px-3.5 py-2 rounded-xl flex items-center gap-2 text-xs sm:text-sm font-semibold transition-all shadow-xs print:hidden"
                    >
                        <FiPrinter className="text-[var(--theme-primary)]" />
                        <span>Descargar PDF</span>
                    </button>
                    <button 
                        onClick={() => setIsModalOpen(true)}
                        className="theme-btn-primary hover:brightness-110 text-white px-4 py-2 rounded-xl flex items-center gap-2 transition-all font-bold text-xs sm:text-sm print:hidden"
                    >
                        <FiAward />
                        <span>Registrar promoción</span>
                    </button>
                </div>
            </div>

            <BeltsMetricsRow promotions={promotions} currentBelt={currentBelt} isLoading={isLoading} />

            <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
                <div className="xl:col-span-2 min-w-0 flex flex-col h-full">
                    <BeltsHistoryTable promotions={promotions} isLoading={isLoading} studentName={studentName} />
                </div>
                <div className="xl:col-span-1 min-w-0 flex flex-col gap-6">
                    <BeltTimeChart promotions={promotions} isLoading={isLoading} />
                </div>
            </div>

            <PromotionFormModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onSubmit={handleCreatePromotion}
                currentBelt={currentBelt || ''}
            />
        </div>
    );
};
