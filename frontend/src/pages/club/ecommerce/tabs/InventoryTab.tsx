import React, { useState, useEffect, useCallback } from 'react';
import { FiPlus, FiEdit2, FiTrash2, FiSearch, FiTag, FiImage, FiX } from 'react-icons/fi';
import { ecommerceService } from '../../../../services/ecommerce.service';
import type { Product } from '../../../../types/ecommerce.types';
import Swal from 'sweetalert2';
import { SkeletonCardGrid } from '../../../../components/ui';
import { PremiumSelect } from '../../../../components/ui/PremiumSelect';

export const InventoryTab: React.FC = () => {
    const [products, setProducts] = useState<Product[]>([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [categoryFilter, setCategoryFilter] = useState('Todas');
    const [isLoading, setIsLoading] = useState(true);

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingProduct, setEditingProduct] = useState<Product | null>(null);
    const [name, setName] = useState('');
    const [category, setCategory] = useState('Uniforme');
    const [price, setPrice] = useState('');
    const [stock, setStock] = useState('10');
    const [description, setDescription] = useState('');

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
            confirmButtonColor: '#ef4444',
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

    const categories = ['Todas', ...Array.from(new Set(products.map(p => p.category).filter(Boolean)))];

    const filtered = products.filter(p => {
        const matchSearch = !searchTerm ||
            p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            (p.category || '').toLowerCase().includes(searchTerm.toLowerCase());
        const matchCat = categoryFilter === 'Todas' || p.category === categoryFilter;
        return matchSearch && matchCat;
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
                            placeholder="Buscar por nombre o categoría..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-10 pr-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[var(--theme-primary)]/20 focus:border-[var(--theme-primary)] transition-all shadow-sm"
                        />
                    </div>
                    <PremiumSelect
                        value={categoryFilter}
                        onChange={(e) => setCategoryFilter(e.target.value)}
                        className="px-4 py-2.5 bg-white border border-gray-200 rounded-xl text-gray-600 text-sm font-bold shadow-sm outline-none"
                    >
                        {categories.map(cat => (
                            <option key={cat} value={cat}>{cat}</option>
                        ))}
                    </PremiumSelect>
                </div>

                <div>
                    <button
                        onClick={openCreateModal}
                        className="bg-gradient-to-r from-[var(--theme-primary)] to-[var(--theme-primary-dark)] hover:opacity-95 text-white px-5 py-2.5 rounded-xl flex items-center gap-2 shadow-sm transition-all font-bold text-sm"
                    >
                        <FiPlus className="text-lg" />
                        <span>Añadir Producto</span>
                    </button>
                </div>
            </div>

            {/* Grid */}
            {isLoading ? (
                <SkeletonCardGrid count={4} columnsClass="grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4" cardHeightClass="h-72" />
            ) : filtered.length === 0 ? (
                <div className="theme-card-luxury relative overflow-hidden p-12 flex flex-col items-center text-center">
                    <span className="pointer-events-none absolute top-0 left-0 h-[2.5px] w-28 bg-gradient-to-r from-[var(--theme-primary)] via-[var(--theme-gold)] to-transparent" aria-hidden="true" />
                    <div className="theme-squircle-gold w-14 h-14 mb-4">
                        <FiImage className="text-2xl" />
                    </div>
                    <p className="font-bold text-gray-800">No hay productos en el inventario</p>
                    <p className="text-xs text-gray-400 mt-1">Añade uniformes, protecciones o accesorios oficiales del club.</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                    {filtered.map((product) => (
                        <div key={product.id} className="theme-card-luxury relative overflow-hidden group flex flex-col hover:border-[var(--theme-primary)]/30 transition-all hover:-translate-y-1 hover:shadow-md">
                            <div className="h-44 bg-gradient-to-br from-gray-50 via-red-50/20 to-amber-50/20 relative overflow-hidden flex items-center justify-center">
                                {product.imageUrl ? (
                                    <img src={product.imageUrl} alt={product.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                                ) : (
                                    <div className="theme-squircle-gold w-12 h-12 opacity-80">
                                        <FiImage className="text-xl" />
                                    </div>
                                )}
                                <span className="pointer-events-none absolute bottom-0 left-0 right-0 h-[2.5px] bg-gradient-to-r from-[var(--theme-primary)] via-[var(--theme-gold)] to-transparent" aria-hidden="true" />
                                <span className="absolute top-3 left-3 px-2.5 py-1 bg-white/95 backdrop-blur-sm border border-gray-200/70 rounded-full text-[10px] font-bold text-gray-700 flex items-center gap-1 shadow-sm">
                                    <FiTag className="text-[var(--theme-primary)]" /> {product.category}
                                </span>
                            </div>
                            <div className="p-5 flex-1 flex flex-col">
                                <h4 className="font-extrabold text-gray-900 text-base mb-1">{product.name}</h4>
                                <p className="text-xs text-gray-500 mb-3 line-clamp-2">{product.description || 'Producto oficial del club'}</p>
                                <div className="mt-auto flex items-center justify-between pt-3 border-t border-gray-100">
                                    <div>
                                        <p className="text-xl font-black text-[var(--theme-primary)]">${Number(product.price).toFixed(2)}</p>
                                        <span className={`inline-block mt-1 px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                                            product.stock > 0
                                                ? 'bg-emerald-50 text-emerald-700 border-emerald-200/70'
                                                : 'bg-red-50 text-red-700 border-red-200/70'
                                        }`}>
                                            Stock: {product.stock}
                                        </span>
                                    </div>
                                    <div className="flex gap-1.5">
                                        <button
                                            onClick={() => openEditModal(product)}
                                            className="p-2 text-gray-500 hover:text-[var(--theme-primary)] bg-gray-50 hover:bg-red-50 border border-gray-200/70 rounded-xl transition-colors"
                                            title="Editar"
                                        >
                                            <FiEdit2 size={14} />
                                        </button>
                                        <button
                                            onClick={() => handleDelete(product.id)}
                                            className="p-2 text-gray-500 hover:text-red-600 bg-gray-50 hover:bg-red-50 border border-gray-200/70 rounded-xl transition-colors"
                                            title="Eliminar"
                                        >
                                            <FiTrash2 size={14} />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {isModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/40 backdrop-blur-sm">
                    <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl relative overflow-hidden border border-gray-100">
                        <span className="pointer-events-none absolute top-0 left-0 h-[2.5px] w-28 bg-gradient-to-r from-[var(--theme-primary)] via-[var(--theme-gold)] to-transparent" aria-hidden="true" />
                        <div className="flex justify-between items-center p-5 border-b border-gray-100">
                            <div className="flex items-center gap-2.5">
                                <span className="w-1 h-4 rounded-full bg-[var(--theme-primary)]" />
                                <h3 className="text-lg font-extrabold text-gray-900">{editingProduct ? 'Editar Producto' : 'Nuevo Producto'}</h3>
                            </div>
                            <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-gray-600 p-1 rounded-full">
                                <FiX className="text-xl" />
                            </button>
                        </div>
                        <form onSubmit={handleSubmit} className="p-5 space-y-4">
                            <div>
                                <label className="block text-xs font-bold text-gray-600 mb-1">Nombre</label>
                                <input type="text" required value={name} onChange={(e) => setName(e.target.value)} className="w-full bg-gray-50/60 border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-[var(--theme-primary)]/20 focus:border-[var(--theme-primary)]" />
                            </div>
                            <div className="grid grid-cols-3 gap-3">
                                <div>
                                    <label className="block text-xs font-bold text-gray-600 mb-1">Categoría</label>
                                    <input type="text" required value={category} onChange={(e) => setCategory(e.target.value)} className="w-full bg-gray-50/60 border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-[var(--theme-primary)]/20 focus:border-[var(--theme-primary)]" />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-gray-600 mb-1">Precio ($)</label>
                                    <input type="number" step="0.01" min="0" required value={price} onChange={(e) => setPrice(e.target.value)} className="w-full bg-gray-50/60 border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-[var(--theme-primary)]/20 focus:border-[var(--theme-primary)]" />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-gray-600 mb-1">Stock</label>
                                    <input type="number" min="0" required value={stock} onChange={(e) => setStock(e.target.value)} className="w-full bg-gray-50/60 border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-[var(--theme-primary)]/20 focus:border-[var(--theme-primary)]" />
                                </div>
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-gray-600 mb-1">Descripción</label>
                                <textarea rows={2} value={description} onChange={(e) => setDescription(e.target.value)} className="w-full bg-gray-50/60 border border-gray-200 rounded-xl px-3 py-2 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-[var(--theme-primary)]/20 focus:border-[var(--theme-primary)]" />
                            </div>
                            <div className="flex justify-end gap-2 pt-2">
                                <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 text-sm font-semibold text-gray-600 hover:bg-gray-100 rounded-xl">Cancelar</button>
                                <button type="submit" className="px-5 py-2 text-sm font-bold text-white bg-gradient-to-r from-[var(--theme-primary)] to-[var(--theme-primary-dark)] hover:opacity-95 rounded-xl shadow-sm">Guardar</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};
