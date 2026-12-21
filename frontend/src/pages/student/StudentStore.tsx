import React, { useEffect, useState } from 'react';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { HiShoppingCart } from 'react-icons/hi';
import { FiPackage } from 'react-icons/fi';
import { StudentLayout } from '../../components/layout/StudentLayout';
import { Skeleton } from '../../components/ui';
import { useUrlTab } from '../../hooks/useUrlTab';
import { useEcommerceStore } from '../../store/ecommerce.store';
import { ecommerceService } from '../../services/ecommerce.service';
import { ProductCard } from '../../components/ecommerce/ProductCard';
import { CartDrawer } from '../../components/ecommerce/CartDrawer';
import '../../components/ecommerce/Ecommerce.css';

const StudentStore: React.FC = () => {
    const [activeTab, setActiveTab] = useUrlTab<'productos' | 'pedidos'>('productos', ['productos', 'pedidos']);
    const { products, cart, fetchProducts, isLoading } = useEcommerceStore();
    const [orders, setOrders] = useState<any[]>([]);
    const [ordersLoading, setOrdersLoading] = useState(false);
    const [isCartOpen, setIsCartOpen] = useState(false);

    useEffect(() => {
        fetchProducts();
    }, [fetchProducts]);

    useEffect(() => {
        if (activeTab !== 'pedidos') return;
        setOrdersLoading(true);
        ecommerceService
            .getOrders({ page: 1, limit: 50 })
            .then((res) => setOrders(res.data || []))
            .catch(() => {})
            .finally(() => setOrdersLoading(false));
    }, [activeTab]);

    const totalCartItems = cart.reduce((acc, item) => acc + item.quantity, 0);

    return (
        <StudentLayout>
            <div className="space-y-5">
                {/* Header */}
                <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm flex items-center justify-between gap-3">
                    <div>
                        <h1 className="text-xl sm:text-2xl font-extrabold text-gray-900">Tienda del Club</h1>
                        <p className="text-xs sm:text-sm text-gray-500 mt-0.5">
                            Uniformes, protecciones oficiales y seguimiento de pedidos.
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={() => setIsCartOpen(true)}
                        className="relative p-3 rounded-2xl bg-red-600 text-white hover:bg-red-700 transition-colors shadow-sm shrink-0"
                        aria-label="Abrir carrito"
                    >
                        <HiShoppingCart size={22} />
                        {totalCartItems > 0 && (
                            <span className="absolute -top-1.5 -right-1.5 min-w-[20px] h-[20px] px-1 rounded-full bg-amber-400 text-gray-900 text-[11px] font-extrabold flex items-center justify-center">
                                {totalCartItems}
                            </span>
                        )}
                    </button>
                </div>

                {/* Tabs */}
                <div className="flex items-center gap-2">
                    <button
                        type="button"
                        onClick={() => setActiveTab('productos')}
                        className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all ${
                            activeTab === 'productos'
                                ? 'bg-red-600 text-white shadow-sm'
                                : 'bg-white text-gray-600 border border-gray-200'
                        }`}
                    >
                        Catálogo
                    </button>
                    <button
                        type="button"
                        onClick={() => setActiveTab('pedidos')}
                        className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all ${
                            activeTab === 'pedidos'
                                ? 'bg-red-600 text-white shadow-sm'
                                : 'bg-white text-gray-600 border border-gray-200'
                        }`}
                    >
                        Mis Pedidos
                    </button>
                </div>

                {activeTab === 'productos' ? (
                    isLoading ? (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                            {[1, 2, 3].map((i) => (
                                <Skeleton key={i} className="h-72 w-full rounded-2xl" />
                            ))}
                        </div>
                    ) : products.length > 0 ? (
                        <div className="products-grid">
                            {products.map((product) => (
                                <ProductCard key={product.id} product={product} />
                            ))}
                        </div>
                    ) : (
                        <div className="bg-white rounded-2xl p-8 text-center text-sm text-gray-500 border border-gray-100">
                            No hay productos disponibles por el momento.
                        </div>
                    )
                ) : ordersLoading ? (
                    <div className="space-y-3">
                        {[1, 2, 3].map((i) => (
                            <Skeleton key={i} className="h-24 w-full rounded-2xl" />
                        ))}
                    </div>
                ) : orders.length === 0 ? (
                    <div className="bg-white rounded-2xl p-8 text-center text-sm text-gray-500 border border-gray-100">
                        Aún no has realizado pedidos en la tienda.
                    </div>
                ) : (
                    <div className="space-y-3">
                        {orders.map((order: any) => (
                            <div
                                key={order.id}
                                className="bg-white rounded-2xl p-4 sm:p-5 border border-gray-100 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                            >
                                <div className="flex items-start gap-3">
                                    <div className="w-10 h-10 rounded-xl bg-gray-100 text-gray-600 flex items-center justify-center shrink-0">
                                        <FiPackage />
                                    </div>
                                    <div>
                                        <p className="font-bold text-sm text-gray-900">
                                            Pedido #{String(order.id).slice(0, 8).toUpperCase()}
                                        </p>
                                        <p className="text-xs text-gray-500 mt-0.5">
                                            {order.createdAt
                                                ? format(new Date(order.createdAt), 'dd MMM yyyy', { locale: es })
                                                : '—'}{' '}
                                            • {order.items?.length || 0} artículo(s)
                                        </p>
                                    </div>
                                </div>
                                <div className="flex items-center justify-between sm:justify-end gap-3 pt-2 sm:pt-0 border-t sm:border-t-0 border-gray-100">
                                    <span className="text-base font-extrabold text-gray-900">
                                        ${Number(order.totalAmount ?? order.total ?? 0).toFixed(2)}
                                    </span>
                                    <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-amber-50 text-amber-700 border border-amber-200">
                                        {order.status || 'Pendiente'}
                                    </span>
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                <CartDrawer isOpen={isCartOpen} onClose={() => setIsCartOpen(false)} />
            </div>
        </StudentLayout>
    );
};

export default StudentStore;
