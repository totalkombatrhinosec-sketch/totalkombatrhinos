import React, { useEffect, useState, useCallback } from 'react';
import { FiPlus, FiArrowDownCircle, FiFileText, FiTag, FiTrash2, FiX } from 'react-icons/fi';
import { expensesService, type ExpenseItem } from '../../../../services/expenses.service';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import Swal from 'sweetalert2';
import { SkeletonTableRows } from '../../../../components/ui';
import { PremiumSelect } from '../../../../components/ui/PremiumSelect';

export const ExpensesTab: React.FC = () => {
    const [expenses, setExpenses] = useState<ExpenseItem[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);

    const [date, setDate] = useState(format(new Date(), 'yyyy-MM-dd'));
    const [category, setCategory] = useState('Alquiler');
    const [description, setDescription] = useState('');
    const [receipt, setReceipt] = useState('');
    const [amount, setAmount] = useState('');

    const fetchExpenses = useCallback(async () => {
        setIsLoading(true);
        try {
            const res = await expensesService.getAll();
            setExpenses(res.data || []);
        } catch (error) {
            console.error('Error loading expenses:', error);
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchExpenses();
    }, [fetchExpenses]);

    const handleCreate = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!description.trim() || !amount) return;
        try {
            await expensesService.create({
                date,
                category,
                description: description.trim(),
                receipt: receipt.trim() || undefined,
                amount: Number(amount),
            });
            Swal.fire({ icon: 'success', title: 'Gasto registrado', timer: 1300, showConfirmButton: false });
            setIsModalOpen(false);
            setDescription('');
            setReceipt('');
            setAmount('');
            fetchExpenses();
        } catch {
            Swal.fire('Error', 'No se pudo registrar el gasto', 'error');
        }
    };

    const handleDelete = async (id: string) => {
        const confirm = await Swal.fire({
            title: '¿Eliminar gasto?',
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#ef4444',
            confirmButtonText: 'Eliminar',
            cancelButtonText: 'Cancelar',
        });
        if (!confirm.isConfirmed) return;
        try {
            await expensesService.remove(id);
            fetchExpenses();
        } catch {
            Swal.fire('Error', 'No se pudo eliminar el gasto', 'error');
        }
    };

    return (
        <div className="space-y-6">
            {/* Header & Action */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 theme-card-luxury p-6">
                <span className="pointer-events-none absolute top-0 left-0 h-[2.5px] w-28 bg-gradient-to-r from-[var(--theme-primary)] via-[var(--theme-gold)] to-transparent" aria-hidden="true" />
                <div>
                    <h3 className="text-xl font-extrabold text-gray-900 flex items-center gap-2">
                        <span className="w-1 h-5 rounded-full bg-[var(--theme-primary)]" />
                        <span>Control de Gastos</span>
                    </h3>
                    <p className="text-sm text-gray-500 mt-1">Registra los egresos operativos para calcular tu ganancia neta.</p>
                </div>
                <button
                    onClick={() => setIsModalOpen(true)}
                    className="bg-gradient-to-r from-[var(--theme-primary)] to-[var(--theme-primary-dark)] hover:brightness-110 text-white px-5 py-2.5 rounded-xl text-sm font-bold flex items-center gap-2 shadow-md shadow-red-600/20 transition-all"
                >
                    <FiPlus className="text-lg" /> Registrar Gasto
                </button>
            </div>

            {/* List */}
            <div className="theme-card-luxury overflow-hidden">
                <span className="pointer-events-none absolute top-0 left-0 h-[2.5px] w-28 bg-gradient-to-r from-[var(--theme-gold)] via-[var(--theme-primary)] to-transparent" aria-hidden="true" />
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm min-w-[800px]">
                        <thead>
                            <tr className="bg-gray-50/50 border-b border-gray-100">
                                <th className="py-4 px-6 font-bold text-gray-500 text-xs uppercase tracking-wider">Fecha</th>
                                <th className="py-4 px-6 font-bold text-gray-500 text-xs uppercase tracking-wider">Categoría</th>
                                <th className="py-4 px-6 font-bold text-gray-500 text-xs uppercase tracking-wider">Descripción</th>
                                <th className="py-4 px-6 font-bold text-gray-500 text-xs uppercase tracking-wider">Comprobante</th>
                                <th className="py-4 px-6 font-bold text-gray-500 text-xs uppercase tracking-wider text-right">Monto</th>
                                <th className="py-4 px-6 font-bold text-gray-500 text-xs uppercase tracking-wider text-right">Acciones</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50">
                            {isLoading ? (
                                <SkeletonTableRows rows={5} columns={6} />
                            ) : expenses.length === 0 ? (
                                <tr><td colSpan={6} className="p-8 text-center text-gray-400">No hay gastos registrados aún.</td></tr>
                            ) : (
                                expenses.map((expense) => (
                                    <tr key={expense.id} className="hover:bg-gray-50/50 transition-colors group">
                                        <td className="py-4 px-6">
                                            <p className="text-gray-600 font-medium">
                                                {expense.date ? format(new Date(expense.date), 'dd MMM yyyy', { locale: es }) : '-'}
                                            </p>
                                        </td>
                                        <td className="py-4 px-6">
                                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold bg-gray-100 text-gray-700">
                                                <FiTag className="text-gray-400" /> {expense.category}
                                            </span>
                                        </td>
                                        <td className="py-4 px-6">
                                            <p className="font-semibold text-gray-800">{expense.description}</p>
                                        </td>
                                        <td className="py-4 px-6">
                                            <span className="inline-flex items-center gap-1 text-gray-500 font-mono text-xs">
                                                <FiFileText /> {expense.receipt || '—'}
                                            </span>
                                        </td>
                                        <td className="py-4 px-6 text-right">
                                            <div className="flex items-center justify-end gap-1.5 text-red-600 font-black">
                                                <FiArrowDownCircle />
                                                <span>${Number(expense.amount).toFixed(2)}</span>
                                            </div>
                                        </td>
                                        <td className="py-4 px-6 text-right">
                                            <button
                                                onClick={() => handleDelete(expense.id)}
                                                className="p-1.5 text-gray-400 hover:text-red-500 rounded-lg"
                                                title="Eliminar"
                                            >
                                                <FiTrash2 />
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {isModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/50 backdrop-blur-sm">
                    <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl overflow-hidden border border-gray-100">
                        <div className="h-1 w-full bg-gradient-to-r from-[var(--theme-primary)] via-[var(--theme-gold)] to-[var(--theme-obsidian)]" />
                        <div className="flex justify-between items-center p-5 border-b border-gray-100 bg-gray-50/50">
                            <h3 className="text-lg font-extrabold text-gray-900">Registrar Gasto</h3>
                            <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-gray-600 p-1 rounded-full">
                                <FiX className="text-xl" />
                            </button>
                        </div>
                        <form onSubmit={handleCreate} className="p-5 space-y-4">
                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-xs font-bold text-gray-600 mb-1">Fecha</label>
                                    <input type="date" required value={date} onChange={(e) => setDate(e.target.value)} className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm" />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-gray-600 mb-1">Categoría</label>
                                    <PremiumSelect value={category} onChange={(e) => setCategory(e.target.value)} className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm">
                                        <option value="Alquiler">Alquiler</option>
                                        <option value="Servicios">Servicios</option>
                                        <option value="Inventario">Inventario</option>
                                        <option value="Nómina">Nómina</option>
                                        <option value="General">General</option>
                                    </PremiumSelect>
                                </div>
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-gray-600 mb-1">Descripción</label>
                                <input type="text" required value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Ej. Pago arriendo Dojang" className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm" />
                            </div>
                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-xs font-bold text-gray-600 mb-1">Monto ($)</label>
                                    <input type="number" step="0.01" min="0" required value={amount} onChange={(e) => setAmount(e.target.value)} className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm" />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-gray-600 mb-1">Comprobante (Opcional)</label>
                                    <input type="text" value={receipt} onChange={(e) => setReceipt(e.target.value)} placeholder="INV-001" className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm" />
                                </div>
                            </div>
                            <div className="flex justify-end gap-2 pt-2">
                                <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-xl">Cancelar</button>
                                <button type="submit" className="px-5 py-2 text-sm font-semibold text-white bg-gradient-to-r from-[var(--theme-primary)] to-[var(--theme-primary-dark)] hover:brightness-110 rounded-xl shadow-md shadow-red-600/20">Guardar Gasto</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};
