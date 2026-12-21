import React, { useEffect, useState, useCallback } from 'react';
import { FiSearch, FiPackage, FiTruck, FiCheckCircle, FiClock } from 'react-icons/fi';
import { ecommerceService } from '../../../../services/ecommerce.service';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import Swal from 'sweetalert2';
import { SkeletonTableRows } from '../../../../components/ui';

export const OrdersTab: React.FC = () => {
    const [orders, setOrders] = useState<any[]>([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [isLoading, setIsLoading] = useState(true);

    const fetchOrders = useCallback(async () => {
        setIsLoading(true);
        try {
            const res = await ecommerceService.getOrders({ page: 1, limit: 100 });
            setOrders(res.data || []);
        } catch (error) {
            console.error('Error loading orders:', error);
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchOrders();
    }, [fetchOrders]);

    const handleMarkPaid = async (id: string) => {
        try {
            await ecommerceService.markOrderPaid(id);
            Swal.fire({ icon: 'success', title: 'Pago confirmado', timer: 1200, showConfirmButton: false });
            fetchOrders();
        } catch {
            Swal.fire('Error', 'No se pudo confirmar el pago', 'error');
        }
    };

    const handleMarkDelivered = async (id: string) => {
        try {
            await ecommerceService.markOrderDelivered(id);
            Swal.fire({ icon: 'success', title: 'Pedido entregado', timer: 1200, showConfirmButton: false });
            fetchOrders();
        } catch {
            Swal.fire('Error', 'No se pudo marcar como entregado', 'error');
        }
    };

    const filtered = orders.filter(o => {
        const studentName = o.student?.user ? `${o.student.user.firstName} ${o.student.user.lastName}` : '';
        return !searchTerm ||
            o.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
            studentName.toLowerCase().includes(searchTerm.toLowerCase());
    });

    return (
        <div className="space-y-6">
            {/* Toolbar */}
            <div className="flex flex-col md:flex-row justify-between gap-4">
                <div className="flex flex-1 gap-3 max-w-xl">
                    <div className="relative flex-1">
                        <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                        <input
                            type="text"
                            placeholder="Buscar por # Orden o Alumno..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-10 pr-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[var(--theme-primary)]/20 focus:border-[var(--theme-primary)] transition-all shadow-sm"
                        />
                    </div>
                </div>
            </div>

            {/* List */}
            <div className="theme-card-luxury overflow-hidden relative">
                <span className="pointer-events-none absolute top-0 left-0 h-[2.5px] w-28 bg-gradient-to-r from-[var(--theme-primary)] via-[var(--theme-gold)] to-transparent" aria-hidden="true" />
                <div className="p-6 border-b border-gray-100 bg-gray-50/40 flex justify-between items-center">
                    <div>
                        <h3 className="text-lg font-extrabold text-gray-900 flex items-center gap-2">
                            <span className="w-1 h-4 rounded-full bg-[var(--theme-primary)]" />
                            <span>Gestión de Pedidos</span>
                        </h3>
                        <p className="text-sm text-gray-500 mt-1">Controla las ventas de productos y entregas físicas.</p>
                    </div>
                    <span className="text-xs font-bold text-gray-600 bg-white border border-gray-200/80 px-3 py-1 rounded-full shadow-sm">
                        {filtered.length} pedido{filtered.length === 1 ? '' : 's'}
                    </span>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm min-w-[900px]">
                        <thead>
                            <tr className="bg-gray-50/50 border-b border-gray-100">
                                <th className="py-4 px-6 font-bold text-gray-500 text-xs uppercase tracking-wider">Orden</th>
                                <th className="py-4 px-6 font-bold text-gray-500 text-xs uppercase tracking-wider">Alumno</th>
                                <th className="py-4 px-6 font-bold text-gray-500 text-xs uppercase tracking-wider">Productos</th>
                                <th className="py-4 px-6 font-bold text-gray-500 text-xs uppercase tracking-wider">Total</th>
                                <th className="py-4 px-6 font-bold text-gray-500 text-xs uppercase tracking-wider">Estado</th>
                                <th className="py-4 px-6 font-bold text-gray-500 text-xs uppercase tracking-wider text-right">Acciones</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50">
                            {isLoading ? (
                                <SkeletonTableRows rows={5} columns={6} />
                            ) : filtered.length === 0 ? (
                                <tr><td colSpan={6} className="p-8 text-center text-gray-400">No hay pedidos registrados.</td></tr>
                            ) : (
                                filtered.map(order => {
                                    const name = order.student?.user
                                        ? `${order.student.user.firstName} ${order.student.user.lastName}`
                                        : 'Alumno';
                                    const itemsText = (order.items || [])
                                        .map((it: any) => `${it.quantity}x ${it.product?.name || 'Producto'}`)
                                        .join(', ');
                                    const isPaid = order.status === 'PAID' || order.status === 'DELIVERED';
                                    const isDelivered = order.status === 'DELIVERED';
                                    return (
                                        <tr key={order.id} className="hover:bg-red-50/20 transition-colors">
                                            <td className="py-4 px-6 font-mono text-xs text-gray-600">
                                                #{order.id.slice(0, 8)}
                                                <p className="text-[10px] text-gray-400 mt-0.5">
                                                    {order.createdAt ? format(new Date(order.createdAt), 'dd MMM yyyy', { locale: es }) : ''}
                                                </p>
                                            </td>
                                            <td className="py-4 px-6 font-bold text-gray-800">{name}</td>
                                            <td className="py-4 px-6 text-xs text-gray-600">{itemsText || 'Sin detalle'}</td>
                                            <td className="py-4 px-6 font-black text-gray-900">${Number(order.totalAmount || 0).toFixed(2)}</td>
                                            <td className="py-4 px-6">
                                                {isDelivered ? (
                                                    <span className="px-2 py-1 bg-gray-100 text-gray-700 border border-gray-200 rounded-lg text-xs font-bold inline-flex items-center gap-1">
                                                        <FiPackage /> Entregado
                                                    </span>
                                                ) : isPaid ? (
                                                    <span className="px-2 py-1 bg-green-50 text-green-700 border border-green-200 rounded-lg text-xs font-bold inline-flex items-center gap-1">
                                                        <FiCheckCircle /> Pagado
                                                    </span>
                                                ) : (
                                                    <span className="px-2 py-1 bg-amber-50 text-amber-700 border border-amber-200 rounded-lg text-xs font-bold inline-flex items-center gap-1">
                                                        <FiClock /> Pendiente
                                                    </span>
                                                )}
                                            </td>
                                            <td className="py-4 px-6 text-right">
                                                <div className="inline-flex gap-2">
                                                    {!isPaid && (
                                                        <button
                                                            onClick={() => handleMarkPaid(order.id)}
                                                            className="px-3 py-1.5 rounded-lg bg-green-50 hover:bg-green-100 text-green-700 text-xs font-bold"
                                                        >
                                                            Confirmar Pago
                                                        </button>
                                                    )}
                                                    {isPaid && !isDelivered && (
                                                        <button
                                                            onClick={() => handleMarkDelivered(order.id)}
                                                            className="px-3 py-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-bold flex items-center gap-1"
                                                        >
                                                            <FiTruck /> Entregar
                                                        </button>
                                                    )}
                                                </div>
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
    );
};
