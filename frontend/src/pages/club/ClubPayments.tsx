
import React, { useEffect, useState } from 'react';
import { DashboardLayout } from '../../components/layout/DashboardLayout';
import { Card } from '../../components/ui/Card/Card';
import { paymentsService } from '../../services/payments.service';
import { studentsService } from '../../services/students.service';
import { Payment, PaymentStatus } from '../../types/payments.types';
import { Student } from '../../types/students.types';
import { HiCurrencyDollar, HiPlus, HiCheck, HiClock, HiExclamationCircle, HiFilter, HiSearch } from 'react-icons/hi';
import { format, parseISO } from 'date-fns';
import { es } from 'date-fns/locale';
import { useUrlTab } from '../../hooks/useUrlTab';
import './ClubPayments.css';
import { PremiumSelect } from '../../components/ui/PremiumSelect';

const ClubPayments: React.FC = () => {
    const [activeTab, setActiveTab] = useUrlTab<'list' | 'create'>('list', ['list', 'create']);
    const [payments, setPayments] = useState<Payment[]>([]);
    const [students, setStudents] = useState<Student[]>([]);
    const [isLoading, setIsLoading] = useState(false);

    // Filters
    const [filterStatus, setFilterStatus] = useState<PaymentStatus | ''>('');
    const [filterStudent, setFilterStudent] = useState<string>('');

    // Create Form
    const [formData, setFormData] = useState({
        studentId: '',
        amount: '',
        dueDate: new Date().toISOString().split('T')[0]
    });
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [successMessage, setSuccessMessage] = useState('');

    useEffect(() => {
        if (activeTab === 'list') {
            fetchPayments();
        } else {
            fetchStudents();
        }
    }, [activeTab, filterStatus, filterStudent]);

    const fetchPayments = async () => {
        setIsLoading(true);
        try {
            const response = await paymentsService.getAll({
                studentId: filterStudent || undefined,
                status: filterStatus || undefined
            });
            if (response.data && Array.isArray(response.data)) {
                setPayments(response.data);
            } else if ((response as any).success && Array.isArray((response as any).data)) {
                setPayments((response as any).data);
            } else {
                setPayments([]);
            }
        } catch (error) {
            console.error('Error fetching payments:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const fetchStudents = async () => {
        if (students.length > 0) return;
        try {
            const response = await studentsService.getAll();
            if (response.data && Array.isArray(response.data)) {
                setStudents(response.data);
            }
        } catch (error) {
            console.error('Error fetching students:', error);
        }
    };

    const handleCreatePayment = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);
        try {
            await paymentsService.create({
                studentId: formData.studentId,
                amount: parseFloat(formData.amount),
                concept: 'Mensualidad',
                dueDate: formData.dueDate
            });
            setSuccessMessage('Cobro registrado exitosamente');
            setFormData({ studentId: '', amount: '', dueDate: new Date().toISOString().split('T')[0] });
            setTimeout(() => setSuccessMessage(''), 3000);
        } catch (error) {
            console.error('Error creating payment:', error);
            alert('Error al registrar cobro');
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleMarkAsPaid = async (id: string) => {
        if (!confirm('¿Marcar este pago como realizado?')) return;
        try {
            await paymentsService.markAsPaid(id);
            fetchPayments(); // Refresh list
        } catch (error) {
            console.error('Error marking as paid:', error);
            alert('Error al actualizar pago');
        }
    };

    const getStatusBadge = (status: PaymentStatus) => {
        switch (status) {
            case PaymentStatus.PAID:
                return <span className="px-2 py-1 rounded bg-green-500/10 text-green-500 text-xs font-bold flex items-center gap-1"><HiCheck /> PAGADO</span>;
            case PaymentStatus.PENDING:
                return <span className="px-2 py-1 rounded bg-yellow-500/10 text-yellow-500 text-xs font-bold flex items-center gap-1"><HiClock /> PENDIENTE</span>;
            case PaymentStatus.LATE: // assuming LATE exists in enum or backend logic marks it
                return <span className="px-2 py-1 rounded bg-red-500/10 text-red-500 text-xs font-bold flex items-center gap-1"><HiExclamationCircle /> ATRASADO</span>;
            default:
                return status;
        }
    };

    return (
        <DashboardLayout>
            <div className="club-payments-header">
                <div>
                    <h1 className="text-2xl font-bold">Gestión de Pagos</h1>
                    <p className="text-text-secondary">Administra mensualidades y cobros adicionales</p>
                </div>

                <div className="payment-tabs-container">
                    <button
                        className={`payment-tab-btn ${activeTab === 'list' ? 'active' : ''}`}
                        onClick={() => setActiveTab('list')}
                    >
                        Lista de Pagos
                    </button>
                    <button
                        className={`payment-tab-btn ${activeTab === 'create' ? 'active' : ''}`}
                        onClick={() => setActiveTab('create')}
                    >
                        Registrar Cobro
                    </button>
                </div>
            </div>

            {activeTab === 'list' && (
                <>
                    <div className="filter-container">
                        <div className="filter-wrapper">
                            <HiFilter className="filter-icon absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary" />
                            <PremiumSelect
                                className="filter-select pl-9"
                                value={filterStatus}
                                onChange={(e) => setFilterStatus(e.target.value as PaymentStatus | '')}
                            >
                                <option value="">Todos los Estados</option>
                                <option value={PaymentStatus.PENDING}>Pendientes</option>
                                <option value={PaymentStatus.PAID}>Pagados</option>
                            </PremiumSelect>
                        </div>
                    </div>

                    <Card className="overflow-hidden p-0 border border-border shadow-lg bg-bg-card">
                        {isLoading ? (
                            <div className="flex justify-center p-12"><div className="spinner"></div></div>
                        ) : payments.length === 0 ? (
                            <div className="empty-state-container">
                                <div className="empty-state-icon-wrapper">
                                    <HiCurrencyDollar />
                                </div>
                                <h3 className="empty-state-title">No hay pagos registrados</h3>
                                <p className="empty-state-description">
                                    No se encontraron registros de cobros o pagos con los filtros actuales.
                                </p>
                            </div>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="payments-table w-full text-left">
                                    <thead>
                                        <tr>
                                            <th>Estudiante</th>
                                            <th>Monto</th>
                                            <th>Vencimiento</th>
                                            <th>Estado</th>
                                            <th className="text-right">Acciones</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {payments.map(payment => (
                                            <tr key={payment.id}>
                                                <td>
                                                    <div className="flex items-center gap-3">
                                                        <div className="w-8 h-8 rounded-full bg-accent-primary/10 flex items-center justify-center text-accent-primary font-bold text-xs">
                                                            {payment.student?.user?.firstName?.charAt(0)}
                                                            {payment.student?.user?.lastName?.charAt(0)}
                                                        </div>
                                                        <div>
                                                            <div className="font-semibold text-text-primary">
                                                                {payment.student?.user?.firstName} {payment.student?.user?.lastName}
                                                            </div>
                                                            <div className="text-xs text-text-secondary">Clase Regular</div>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="font-bold text-text-primary">
                                                    ${Number(payment.amount).toFixed(2)}
                                                </td>
                                                <td className="text-sm text-text-secondary">
                                                    {format(new Date(payment.dueDate!), 'dd MMM yyyy', { locale: es })}
                                                </td>
                                                <td>
                                                    {getStatusBadge(payment.status as PaymentStatus)}
                                                </td>
                                                <td className="text-right">
                                                    {payment.status === PaymentStatus.PENDING && (
                                                        <button
                                                            onClick={() => handleMarkAsPaid(payment.id)}
                                                            className="text-xs font-semibold px-3 py-1.5 rounded bg-accent-primary text-white hover:bg-accent-hover transition-colors shadow-sm hover:shadow-glow"
                                                        >
                                                            Marcar Pagado
                                                        </button>
                                                    )}
                                                    {payment.status === PaymentStatus.PAID && (
                                                        <span className="text-xs text-text-secondary flex items-center justify-end gap-1">
                                                            <HiCheck className="text-green-500" />
                                                            {payment.paidAt ? format(parseISO(payment.paidAt), 'dd/MM/yy', { locale: es }) : '-'}
                                                        </span>
                                                    )}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </Card>
                </>
            )}

            {activeTab === 'create' && (
                <div className="max-w-2xl mx-auto animate-fadeIn">
                    <Card className="border border-border shadow-lg">
                        <h2 className="text-xl font-bold mb-6 flex items-center gap-2 text-text-primary">
                            <span className="p-2 rounded-lg bg-accent-primary/10 text-accent-primary">
                                <HiCurrencyDollar className="text-2xl" />
                            </span>
                            Nuevo Cobro
                        </h2>

                        <form onSubmit={handleCreatePayment} className="space-y-6">
                            <div className="payment-form-group">
                                <label className="payment-label">Alumno</label>
                                <PremiumSelect
                                    required
                                    className="payment-select"
                                    value={formData.studentId}
                                    onChange={(e) => setFormData({ ...formData, studentId: e.target.value })}
                                >
                                    <option value="">Seleccionar Alumno...</option>
                                    {students.map(s => (
                                        <option key={s.id} value={s.id}>
                                            {s.firstName} {s.lastName} ({s.beltLevel})
                                        </option>
                                    ))}
                                </PremiumSelect>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="payment-form-group">
                                    <label className="payment-label">Monto ($)</label>
                                    <input
                                        type="number"
                                        required
                                        step="0.01"
                                        min="0"
                                        className="payment-input"
                                        value={formData.amount}
                                        onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                                        placeholder="0.00"
                                    />
                                </div>
                                <div className="payment-form-group">
                                    <label className="payment-label">Fecha de Vencimiento</label>
                                    <input
                                        type="date"
                                        required
                                        className="payment-input"
                                        value={formData.dueDate}
                                        onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
                                    />
                                </div>
                            </div>

                            <div className="pt-4 border-t border-border">
                                <button
                                    type="submit"
                                    disabled={isSubmitting}
                                    className="payment-btn-primary"
                                >
                                    {isSubmitting ? 'Procesando...' : 'Registrar Cobro'}
                                </button>
                            </div>

                            {successMessage && (
                                <div className="p-4 bg-green-500/10 text-green-500 rounded-lg text-center font-medium animate-pulse border border-green-500/20 flex items-center justify-center gap-2">
                                    <HiCheck className="text-xl" /> {successMessage}
                                </div>
                            )}
                        </form>
                    </Card>
                </div>
            )}
        </DashboardLayout>
    );
};

export default ClubPayments;
