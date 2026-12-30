import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
    FiPlus,
    FiEdit2,
    FiTrash2,
    FiSearch,
    FiTag,
    FiX,
    FiShield,
    FiAward,
    FiShoppingBag,
    FiPackage,
    FiRotateCcw,
    FiChevronLeft,
    FiChevronRight,
    FiInfo,
    FiDollarSign,
    FiCheckCircle,
} from 'react-icons/fi';
import { ecommerceService } from '../../../../services/ecommerce.service';
import type { Product } from '../../../../types/ecommerce.types';
import Swal from 'sweetalert2';
import { SkeletonCardGrid } from '../../../../components/ui';
import { PremiumSelect } from '../../../../components/ui/PremiumSelect';

const PRODUCTS_PER_PAGE = 4;

const normalizeText = (value: string): string =>
    value
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .trim();

const getCategoryVisual = (category?: string) => {
    const c = normalizeText(category || '');
    if (c.includes('uniform') || c.includes('dobok') || c.includes('examen')) {
        return {
            Icon: FiAward,
            bg: 'from-slate-50 via-red-50/35 to-amber-50/40',
            ring: 'from-[#fff3c4] via-[#d49524] to-[#b91c1c]',
            iconColor: 'text-[#b91c1c]',
            subtitle: 'Indumentaria Oficial',
        };
    }
    if (c.includes('equip') || c.includes('protecc') || c.includes('sparring')) {
        return {
            Icon: FiShield,
            bg: 'from-slate-50 via-amber-50/30 to-red-50/35',
            ring: 'from-[#fde68a] via-[#d49524] to-[#991b1b]',
            iconColor: 'text-[#991b1b]',
            subtitle: 'Protección y Combate',
        };
    }
    if (c.includes('merch') || c.includes('camis') || c.includes('gorra')) {
        return {
            Icon: FiShoppingBag,
            bg: 'from-slate-50 via-slate-100/60 to-amber-50/35',
            ring: 'from-[#e5e7eb] via-[#d49524] to-[#374151]',
            iconColor: 'text-slate-800',
            subtitle: 'Mercancía del Club',
        };
    }
    if (c.includes('acces')) {
        return {
            Icon: FiTag,
            bg: 'from-slate-50 via-red-50/25 to-slate-100/60',
            ring: 'from-[#fecaca] via-[#b91c1c] to-[#7f1d1d]',
            iconColor: 'text-[#b91c1c]',
            subtitle: 'Accesorio Oficial',
        };
    }
    return {
        Icon: FiPackage,
        bg: 'from-slate-50 via-white to-amber-50/35',
        ring: 'from-[#fff3c4] via-[#d49524] to-[#b91c1c]',
        iconColor: 'text-[#b91c1c]',
        subtitle: 'Producto Oficial',
    };
};

