import React, { useEffect, useState } from 'react';
import { PaymentsMetricsRow } from './PaymentsMetricsRow';
import { PendingChargesWidget } from './PendingChargesWidget';
import { YearlyPaymentsSummary } from './YearlyPaymentsSummary';
import { PaymentFormModal } from './PaymentFormModal';
import { paymentsService } from '../../../../services/payments.service';
import type { Payment } from '../../../../types/payments.types';
import { FiDownload, FiPlus, FiCheckCircle, FiClock, FiAlertCircle } from 'react-icons/fi';
import { format, parseISO } from 'date-fns';
import { es } from 'date-fns/locale';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import Swal from 'sweetalert2';

interface StudentPaymentsTabProps {
    studentId?: string;
    studentName?: string;
}

const STATUS_STYLES: Record<string, { label: string; classes: string }> = {
    PAID: { label: 'Pagado', classes: 'bg-green-50 text-green-600 border-green-200' },
    PENDING: { label: 'Pendiente', classes: 'bg-amber-50 text-amber-600 border-amber-200' },
    OVERDUE: { label: 'Vencido', classes: 'bg-red-50 text-red-600 border-red-200' },
    CANCELLED: { label: 'Cancelado', classes: 'bg-gray-50 text-gray-500 border-gray-200' },
};

const STATUS_ICONS: Record<string, React.ReactNode> = {
    PAID: <FiCheckCircle className="text-green-500" />,
    PENDING: <FiClock className="text-amber-500" />,
    OVERDUE: <FiAlertCircle className="text-red-500" />,
};

