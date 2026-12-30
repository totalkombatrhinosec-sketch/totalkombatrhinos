import React, { useEffect, useState } from 'react';
import { FiCreditCard, FiTag, FiShoppingBag, FiCheckCircle, FiX, FiPlus } from 'react-icons/fi';
import Swal from 'sweetalert2';
import { ecommerceService } from '../../../../services/ecommerce.service';

const DEFAULT_CATEGORIES = ['Uniformes', 'Protecciones', 'Accesorios', 'Exámenes', 'Merchandising'];

export const StoreSettingsTab: React.FC = () => {
    const [payphoneEnabled, setPayphoneEnabled] = useState(false);
    const [payphoneStoreId, setPayphoneStoreId] = useState('');
    const [payphoneToken, setPayphoneToken] = useState('');
    const [cashEnabled, setCashEnabled] = useState(true);
    const [categories, setCategories] = useState<string[]>(DEFAULT_CATEGORIES);
    const [hideOutOfStock, setHideOutOfStock] = useState(true);
    const [allowReservations, setAllowReservations] = useState(false);

    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);

    const [isCategoryDrawerOpen, setIsCategoryDrawerOpen] = useState(false);
    const [newCategoryName, setNewCategoryName] = useState('');
    const [categoryError, setCategoryError] = useState('');
    const [isAddingCategory, setIsAddingCategory] = useState(false);

    useEffect(() => {
        const loadSettings = async () => {
            setIsLoading(true);
            try {
                const data = await ecommerceService.getStoreSettings();
                if (data) {
                    setPayphoneEnabled(Boolean(data.payphoneEnabled));
                    setPayphoneStoreId(data.payphoneStoreId || '');
                    setPayphoneToken(data.payphoneToken || '');
                    setCashEnabled(data.cashEnabled !== undefined ? Boolean(data.cashEnabled) : true);
                    setCategories(
                        Array.isArray(data.categories) && data.categories.length > 0
                            ? data.categories
                            : DEFAULT_CATEGORIES
                    );
                    setHideOutOfStock(data.hideOutOfStock !== undefined ? Boolean(data.hideOutOfStock) : true);
                    setAllowReservations(Boolean(data.allowReservations));
                }
            } catch (error) {
                console.error('Error loading store settings:', error);
            } finally {
                setIsLoading(false);
            }
        };
        loadSettings();
    }, []);

    const handleSave = async () => {
        if (payphoneEnabled && (!payphoneStoreId.trim() || !payphoneToken.trim())) {
            Swal.fire(
                'Campos requeridos',
                'Para activar PayPhone debes ingresar el Store ID y el Token de Autorización.',
                'warning'
            );
            return;
        }

        setIsSaving(true);
        try {
            const updated = await ecommerceService.updateStoreSettings({
                payphoneEnabled,
                payphoneStoreId: payphoneStoreId.trim(),
                payphoneToken: payphoneToken.trim(),
                cashEnabled,
                categories,
                hideOutOfStock,
                allowReservations,
            });
            setPayphoneEnabled(Boolean(updated.payphoneEnabled));
            setPayphoneStoreId(updated.payphoneStoreId || '');
            setPayphoneToken(updated.payphoneToken || '');
            setCashEnabled(Boolean(updated.cashEnabled));
            setCategories(updated.categories || categories);
            setHideOutOfStock(Boolean(updated.hideOutOfStock));
            setAllowReservations(Boolean(updated.allowReservations));

            Swal.fire({
                icon: 'success',
                title: 'Ajustes guardados',
                text: 'La configuración de tu tienda se actualizó correctamente.',
                timer: 1600,
                showConfirmButton: false,
            });
        } catch (error: any) {
            Swal.fire(
                'Error',
                error?.response?.data?.message || 'No se pudieron guardar los ajustes de la tienda.',
                'error'
            );
        } finally {
            setIsSaving(false);
        }
    };

    const handleAddCategory = () => {
        setNewCategoryName('');
        setCategoryError('');
        setIsCategoryDrawerOpen(true);
    };

    const handleSubmitCategory = async (e: React.FormEvent) => {
        e.preventDefault();
        const trimmed = newCategoryName.trim();
        if (!trimmed) {
            setCategoryError('Ingresa un nombre de categoría válido');
            return;
        }
        if (categories.some((c) => c.toLowerCase() === trimmed.toLowerCase())) {
            setCategoryError('Esa categoría ya existe');
            return;
        }

        setIsAddingCategory(true);
        const nextCategories = [...categories, trimmed];
        try {
            await ecommerceService.updateStoreSettings({ categories: nextCategories });
            setCategories(nextCategories);
            setIsCategoryDrawerOpen(false);
            setNewCategoryName('');
            setCategoryError('');
            Swal.fire({ toast: true, position: 'top-end', icon: 'success', title: 'Categoría añadida', showConfirmButton: false, timer: 1400 });
        } catch {
            setCategoryError('No se pudo guardar la categoría en el servidor.');
        } finally {
            setIsAddingCategory(false);
        }
    };

    const handleRemoveCategory = async (catToRemove: string) => {
        const nextCategories = categories.filter((c) => c !== catToRemove);
        setCategories(nextCategories);
        try {
            await ecommerceService.updateStoreSettings({ categories: nextCategories });
        } catch {
            setCategories(categories);
            Swal.fire('Error', 'No se pudo eliminar la categoría en el servidor.', 'error');
        }
    };

    if (isLoading) {
        return (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 max-w-5xl mx-auto animate-pulse">
                {[1, 2].map((i) => (
                    <div key={i} className="bg-white p-6 rounded-3xl border border-gray-100 h-64 space-y-4">
                        <div className="h-5 w-40 rounded bg-gray-200" />
                        <div className="h-10 w-full rounded-xl bg-gray-100" />
                        <div className="h-10 w-full rounded-xl bg-gray-100" />
                        <div className="h-10 w-32 rounded-xl bg-gray-200/80" />
                    </div>
                ))}
            </div>
        );
    }

    return (
        <div className="w-full">
            <div className="grid grid-cols-1 xl:grid-cols-[1.25fr_1fr_1fr] lg:grid-cols-2 gap-5 items-stretch">

                {/* Métodos de Pago */}
                <div className="relative overflow-hidden bg-gradient-to-br from-white via-white to-[#fdfbf6] rounded-[24px] border border-[#e5d5b3]/70 ring-1 ring-inset ring-black/[0.025] shadow-[0_20px_50px_-14px_rgba(15,23,42,0.12),0_6px_18px_-6px_rgba(212,149,36,0.1)] p-5 sm:p-6 flex flex-col">
                    <span className="pointer-events-none absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-[#b8860b] via-[#fce79c] to-transparent" aria-hidden="true" />

                    {/* Crimson Header Banner */}
                    <div className="relative overflow-hidden flex items-center gap-2.5 px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#751015] via-[#b91c1c] to-[#dc2626] text-white shadow-[0_6px_16px_-2px_rgba(185,28,28,0.3),inset_0_1px_0_rgba(255,255,255,0.28)] mb-5">
                        <FiCreditCard className="text-[15px] shrink-0" />
                        <span className="text-xs font-black tracking-[0.08em] uppercase">Métodos de Pago</span>
                        <div className="ml-auto flex items-center gap-1.5" aria-hidden="true">
                            <span className="w-2 h-8 -my-2 bg-gradient-to-b from-[#fff7d6] via-[#fbd36a] to-[#c98b24] -skew-x-[24deg] rounded-[1px]" />
                            <span className="w-2 h-8 -my-2 bg-gradient-to-b from-[#fff7d6] via-[#fbd36a] to-[#c98b24] -skew-x-[24deg] rounded-[1px]" />
                        </div>
                    </div>

                    <p className="text-xs text-slate-500 mb-4 -mt-1">
                        Configura cómo tus alumnos realizan sus compras en la tienda oficial.
                    </p>

                    <div className="space-y-4 flex-1">
                        {/* PayPhone */}
                        <div
                            className={`p-4 sm:p-5 border rounded-2xl flex items-start gap-3.5 transition-all ${
                                payphoneEnabled
                                    ? 'border-[#d49524]/60 bg-amber-50/35 shadow-[0_4px_14px_rgba(212,149,36,0.08)]'
                                    : 'border-gray-200 bg-slate-50/50'
                            }`}
                        >
                            <button
                                type="button"
                                onClick={() => setPayphoneEnabled(!payphoneEnabled)}
                                aria-label="Activar o desactivar PayPhone"
                                className="mt-0.5 focus:outline-none shrink-0"
                            >
                                <div
                                    className={`w-5 h-5 rounded-full border-2 bg-white flex items-center justify-center transition-colors ${
                                        payphoneEnabled ? 'border-[#b91c1c]' : 'border-gray-300'
                                    }`}
                                >
                                    {payphoneEnabled && <div className="w-2.5 h-2.5 rounded-full bg-[#b91c1c]" />}
                                </div>
                            </button>
                            <div className="flex-1 min-w-0">
                                <div
                                    onClick={() => setPayphoneEnabled(!payphoneEnabled)}
                                    className="cursor-pointer"
                                >
                                    <div className="flex items-center gap-2 flex-wrap">
                                        <h4 className="font-extrabold text-sm text-gray-900">PayPhone (Ecuador)</h4>
                                        <span
                                            className={`text-[10px] px-2.5 py-0.5 rounded-full font-extrabold uppercase tracking-wide border ${
                                                payphoneEnabled
                                                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200/80'
                                                    : 'bg-gray-100 text-gray-500 border-gray-200/80'
                                            }`}
                                        >
                                            {payphoneEnabled ? 'Activo' : 'Inactivo'}
                                        </span>
                                    </div>
                                    <p className="text-xs text-gray-500 mt-1 mb-3.5">
                                        Pagos con tarjeta de crédito/débito desde la app de PayPhone o link de pago.
                                    </p>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                    <div>
                                        <label className="text-[10px] font-extrabold text-slate-500 uppercase tracking-wider block mb-1">
                                            Store ID
                                        </label>
                                        <input
                                            type="text"
                                            value={payphoneStoreId}
                                            onChange={(e) => setPayphoneStoreId(e.target.value)}
                                            placeholder="Ej. KRY-TKD-UIO-01"
                                            disabled={!payphoneEnabled}
                                            className="w-full bg-white border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm text-gray-800 disabled:bg-gray-100/80 disabled:text-gray-400 focus:outline-none focus:ring-2 focus:ring-[#b91c1c]/15 focus:border-[#b91c1c] transition-all"
                                        />
                                    </div>
                                    <div>
                                        <label className="text-[10px] font-extrabold text-slate-500 uppercase tracking-wider block mb-1">
                                            Token de Autorización
                                        </label>
                                        <input
                                            type="password"
                                            value={payphoneToken}
                                            onChange={(e) => setPayphoneToken(e.target.value)}
                                            placeholder="Token secreto de PayPhone"
                                            disabled={!payphoneEnabled}
                                            className="w-full bg-white border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm text-gray-800 disabled:bg-gray-100/80 disabled:text-gray-400 focus:outline-none focus:ring-2 focus:ring-[#b91c1c]/15 focus:border-[#b91c1c] transition-all"
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Efectivo */}
                        <div
                            onClick={() => setCashEnabled(!cashEnabled)}
                            className={`p-4 sm:p-5 border rounded-2xl flex items-center justify-between cursor-pointer transition-all ${
                                cashEnabled
                                    ? 'border-emerald-200/90 bg-emerald-50/45 shadow-[0_4px_14px_rgba(16,185,129,0.06)]'
                                    : 'border-gray-200 bg-slate-50/50 opacity-80'
                            }`}
                        >
                            <div className="flex items-center gap-3.5">
                                <div
                                    className={`w-5 h-5 rounded-full border-2 bg-white flex items-center justify-center shrink-0 transition-colors ${
                                        cashEnabled ? 'border-emerald-600' : 'border-gray-300'
                                    }`}
                                >
                                    {cashEnabled && <div className="w-2.5 h-2.5 rounded-full bg-emerald-600" />}
                                </div>
                                <div>
                                    <div className="flex items-center gap-2 flex-wrap">
                                        <h4 className="font-extrabold text-sm text-gray-900">Efectivo (Presencial)</h4>
                                        <span
                                            className={`text-[10px] px-2.5 py-0.5 rounded-full font-extrabold uppercase tracking-wide border ${
                                                cashEnabled
                                                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200/80'
                                                    : 'bg-gray-100 text-gray-500 border-gray-200/80'
                                            }`}
                                        >
                                            {cashEnabled ? 'Activo' : 'Inactivo'}
                                        </span>
                                    </div>
                                    <p className="text-xs text-gray-500 mt-0.5">Pagan en recepción al retirar su pedido.</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Categorías */}
                <div className="relative overflow-hidden bg-gradient-to-br from-white via-white to-[#fdfbf6] rounded-[24px] border border-[#e5d5b3]/70 ring-1 ring-inset ring-black/[0.025] shadow-[0_20px_50px_-14px_rgba(15,23,42,0.12),0_6px_18px_-6px_rgba(212,149,36,0.1)] p-5 sm:p-6 flex flex-col">
                        <span className="pointer-events-none absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-[#b8860b] via-[#fce79c] to-transparent" aria-hidden="true" />

                        <div className="relative overflow-hidden flex items-center gap-2.5 px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#751015] via-[#b91c1c] to-[#dc2626] text-white shadow-[0_6px_16px_-2px_rgba(185,28,28,0.3),inset_0_1px_0_rgba(255,255,255,0.28)] mb-4">
                            <FiTag className="text-[15px] shrink-0" />
                            <span className="text-xs font-black tracking-[0.08em] uppercase">Categorías</span>
                            <div className="ml-auto flex items-center gap-1.5" aria-hidden="true">
                                <span className="w-2 h-8 -my-2 bg-gradient-to-b from-[#fff7d6] via-[#fbd36a] to-[#c98b24] -skew-x-[24deg] rounded-[1px]" />
                                <span className="w-2 h-8 -my-2 bg-gradient-to-b from-[#fff7d6] via-[#fbd36a] to-[#c98b24] -skew-x-[24deg] rounded-[1px]" />
                            </div>
                        </div>

                        <div className="flex items-center justify-between gap-3 mb-4">
                            <p className="text-xs text-slate-500">
                                {categories.length} {categories.length === 1 ? 'categoría activa' : 'categorías activas'}
                            </p>
                            <button
                                type="button"
                                onClick={handleAddCategory}
                                className="h-9 px-4 rounded-full bg-gradient-to-b from-[#e11d2e] via-[#b91c1c] to-[#7f1d1d] border-[1.5px] border-[#fbd36a] text-white text-xs font-extrabold flex items-center gap-1.5 shadow-[0_4px_12px_-2px_rgba(185,28,28,0.35),inset_0_1px_0_rgba(255,255,255,0.25)] hover:brightness-110 active:scale-[0.98] transition-all shrink-0"
                            >
                                <FiPlus className="text-sm" />
                                <span>Añadir Nueva</span>
                            </button>
                        </div>

                        <div className="flex flex-wrap gap-2">
                            {categories.map((cat) => (
                                <span
                                    key={cat}
                                    className="px-3.5 py-1.5 bg-white border border-gray-200 hover:border-[#d49524]/70 rounded-full text-xs font-bold text-slate-700 flex items-center gap-2 shadow-sm transition-colors"
                                >
                                    <span className="w-1.5 h-1.5 rounded-full bg-[#b91c1c]" />
                                    <span>{cat}</span>
                                    <button
                                        type="button"
                                        onClick={() => handleRemoveCategory(cat)}
                                        aria-label={`Eliminar categoría ${cat}`}
                                        className="w-4 h-4 rounded-full text-gray-400 hover:text-gray-900 hover:bg-gray-100 flex items-center justify-center transition-colors"
                                    >
                                        <FiX className="text-[11px]" />
                                    </button>
                                </span>
                            ))}
                        </div>
                    </div>

                {/* Reglas de Compra */}
                <div className="relative overflow-hidden bg-gradient-to-br from-white via-white to-[#fdfbf6] rounded-[24px] border border-[#e5d5b3]/70 ring-1 ring-inset ring-black/[0.025] shadow-[0_20px_50px_-14px_rgba(15,23,42,0.12),0_6px_18px_-6px_rgba(212,149,36,0.1)] p-5 sm:p-6 flex flex-col">
                        <span className="pointer-events-none absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-[#b8860b] via-[#fce79c] to-transparent" aria-hidden="true" />

                        <div className="relative overflow-hidden flex items-center gap-2.5 px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#751015] via-[#b91c1c] to-[#dc2626] text-white shadow-[0_6px_16px_-2px_rgba(185,28,28,0.3),inset_0_1px_0_rgba(255,255,255,0.28)] mb-5">
                            <FiShoppingBag className="text-[15px] shrink-0" />
                            <span className="text-xs font-black tracking-[0.08em] uppercase">Reglas de Compra</span>
                            <div className="ml-auto flex items-center gap-1.5" aria-hidden="true">
                                <span className="w-2 h-8 -my-2 bg-gradient-to-b from-[#fff7d6] via-[#fbd36a] to-[#c98b24] -skew-x-[24deg] rounded-[1px]" />
                                <span className="w-2 h-8 -my-2 bg-gradient-to-b from-[#fff7d6] via-[#fbd36a] to-[#c98b24] -skew-x-[24deg] rounded-[1px]" />
                            </div>
                        </div>

                        <div className="space-y-3 flex-1">
                            <label className="flex items-start gap-3 p-3.5 rounded-2xl bg-slate-50/70 border border-gray-200/80 hover:border-[#d49524]/60 cursor-pointer transition-colors">
                                <input
                                    type="checkbox"
                                    checked={hideOutOfStock}
                                    onChange={(e) => setHideOutOfStock(e.target.checked)}
                                    className="mt-0.5 w-4 h-4 accent-[#b91c1c] rounded"
                                />
                                <div>
                                    <span className="block text-sm font-bold text-gray-900">Ocultar productos sin stock</span>
                                    <span className="block text-xs text-gray-500 mt-0.5">
                                        Los alumnos no verán productos agotados.
                                    </span>
                                </div>
                            </label>

                            <label className="flex items-start gap-3 p-3.5 rounded-2xl bg-slate-50/70 border border-gray-200/80 hover:border-[#d49524]/60 cursor-pointer transition-colors">
                                <input
                                    type="checkbox"
                                    checked={allowReservations}
                                    onChange={(e) => setAllowReservations(e.target.checked)}
                                    className="mt-0.5 w-4 h-4 accent-[#b91c1c] rounded"
                                />
                                <div>
                                    <span className="block text-sm font-bold text-gray-900">Permitir reservas</span>
                                    <span className="block text-xs text-gray-500 mt-0.5">
                                        El alumno puede apartar un producto y pagarlo en el Dojang.
                                    </span>
                                </div>
                            </label>
                        </div>

                        <div className="mt-5 h-[1.5px] bg-gradient-to-r from-[#d49524]/70 via-[#ead8b4] to-gray-100" />

                        <button
                            type="button"
                            onClick={handleSave}
                            disabled={isSaving}
                            className="mt-4 w-full h-11 rounded-full bg-gradient-to-b from-[#e11d2e] via-[#b91c1c] to-[#7f1d1d] border-[1.5px] border-[#fbd36a] text-white font-extrabold text-sm shadow-[0_8px_20px_-4px_rgba(185,28,28,0.4),inset_0_1px_0_rgba(255,255,255,0.28)] hover:brightness-110 active:scale-[0.98] disabled:opacity-60 transition-all flex items-center justify-center gap-2"
                        >
                            <FiCheckCircle />
                            <span>{isSaving ? 'Guardando...' : 'Guardar Cambios'}</span>
                    </button>
                </div>
            </div>

            {/* Slide-Over Drawer: Nueva Categoría */}
            {isCategoryDrawerOpen && (
                <div className="fixed inset-0 z-50 flex justify-end">
                    <div
                        className="fixed inset-0 bg-gray-900/40 backdrop-blur-sm transition-opacity"
                        onClick={() => setIsCategoryDrawerOpen(false)}
                        aria-hidden="true"
                    />
                    <aside className="relative z-10 w-full max-w-[440px] h-full bg-white shadow-2xl overflow-hidden flex flex-col">
                        <form onSubmit={handleSubmitCategory} className="flex flex-col h-full bg-white">
                            {/* Drawer Header */}
                            <div className="px-6 py-5 border-b border-gray-100 flex items-start justify-between gap-4 shrink-0">
                                <div>
                                    <h2 className="text-xl font-extrabold text-gray-900">Nueva Categoría</h2>
                                    <p className="text-xs text-gray-500 mt-0.5">
                                        Organiza los productos de tu tienda del club.
                                    </p>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => setIsCategoryDrawerOpen(false)}
                                    className="p-1.5 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors"
                                    aria-label="Cerrar panel"
                                >
                                    <FiX className="text-xl" />
                                </button>
                            </div>

                            {/* Drawer Body */}
                            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5 bg-slate-50/40">
                                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 space-y-4">
                                    <h3 className="text-sm font-extrabold text-gray-900 flex items-center gap-2">
                                        <FiTag className="text-[var(--theme-primary)]" />
                                        <span>Datos de la Categoría</span>
                                    </h3>
                                    <div>
                                        <label className="text-xs font-semibold text-gray-700 block mb-1.5">
                                            Nombre de la categoría <span className="text-[var(--theme-primary)]">*</span>
                                        </label>
                                        <input
                                            type="text"
                                            autoFocus
                                            placeholder="Ej. Cinturones, Indumentaria..."
                                            value={newCategoryName}
                                            onChange={(e) => {
                                                setNewCategoryName(e.target.value);
                                                if (categoryError) setCategoryError('');
                                            }}
                                            className="w-full bg-gray-50/70 border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm text-gray-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[var(--theme-primary)]/15 focus:border-[var(--theme-primary)] transition-all"
                                        />
                                        {categoryError && (
                                            <p className="text-xs font-semibold text-red-600 mt-1.5">{categoryError}</p>
                                        )}
                                    </div>
                                </div>

                                {categories.length > 0 && (
                                    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 space-y-3">
                                        <p className="text-[11px] font-bold uppercase tracking-wider text-gray-400">
                                            Categorías actuales ({categories.length})
                                        </p>
                                        <div className="flex flex-wrap gap-2">
                                            {categories.map((cat) => (
                                                <span
                                                    key={cat}
                                                    className="px-3 py-1 rounded-full bg-gray-50 border border-gray-200 text-xs font-semibold text-gray-700"
                                                >
                                                    {cat}
                                                </span>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* Drawer Footer */}
                            <div className="px-6 py-4 border-t border-gray-100 bg-white flex items-center justify-end gap-3 shrink-0">
                                <button
                                    type="button"
                                    onClick={() => setIsCategoryDrawerOpen(false)}
                                    className="px-5 py-2.5 rounded-xl text-sm font-bold text-gray-600 hover:bg-gray-100 transition-colors"
                                >
                                    Cancelar
                                </button>
                                <button
                                    type="submit"
                                    disabled={isAddingCategory}
                                    className="bg-gradient-to-r from-[var(--theme-primary)] to-[var(--theme-primary-dark)] hover:brightness-110 disabled:opacity-60 text-white px-6 py-2.5 rounded-xl font-bold text-sm flex items-center gap-2 shadow-md shadow-red-600/20 transition-all"
                                >
                                    <FiCheckCircle />
                                    <span>{isAddingCategory ? 'Añadiendo...' : 'Añadir Categoría'}</span>
                                </button>
                            </div>
                        </form>
                    </aside>
                </div>
            )}

        </div>
    );
};