export const InventoryTab: React.FC = () => {
    const [products, setProducts] = useState<Product[]>([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [categoryFilter, setCategoryFilter] = useState('Todas');
    const [stockFilter, setStockFilter] = useState<'ALL' | 'AVAILABLE' | 'LOW' | 'OUT'>('ALL');
    const [sortBy, setSortBy] = useState<'RECENT' | 'NAME_ASC' | 'PRICE_ASC' | 'PRICE_DESC' | 'STOCK_ASC'>('RECENT');
    const [currentPage, setCurrentPage] = useState(1);
    const [isLoading, setIsLoading] = useState(true);

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingProduct, setEditingProduct] = useState<Product | null>(null);
    const [name, setName] = useState('');
    const [category, setCategory] = useState('Uniforme');
    const [price, setPrice] = useState('');
    const [stock, setStock] = useState('10');
    const [description, setDescription] = useState('');

    const apiBase = (
        import.meta.env.VITE_API_URL || (import.meta.env.DEV ? 'http://localhost:4000/api' : '/api')
    ).replace(/\/api\/?$/, '');

    const resolveProductImage = (url?: string | null) => {
        if (!url) return null;
        if (url.startsWith('http') || url.startsWith('data:')) return url;
        return `${apiBase}${url.startsWith('/') ? '' : '/'}${url}`;
    };

    const fetchProducts = useCallback(async () => {
        setIsLoading(true);
        try {
            const list = await ecommerceService.getProducts();
            setProducts(list || []);
        } catch (error) {
            console.error('Error loading products:', error);
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchProducts();
    }, [fetchProducts]);

    useEffect(() => {
        setCurrentPage(1);
    }, [searchTerm, categoryFilter, stockFilter, sortBy]);

    const openCreateModal = () => {
        setEditingProduct(null);
        setName('');
        setCategory('Uniforme');
        setPrice('');
        setStock('10');
        setDescription('');
        setIsModalOpen(true);
    };

    const openEditModal = (product: Product) => {
        setEditingProduct(product);
        setName(product.name);
        setCategory(product.category || 'Uniforme');
        setPrice(String(product.price));
        setStock(String(product.stock));
        setDescription(product.description || '');
        setIsModalOpen(true);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!name.trim() || !price) return;
        try {
            const payload = {
                name: name.trim(),
                category,
                price: Number(price),
                stock: Number(stock),
                description: description.trim() || undefined,
            };
            if (editingProduct) {
                await ecommerceService.updateProduct(editingProduct.id, payload);
                Swal.fire({ icon: 'success', title: 'Producto actualizado', timer: 1200, showConfirmButton: false });
            } else {
                await ecommerceService.createProduct(payload);
                Swal.fire({ icon: 'success', title: 'Producto creado', timer: 1200, showConfirmButton: false });
            }
            setIsModalOpen(false);
            fetchProducts();
        } catch {
            Swal.fire('Error', 'No se pudo guardar el producto', 'error');
        }
    };

    const handleDelete = async (id: string) => {
        const confirm = await Swal.fire({
            title: '¿Eliminar producto?',
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#b91c1c',
            confirmButtonText: 'Eliminar',
            cancelButtonText: 'Cancelar',
        });
        if (!confirm.isConfirmed) return;
        try {
            await ecommerceService.deleteProduct(id);
            fetchProducts();
        } catch {
            Swal.fire('Error', 'No se pudo eliminar el producto', 'error');
        }
    };

    const categories = useMemo(
        () => ['Todas', ...Array.from(new Set(products.map((p) => p.category).filter(Boolean)))],
        [products]
    );

    const hasActiveFilters =
        searchTerm.trim() !== '' ||
        categoryFilter !== 'Todas' ||
        stockFilter !== 'ALL' ||
        sortBy !== 'RECENT';

    const clearFilters = () => {
        setSearchTerm('');
        setCategoryFilter('Todas');
        setStockFilter('ALL');
        setSortBy('RECENT');
    };

    const filteredAndSorted = useMemo(() => {
        const tokens = normalizeText(searchTerm).split(/\s+/).filter(Boolean);

        const result = products.filter((p) => {
            const matchCat = categoryFilter === 'Todas' || p.category === categoryFilter;
            const qty = Number(p.stock || 0);
            const matchStock =
                stockFilter === 'ALL' ||
                (stockFilter === 'AVAILABLE' && qty > 5) ||
                (stockFilter === 'LOW' && qty > 0 && qty <= 5) ||
                (stockFilter === 'OUT' && qty <= 0);

            if (!matchCat || !matchStock) return false;
            if (tokens.length === 0) return true;

            const haystack = normalizeText(
                `${p.name || ''} ${p.description || ''} ${p.category || ''} ${Number(p.price || 0).toFixed(2)}`
            );
            return tokens.every((token) => haystack.includes(token));
        });

        return [...result].sort((a, b) => {
            if (sortBy === 'NAME_ASC') return (a.name || '').localeCompare(b.name || '');
            if (sortBy === 'PRICE_ASC') return Number(a.price || 0) - Number(b.price || 0);
            if (sortBy === 'PRICE_DESC') return Number(b.price || 0) - Number(a.price || 0);
            if (sortBy === 'STOCK_ASC') return Number(a.stock || 0) - Number(b.stock || 0);
            return 0;
        });
    }, [products, searchTerm, categoryFilter, stockFilter, sortBy]);

    const totalItems = filteredAndSorted.length;
    const totalPages = Math.max(1, Math.ceil(totalItems / PRODUCTS_PER_PAGE));
    const safePage = Math.min(currentPage, totalPages);
    const startIndex = (safePage - 1) * PRODUCTS_PER_PAGE;
    const paginatedProducts = filteredAndSorted.slice(startIndex, startIndex + PRODUCTS_PER_PAGE);

    return (
        <div className="space-y-6">
            {/* Professional Smart Search, Filters & Action Toolbar */}
            <div className="theme-card-luxury relative overflow-visible bg-white p-4 flex flex-col xl:flex-row xl:items-center gap-3">
                {/* Smart Search */}
                <div className="relative flex-1 min-w-[220px]">
                    <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                    <input
                        type="text"
                        placeholder="Buscar por nombre, categoría, descripción o precio..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full h-10 pl-10 pr-9 bg-slate-50/70 border border-gray-200 rounded-xl text-sm text-gray-800 placeholder:text-gray-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[var(--theme-primary)]/15 focus:border-[var(--theme-primary)] transition-all"
                    />
                    {searchTerm && (
                        <button
                            type="button"
                            onClick={() => setSearchTerm('')}
                            className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-full text-gray-400 hover:text-gray-700 hover:bg-gray-100"
                            aria-label="Limpiar búsqueda"
                        >
                            <FiX className="text-sm" />
                        </button>
                    )}
                </div>

                {/* Filters + Sort + Action */}
                <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                    <div className="w-[140px]">
                        <PremiumSelect
                            value={categoryFilter}
                            onChange={(e) => setCategoryFilter(e.target.value)}
                            className="w-full h-10 bg-slate-50/70 border border-gray-200 rounded-xl px-3 text-xs font-semibold text-gray-700"
                        >
                            {categories.map((cat) => (
                                <option key={cat} value={cat}>{cat === 'Todas' ? 'Categorías' : cat}</option>
                            ))}
                        </PremiumSelect>
                    </div>

                    <div className="w-[145px]">
                        <PremiumSelect
                            value={stockFilter}
                            onChange={(e) => setStockFilter(e.target.value as any)}
                            className="w-full h-10 bg-slate-50/70 border border-gray-200 rounded-xl px-3 text-xs font-semibold text-gray-700"
                        >
                            <option value="ALL">Todo el stock</option>
                            <option value="AVAILABLE">Disponible (&gt; 5)</option>
                            <option value="LOW">Stock bajo (1–5)</option>
                            <option value="OUT">Agotado (0)</option>
                        </PremiumSelect>
                    </div>

                    <div className="w-[145px]">
                        <PremiumSelect
                            value={sortBy}
                            onChange={(e) => setSortBy(e.target.value as any)}
                            className="w-full h-10 bg-slate-50/70 border border-gray-200 rounded-xl px-3 text-xs font-semibold text-gray-700"
                        >
                            <option value="RECENT">Más recientes</option>
                            <option value="NAME_ASC">Nombre (A–Z)</option>
                            <option value="PRICE_ASC">Menor precio</option>
                            <option value="PRICE_DESC">Mayor precio</option>
                            <option value="STOCK_ASC">Menor stock</option>
                        </PremiumSelect>
                    </div>

                    {hasActiveFilters && (
                        <button
                            type="button"
                            onClick={clearFilters}
                            className="h-10 px-3 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 text-xs font-bold text-gray-600 flex items-center gap-1.5 transition-colors"
                            title="Limpiar filtros"
                        >
                            <FiRotateCcw className="text-xs" />
                            <span>Limpiar</span>
                        </button>
                    )}

                    <button
                        type="button"
                        onClick={openCreateModal}
                        className="h-10 px-4 rounded-xl bg-gradient-to-r from-[var(--theme-primary)] to-[var(--theme-primary-dark)] hover:brightness-110 text-white text-xs sm:text-sm font-bold flex items-center gap-2 shadow-md shadow-red-600/20 whitespace-nowrap transition-all"
                    >
                        <FiPlus className="text-base" />
                        <span>Añadir Producto</span>
                    </button>
                </div>
            </div>

            {/* Grid (4 cards responsive) */}
            {isLoading ? (
                <SkeletonCardGrid count={4} columnsClass="grid-cols-1 sm:grid-cols-2 lg:grid-cols-4" cardHeightClass="h-72" />
            ) : paginatedProducts.length === 0 ? (
                <div className="theme-card-luxury relative overflow-hidden p-12 flex flex-col items-center text-center">
                    <span className="pointer-events-none absolute top-0 left-0 h-[2.5px] w-28 bg-gradient-to-r from-[var(--theme-primary)] via-[var(--theme-gold)] to-transparent" aria-hidden="true" />
                    <div className="theme-squircle-gold w-14 h-14 mb-4">
                        <FiPackage className="text-2xl" />
                    </div>
                    {hasActiveFilters && products.length > 0 ? (
                        <>
                            <p className="font-bold text-gray-800">No se encontraron productos con esos filtros</p>
                            <p className="text-xs text-gray-400 mt-1 mb-4">Prueba con otra palabra o limpia los filtros aplicados.</p>
                            <button
                                type="button"
                                onClick={clearFilters}
                                className="px-4 py-2 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 text-xs font-bold text-gray-700"
                            >
                                Limpiar filtros
                            </button>
                        </>
                    ) : (
                        <>
                            <p className="font-bold text-gray-800">No hay productos en el inventario</p>
                            <p className="text-xs text-gray-400 mt-1 mb-4">Añade uniformes, protecciones o accesorios oficiales del club.</p>
                            <button
                                type="button"
                                onClick={openCreateModal}
                                className="px-4 py-2 rounded-xl bg-gradient-to-r from-[var(--theme-primary)] to-[var(--theme-primary-dark)] text-white text-xs font-bold flex items-center gap-1.5"
                            >
                                <FiPlus /> Añadir Producto
                            </button>
                        </>
                    )}
                </div>
            ) : (
                <>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                        {paginatedProducts.map((product) => {
                            const imageSrc = resolveProductImage(product.imageUrl);
                            const visual = getCategoryVisual(product.category);
                            const CategoryIcon = visual.Icon;
                            const qty = Number(product.stock || 0);
                            const stockClass =
                                qty <= 0
                                    ? 'bg-red-50 text-red-700 border-red-200/80'
                                    : qty <= 5
                                      ? 'bg-amber-50 text-amber-700 border-amber-200/80'
                                      : 'bg-emerald-50 text-emerald-700 border-emerald-200/80';
                            const stockLabel =
                                qty <= 0 ? 'Agotado' : qty <= 5 ? `Stock bajo: ${qty}` : `Stock: ${qty}`;

                            return (
                                <div
                                    key={product.id}
                                    className="theme-card-luxury relative overflow-hidden bg-white group flex flex-col hover:border-[var(--theme-primary)]/30 transition-all hover:-translate-y-1 hover:shadow-lg"
                                >
                                    <div className={`h-44 relative overflow-hidden flex items-center justify-center bg-gradient-to-br ${visual.bg}`}>
                                        {imageSrc ? (
                                            <img
                                                src={imageSrc}
                                                alt={product.name}
                                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                                            />
                                        ) : (
                                            <>
                                                {/* Subtle luxury grid texture */}
                                                <div
                                                    className="absolute inset-0 opacity-[0.35]"
                                                    style={{
                                                        backgroundImage:
                                                            'radial-gradient(circle at 1px 1px, rgba(148,163,184,0.35) 1px, transparent 0)',
                                                        backgroundSize: '18px 18px',
                                                    }}
                                                    aria-hidden="true"
                                                />
                                                <div
                                                    className="absolute w-32 h-32 rounded-full bg-white/75 blur-2xl"
                                                    aria-hidden="true"
                                                />
                                                <div className="relative z-10 flex flex-col items-center gap-2">
                                                    <div className={`w-16 h-16 rounded-2xl p-[2px] bg-gradient-to-br ${visual.ring} shadow-[0_10px_24px_-6px_rgba(15,23,42,0.2)] group-hover:scale-105 transition-transform duration-300`}>
                                                        <div className="w-full h-full rounded-[14px] bg-white/95 flex items-center justify-center">
                                                            <CategoryIcon className={`text-2xl ${visual.iconColor}`} />
                                                        </div>
                                                    </div>
                                                    <span className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-slate-500">
                                                        {visual.subtitle}
                                                    </span>
                                                </div>
                                            </>
                                        )}

                                        <span className="pointer-events-none absolute bottom-0 left-0 right-0 h-[2.5px] bg-gradient-to-r from-[var(--theme-primary)] via-[var(--theme-gold)] to-transparent" aria-hidden="true" />
                                        <span className="absolute top-3 left-3 px-2.5 py-1 bg-white/95 backdrop-blur-sm border border-gray-200/70 rounded-full text-[10px] font-bold text-gray-700 flex items-center gap-1 shadow-sm">
                                            <FiTag className="text-[var(--theme-primary)]" /> {product.category}
                                        </span>
                                    </div>

                                    <div className="p-5 flex-1 flex flex-col">
                                        <h4 className="font-extrabold text-gray-900 text-base mb-1 line-clamp-1">{product.name}</h4>
                                        <p className="text-xs text-gray-500 mb-3 line-clamp-2">{product.description || 'Producto oficial del club'}</p>
                                        <div className="mt-auto flex items-center justify-between pt-3 border-t border-gray-100">
                                            <div>
                                                <p className="text-xl font-black text-[var(--theme-primary)]">${Number(product.price).toFixed(2)}</p>
                                                <span className={`inline-block mt-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${stockClass}`}>
                                                    {stockLabel}
                                                </span>
                                            </div>
                                            <div className="flex gap-1.5">
                                                <button
                                                    onClick={() => openEditModal(product)}
                                                    className="p-2 text-gray-500 hover:text-gray-900 bg-gray-50 hover:bg-gray-100 border border-gray-200/70 rounded-xl transition-colors"
                                                    title="Editar"
                                                >
                                                    <FiEdit2 size={14} />
                                                </button>
                                                <button
                                                    onClick={() => handleDelete(product.id)}
                                                    className="p-2 text-gray-500 hover:text-gray-900 bg-gray-50 hover:bg-gray-100 border border-gray-200/70 rounded-xl transition-colors"
                                                    title="Eliminar"
                                                >
                                                    <FiTrash2 size={14} />
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>

                    {/* Pagination Bar (4 per page) */}
                    <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
                        <p className="text-xs font-medium text-gray-500">
                            Mostrando <span className="font-bold text-gray-900">{startIndex + 1}–{Math.min(startIndex + PRODUCTS_PER_PAGE, totalItems)}</span> de{' '}
                            <span className="font-bold text-gray-900">{totalItems}</span> {totalItems === 1 ? 'producto' : 'productos'}
                        </p>

                        <div className="flex items-center gap-1.5">
                            <button
                                type="button"
                                disabled={safePage <= 1}
                                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                                className="h-9 px-3 rounded-xl border border-gray-200 bg-white text-xs font-bold text-gray-700 hover:bg-gray-50 disabled:opacity-45 disabled:cursor-not-allowed flex items-center gap-1 transition-colors"
                            >
                                <FiChevronLeft /> Anterior
                            </button>

                            {Array.from({ length: totalPages }, (_, idx) => idx + 1).map((page) => (
                                <button
                                    key={page}
                                    type="button"
                                    onClick={() => setCurrentPage(page)}
                                    className={`h-9 w-9 rounded-xl text-xs font-extrabold border transition-all ${
                                        page === safePage
                                            ? 'bg-[var(--theme-primary)] border-[var(--theme-primary)] text-white shadow-sm'
                                            : 'bg-white border-gray-200 text-gray-700 hover:bg-gray-50'
                                    }`}
                                >
                                    {page}
                                </button>
                            ))}

                            <button
                                type="button"
                                disabled={safePage >= totalPages}
                                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                                className="h-9 px-3 rounded-xl border border-gray-200 bg-white text-xs font-bold text-gray-700 hover:bg-gray-50 disabled:opacity-45 disabled:cursor-not-allowed flex items-center gap-1 transition-colors"
                            >
                                Siguiente <FiChevronRight />
                            </button>
                        </div>
                    </div>
                </>
            )}

            {isModalOpen && (
                <div className="fixed inset-0 z-50 flex justify-end">
                    <div
                        className="fixed inset-0 bg-gray-900/40 backdrop-blur-sm transition-opacity"
                        onClick={() => setIsModalOpen(false)}
                        aria-hidden="true"
                    />
                    <aside className="relative z-10 w-full max-w-[480px] h-full bg-white shadow-2xl overflow-hidden flex flex-col">
                        <form onSubmit={handleSubmit} className="flex flex-col h-full bg-white">
                            {/* Drawer Header */}
                            <div className="px-6 py-5 border-b border-gray-100 flex items-start justify-between gap-4 shrink-0">
                                <div>
                                    <h2 className="text-xl font-extrabold text-gray-900">
                                        {editingProduct ? 'Editar Producto' : 'Nuevo Producto'}
                                    </h2>
                                    <p className="text-xs text-gray-500 mt-0.5">
                                        Configura los datos, categoría, precio e inventario disponible.
                                    </p>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => setIsModalOpen(false)}
                                    className="p-1.5 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors"
                                    aria-label="Cerrar panel"
                                >
                                    <FiX className="text-xl" />
                                </button>
                            </div>

                            {/* Scrollable Drawer Body */}
                            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5 bg-slate-50/40">
                                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 space-y-4">
                                    <h3 className="text-sm font-extrabold text-gray-900 flex items-center gap-2">
                                        <FiInfo className="text-[var(--theme-primary)]" />
                                        <span>Información Básica</span>
                                    </h3>
                                    <div>
                                        <label className="text-xs font-semibold text-gray-700 block mb-1.5">
                                            Nombre del producto <span className="text-[var(--theme-primary)]">*</span>
                                        </label>
                                        <input
                                            type="text"
                                            required
                                            placeholder="Ej. Dobok Oficial Poonsae"
                                            value={name}
                                            onChange={(e) => setName(e.target.value)}
                                            className="w-full bg-gray-50/70 border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm text-gray-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[var(--theme-primary)]/15 focus:border-[var(--theme-primary)] transition-all"
                                        />
                                    </div>
                                    <div>
                                        <label className="text-xs font-semibold text-gray-700 block mb-1.5">
                                            Descripción
                                        </label>
                                        <textarea
                                            rows={3}
                                            placeholder="Detalles, talla o material del producto..."
                                            value={description}
                                            onChange={(e) => setDescription(e.target.value)}
                                            className="w-full bg-gray-50/70 border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm text-gray-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[var(--theme-primary)]/15 focus:border-[var(--theme-primary)] transition-all resize-none"
                                        />
                                    </div>
                                </div>

                                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 space-y-4">
                                    <h3 className="text-sm font-extrabold text-gray-900 flex items-center gap-2">
                                        <FiDollarSign className="text-[var(--theme-primary)]" />
                                        <span>Categoría, Precio y Stock</span>
                                    </h3>
                                    <div>
                                        <label className="text-xs font-semibold text-gray-700 block mb-1.5">
                                            Categoría <span className="text-[var(--theme-primary)]">*</span>
                                        </label>
                                        <input
                                            type="text"
                                            required
                                            placeholder="Ej. Uniforme, Equipo, Accesorios"
                                            value={category}
                                            onChange={(e) => setCategory(e.target.value)}
                                            className="w-full bg-gray-50/70 border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm text-gray-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[var(--theme-primary)]/15 focus:border-[var(--theme-primary)] transition-all"
                                        />
                                    </div>
                                    <div className="grid grid-cols-2 gap-3">
                                        <div>
                                            <label className="text-xs font-semibold text-gray-700 block mb-1.5">
                                                Precio ($) <span className="text-[var(--theme-primary)]">*</span>
                                            </label>
                                            <input
                                                type="number"
                                                step="0.01"
                                                min="0"
                                                required
                                                placeholder="0.00"
                                                value={price}
                                                onChange={(e) => setPrice(e.target.value)}
                                                className="w-full bg-gray-50/70 border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-gray-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[var(--theme-primary)]/15 focus:border-[var(--theme-primary)] transition-all"
                                            />
                                        </div>
                                        <div>
                                            <label className="text-xs font-semibold text-gray-700 block mb-1.5">
                                                Stock <span className="text-[var(--theme-primary)]">*</span>
                                            </label>
                                            <input
                                                type="number"
                                                min="0"
                                                required
                                                value={stock}
                                                onChange={(e) => setStock(e.target.value)}
                                                className="w-full bg-gray-50/70 border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-gray-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[var(--theme-primary)]/15 focus:border-[var(--theme-primary)] transition-all"
                                            />
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Sticky Drawer Footer */}
                            <div className="px-6 py-4 border-t border-gray-100 bg-white flex items-center justify-end gap-3 shrink-0">
                                <button
                                    type="button"
                                    onClick={() => setIsModalOpen(false)}
                                    className="px-5 py-2.5 rounded-xl text-sm font-bold text-gray-600 hover:bg-gray-100 transition-colors"
                                >
                                    Cancelar
                                </button>
                                <button
                                    type="submit"
                                    className="bg-gradient-to-r from-[var(--theme-primary)] to-[var(--theme-primary-dark)] hover:brightness-110 text-white px-6 py-2.5 rounded-xl font-bold text-sm flex items-center gap-2 shadow-md shadow-red-600/20 transition-all"
                                >
                                    <FiCheckCircle />
                                    <span>{editingProduct ? 'Guardar Cambios' : 'Crear Producto'}</span>
                                </button>
                            </div>
                        </form>
                    </aside>
                </div>
            )}
        </div>
    );
};