export const StudentPaymentsTab: React.FC<StudentPaymentsTabProps> = ({ studentId, studentName }) => {
    const [payments, setPayments] = useState<Payment[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);

    const fetchPayments = async () => {
        if (!studentId) return;
        setIsLoading(true);
        try {
            const response = await paymentsService.getByStudent(studentId);
            setPayments(response.data);
        } catch (err) {
            console.error('Error fetching payments:', err);
        } finally {
            setIsLoading(false);
        }
    };
    useEffect(() => {
        fetchPayments();
    }, [studentId]);

    const handleCreatePayment = async (data: { concept: string; amount: number; dueDate: string }) => {
        if (!studentId) return;
        try {
            await paymentsService.create({
                studentId,
                ...data
            });
            await fetchPayments();
            Swal.fire({ icon: 'success', title: 'Cobro registrado', toast: true, position: 'top-end', showConfirmButton: false, timer: 3000 });
        } catch (error) {
            console.error('Error creating payment:', error);
            Swal.fire({ icon: 'error', title: 'Error', text: 'No se pudo registrar el cobro.' });
        }
    };

    const handleMarkAsPaid = async (id: string) => {
        try {
            await paymentsService.markAsPaid(id);
            setPayments(prev => prev.map(p => p.id === id ? { ...p, status: 'PAID' as any } : p));
        } catch (err) {
            console.error('Error marking as paid:', err);
        }
    };

    const generarPdfEstadoCuenta = () => {
        try {
            const doc = new jsPDF();
            const capitalizedName = studentName ? studentName.split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join(' ') : 'Desconocido';
            
            doc.setFontSize(18);
            doc.text('Estado de Cuenta - Taekwondo', 14, 22);
            
            doc.setFontSize(11);
            doc.setTextColor(100);
            doc.text(`Alumno: ${capitalizedName}`, 14, 32);
            doc.text(`Fecha de Emisión: ${format(new Date(), "dd 'de' MMMM 'de' yyyy", { locale: es })}`, 14, 38);

            const tableColumn = ["Fecha", "Concepto", "Monto", "Estado"];
            const tableRows: any[] = [];

            payments.forEach((payment) => {
                const style = STATUS_STYLES[payment.status] ?? STATUS_STYLES['PENDING'];
                const date = payment.paidAt || payment.dueDate;
                const dateStr = date ? format(parseISO(date), 'dd MMM yyyy', { locale: es }) : '—';

                const rowData = [
                    dateStr,
                    payment.concept ?? 'Mensualidad',
                    `$${Number(payment.amount).toFixed(2)}`,
                    style.label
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

            doc.save(`Estado_Cuenta_${capitalizedName.replace(/\s+/g, '_')}.pdf`);
        } catch (error) {
            console.error('Error generando PDF:', error);
            Swal.fire({ icon: 'error', title: 'Error', text: 'No se pudo generar el estado de cuenta.' });
        }
    };

    const descargarReciboIndividual = (payment: Payment) => {
        try {
            const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: [100, 150] }); // Ticket size
            const capitalizedName = studentName ? studentName.split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join(' ') : 'Desconocido';
            
            doc.setFontSize(16);
            doc.setTextColor(225, 29, 42);
            doc.text('RECIBO DE PAGO', 50, 20, { align: 'center' });
            
            doc.setFontSize(10);
            doc.setTextColor(100);
            doc.text(`Recibo #: ${payment.id.slice(0, 8).toUpperCase()}`, 50, 30, { align: 'center' });
            doc.text(`Fecha: ${payment.paidAt ? format(parseISO(payment.paidAt), "dd MMM yyyy HH:mm", { locale: es }) : '—'}`, 50, 36, { align: 'center' });
            
            doc.line(10, 45, 90, 45); // line
            
            doc.setTextColor(50);
            doc.setFontSize(11);
            doc.text('Alumno:', 10, 55);
            doc.text(capitalizedName, 10, 61);
            
            doc.text('Concepto:', 10, 75);
            doc.text(payment.concept ?? 'Mensualidad', 10, 81);
            
            doc.text('Monto Pagado:', 10, 95);
            doc.setFontSize(16);
            doc.setTextColor(46, 204, 113); // Green
            doc.text(`$${Number(payment.amount).toFixed(2)}`, 10, 103);
            
            doc.line(10, 115, 90, 115); // line
            
            doc.setFontSize(9);
            doc.setTextColor(150);
            doc.text('¡Gracias por su puntualidad!', 50, 125, { align: 'center' });
            
            doc.save(`Recibo_${payment.id.slice(0, 8)}.pdf`);
        } catch (error) {
            console.error('Error generando recibo:', error);
            Swal.fire({ icon: 'error', title: 'Error', text: 'No se pudo generar el recibo.' });
        }
    };

    const pendingPayments = payments.filter(p => p.status === 'PENDING' || p.status === 'OVERDUE');

    return (
        <div className="flex flex-col h-full min-w-0">
            {/* Header & Actions */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-2 gap-4">
                <div>
                    <h2 className="text-2xl font-extrabold text-gray-900 tracking-tight flex items-center gap-2.5">
                        <span className="w-1.5 h-6 rounded-full bg-gradient-to-b from-[var(--theme-primary)] to-[var(--theme-gold)]" />
                        <span>Pagos y Facturación</span>
                    </h2>
                    <p className="text-sm text-gray-500 mt-1">Historial de transacciones y estado de cuenta.</p>
                </div>

                <div className="flex items-center gap-3">
                    <button 
                        onClick={generarPdfEstadoCuenta}
                        className="bg-white border border-gray-200 hover:border-[var(--theme-gold)]/70 hover:bg-amber-50/30 text-gray-700 px-4 py-2.5 rounded-xl flex items-center gap-2 text-sm font-semibold transition-all shadow-sm"
                    >
                        <FiDownload className="text-[var(--theme-primary)]" />
                        <span>Estado de cuenta</span>
                    </button>
                    <button 
                        onClick={() => setIsModalOpen(true)}
                        className="bg-gradient-to-r from-[var(--theme-primary)] to-[var(--theme-primary-dark)] hover:brightness-110 text-white px-4 py-2.5 rounded-xl flex items-center gap-2 shadow-md shadow-red-600/20 transition-all font-semibold text-sm"
                    >
                        <FiPlus />
                        <span>Registrar pago</span>
                    </button>
                </div>
            </div>

            <PaymentsMetricsRow payments={payments} isLoading={isLoading} />

            <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
                {/* Payments History Table */}
                <div className="xl:col-span-2 min-w-0 flex flex-col h-full">
                    <div className="theme-card-luxury overflow-hidden flex flex-col min-w-0">
                        <span className="pointer-events-none absolute top-0 left-0 h-[2.5px] w-28 bg-gradient-to-r from-[var(--theme-primary)] via-[var(--theme-gold)] to-transparent" aria-hidden="true" />
                        <div className="p-5 border-b border-gray-100 flex justify-between items-center">
                            <h3 className="font-extrabold text-gray-900 flex items-center gap-2">
                                <span className="w-1 h-4 rounded-full bg-[var(--theme-primary)]" />
                                <span>Historial de Transacciones</span>
                            </h3>
                            <span className="text-xs font-semibold text-gray-500 bg-gray-50 border border-gray-200/80 px-2.5 py-1 rounded-full">{payments.length} registros</span>
                        </div>

                        <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse min-w-[600px]">
                                <thead>
                                    <tr className="border-b border-gray-100 text-[10px] uppercase tracking-wider text-gray-400 font-semibold bg-gray-50/50">
                                        <th className="p-4">Fecha</th>
                                        <th className="p-4">Concepto</th>
                                        <th className="p-4 text-right">Monto</th>
                                        <th className="p-4 text-center">Estado</th>
                                        <th className="p-4 text-center">Acción</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-50 text-sm">
                                    {isLoading ? (
                                        Array.from({ length: 5 }).map((_, i) => (
                                            <tr key={i} className="animate-pulse">
                                                <td className="p-4"><div className="w-20 h-3 bg-gray-100 rounded" /></td>
                                                <td className="p-4"><div className="w-32 h-3 bg-gray-100 rounded" /></td>
                                                <td className="p-4 text-right"><div className="w-14 h-3 bg-gray-100 rounded ml-auto" /></td>
                                                <td className="p-4 text-center"><div className="w-16 h-5 bg-gray-100 rounded-full mx-auto" /></td>
                                                <td className="p-4 text-center"><div className="w-6 h-6 bg-gray-100 rounded mx-auto" /></td>
                                            </tr>
                                        ))
                                    ) : payments.length === 0 ? (
                                        <tr>
                                            <td colSpan={5} className="py-16 text-center text-gray-400">
                                                <FiClock className="text-3xl mx-auto mb-2 opacity-40" />
                                                <p className="font-semibold text-sm">Sin historial de pagos</p>
                                            </td>
                                        </tr>
                                    ) : (
                                        payments.map((payment) => {
                                            const style = STATUS_STYLES[payment.status] ?? STATUS_STYLES['PENDING'];
                                            const icon = STATUS_ICONS[payment.status];
                                            const date = payment.paidAt || payment.dueDate;
                                            const dateStr = date ? format(parseISO(date), 'dd MMM yyyy', { locale: es }) : '—';

                                            return (
                                                <tr key={payment.id} className="hover:bg-gray-50/50 transition-colors group">
                                                    <td className="p-4">
                                                        <p className="font-semibold text-gray-800">{dateStr}</p>
                                                        <p className="text-[10px] text-gray-400">#{payment.id.slice(0, 8)}</p>
                                                    </td>
                                                    <td className="p-4 font-medium text-gray-700">{payment.concept ?? 'Mensualidad'}</td>
                                                    <td className="p-4 text-right font-bold text-gray-800">
                                                        ${Number(payment.amount).toFixed(2)}
                                                    </td>
                                                    <td className="p-4 text-center">
                                                        <span className={`px-2.5 py-1 rounded-md border font-semibold text-[11px] flex items-center justify-center gap-1 w-fit mx-auto ${style.classes}`}>
                                                            {icon} {style.label}
                                                        </span>
                                                    </td>
                                                    <td className="p-4 text-center">
                                                        {(payment.status === 'PENDING' || payment.status === 'OVERDUE') && (
                                                            <button
                                                                onClick={() => handleMarkAsPaid(payment.id)}
                                                                className="text-[11px] font-bold text-[var(--theme-primary)] hover:underline"
                                                            >
                                                                Marcar pagado
                                                            </button>
                                                        )}
                                                        {payment.status === 'PAID' && (
                                                            <button 
                                                                onClick={() => descargarReciboIndividual(payment)}
                                                                className="text-gray-400 hover:text-[var(--theme-primary)] p-1.5 rounded-lg hover:bg-red-50 transition-colors" 
                                                                title="Descargar Recibo"
                                                            >
                                                                <FiDownload />
                                                            </button>
                                                        )}
                                                    </td>
                                                </tr>
                                            );
                                        })
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>

                <div className="xl:col-span-1 min-w-0 flex flex-col gap-6">
                    <PendingChargesWidget payments={pendingPayments} isLoading={isLoading} studentId={studentId} onNewCharge={() => setIsModalOpen(true)} />
                    <YearlyPaymentsSummary payments={payments} />
                </div>
            </div>

            <PaymentFormModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onSubmit={handleCreatePayment}
            />
        </div>
    );
};
