import React, { useEffect, useState } from 'react';
import { FiCreditCard, FiTag, FiShoppingBag, FiCheckCircle, FiX } from 'react-icons/fi';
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

    const handleAddCategory = async () => {
        const result = await Swal.fire({
            title: 'Nueva Categoría',
            input: 'text',
            inputPlaceholder: 'Ej: Cinturones, Indumentaria...',
            showCancelButton: true,
            confirmButtonText: 'Añadir',
            cancelButtonText: 'Cancelar',
            confirmButtonColor: '#e11d2a',
            inputValidator: (value) => {
                if (!value || !value.trim()) {
                    return 'Ingresa un nombre de categoría válido';
                }
                if (categories.some((c) => c.toLowerCase() === value.trim().toLowerCase())) {
                    return 'Esa categoría ya existe';
                }
                return null;
            },
        });

        if (result.isConfirmed && result.value) {
            const nextCategories = [...categories, result.value.trim()];
            setCategories(nextCategories);
            try {
                await ecommerceService.updateStoreSettings({ categories: nextCategories });
            } catch {
                Swal.fire('Error', 'No se pudo guardar la categoría en el servidor.', 'error');
            }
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
        <div className="space-y-6">

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

                {/* Métodos de Pago */}
                <div className="theme-card-luxury relative overflow-hidden p-6">
                    <span className="pointer-events-none absolute top-0 left-0 h-[2.5px] w-28 bg-gradient-to-r from-[var(--theme-primary)] via-[var(--theme-gold)] to-transparent" aria-hidden="true" />
                    <div className="flex items-center gap-3 mb-6">
                        <div className="theme-squircle-dark w-10 h-10 rounded-xl text-[var(--theme-gold)] flex items-center justify-center -rotate-3 shrink-0">
                            <FiCreditCard className="text-lg" />
                        </div>
                        <div>
                            <h3 className="text-lg font-extrabold text-gray-900">Métodos de Pago</h3>
                            <p className="text-xs text-gray-500">Configura cómo tus alumnos te pagan.</p>
                        </div>
                    </div>

                    <div className="space-y-4">
                        {/* PayPhone */}
                        <div
                            className={`p-4 border rounded-2xl flex items-start gap-4 transition-all ${
                                payphoneEnabled
                                    ? 'border-blue-200 bg-blue-50/50'
                                    : 'border-gray-200 bg-white opacity-80'
                            }`}
                        >
                            <button
                                type="button"
                                onClick={() => setPayphoneEnabled(!payphoneEnabled)}
                                aria-label="Activar o desactivar PayPhone"
                                className="mt-1 focus:outline-none"
                            >
                                <div
                                    className={`w-4 h-4 rounded-full border-2 bg-white flex items-center justify-center ${
                                        payphoneEnabled ? 'border-blue-600' : 'border-gray-300'
                                    }`}
                                >
                                    {payphoneEnabled && <div className="w-2 h-2 rounded-full bg-blue-600"></div>}
                                </div>
                            </button>
                            <div className="flex-1">
                                <div
                                    onClick={() => setPayphoneEnabled(!payphoneEnabled)}
                                    className="cursor-pointer"
                                >
                                    <h4 className="font-bold text-gray-900 flex items-center gap-2">
                                        PayPhone (Ecuador)
                                        <span
                                            className={`text-[10px] px-2 py-0.5 rounded font-black uppercase tracking-wide ${
                                                payphoneEnabled
                                                    ? 'bg-green-100 text-green-700'
                                                    : 'bg-gray-100 text-gray-500'
                                            }`}
                                        >
                                            {payphoneEnabled ? 'Activo' : 'Inactivo'}
                                        </span>
                                    </h4>
                                    <p className="text-xs text-gray-600 mt-1 mb-3">
                                        Permite a tus alumnos pagar con tarjeta de crédito/débito desde la app de PayPhone o link de pago.
                                    </p>
                                </div>

                                <div className="space-y-3">
                                    <div>
                                        <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider block mb-1">
                                            Store ID
                                        </label>
                                        <input
                                            type="text"
                                            value={payphoneStoreId}
                                            onChange={(e) => setPayphoneStoreId(e.target.value)}
                                            placeholder="Ej: KRY-TKD-UIO-01"
                                            disabled={!payphoneEnabled}
                                            className="w-full bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-700 disabled:bg-gray-50 disabled:text-gray-400 focus:outline-none focus:border-blue-400"
                                        />
                                    </div>
                                    <div>
                                        <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider block mb-1">
                                            Token de Autorización
                                        </label>
                                        <input
                                            type="password"
                                            value={payphoneToken}
                                            onChange={(e) => setPayphoneToken(e.target.value)}
                                            placeholder="Token secreto de PayPhone"
                                            disabled={!payphoneEnabled}
                                            className="w-full bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-700 disabled:bg-gray-50 disabled:text-gray-400 focus:outline-none focus:border-blue-400"
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Efectivo */}
                        <div
                            onClick={() => setCashEnabled(!cashEnabled)}
                            className={`p-4 border rounded-2xl flex items-center justify-between cursor-pointer transition-all ${
                                cashEnabled
                                    ? 'border-emerald-200 bg-emerald-50/40'
                                    : 'border-gray-200 opacity-70'
                            }`}
                        >
                            <div className="flex items-center gap-3">
                                <div
                                    className={`w-4 h-4 rounded-full border-2 bg-white flex items-center justify-center ${
                                        cashEnabled ? 'border-emerald-600' : 'border-gray-300'
                                    }`}
                                >
                                    {cashEnabled && <div className="w-2 h-2 rounded-full bg-emerald-600"></div>}
                                </div>
                                <div>
                                    <h4 className="font-bold text-gray-900 flex items-center gap-2">
                                        Efectivo (Presencial)
                                        <span
                                            className={`text-[10px] px-2 py-0.5 rounded font-black uppercase tracking-wide ${
                                                cashEnabled
                                                    ? 'bg-green-100 text-green-700'
                                                    : 'bg-gray-100 text-gray-500'
                                            }`}
                                        >
                                            {cashEnabled ? 'Activo' : 'Inactivo'}
                                        </span>
                                    </h4>
                                    <p className="text-xs text-gray-500">Pagan en recepción al retirar.</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Categorías y Reglas */}
                <div className="space-y-6">

                    {/* Categorías */}
                    <div className="theme-card-luxury relative overflow-hidden p-6">
                        <span className="pointer-events-none absolute top-0 left-0 h-[2.5px] w-28 bg-gradient-to-r from-[var(--theme-primary)] via-[var(--theme-gold)] to-transparent" aria-hidden="true" />
                        <div className="flex items-center justify-between mb-6">
                            <div className="flex items-center gap-3">
                                <div className="theme-squircle-red w-10 h-10 rounded-xl text-white flex items-center justify-center -rotate-3 shrink-0">
                                    <FiTag className="text-lg" />
                                </div>
                                <div>
                                    <h3 className="text-lg font-extrabold text-gray-900">Categorías</h3>
                                </div>
                            </div>
                            <button
                                type="button"
                                onClick={handleAddCategory}
                                className="text-xs font-bold text-[var(--theme-primary)] bg-red-50 px-3 py-1.5 rounded-lg hover:bg-red-100 transition-colors"
                            >
                                Añadir Nueva
                            </button>
                        </div>

                        <div className="flex flex-wrap gap-2">
                            {categories.map((cat) => (
                                <span
                                    key={cat}
                                    className="px-3 py-1.5 bg-gray-50 border border-gray-200 rounded-lg text-sm font-semibold text-gray-700 flex items-center gap-2"
                                >
                                    {cat}
                                    <button
                                        type="button"
                                        onClick={() => handleRemoveCategory(cat)}
                                        aria-label={`Eliminar categoría ${cat}`}
                                        className="text-gray-400 hover:text-red-500 transition-colors"
                                    >
                                        <FiX className="text-xs" />
                                    </button>
                                </span>
                            ))}
                        </div>
                    </div>

                    {/* Reglas de Tienda */}
                    <div className="theme-card-luxury relative overflow-hidden p-6">
                        <span className="pointer-events-none absolute top-0 left-0 h-[2.5px] w-28 bg-gradient-to-r from-[var(--theme-gold)] via-[var(--theme-primary)] to-transparent" aria-hidden="true" />
                        <div className="flex items-center gap-3 mb-6">
                            <div className="theme-squircle-gold w-10 h-10 rounded-xl text-gray-950 flex items-center justify-center -rotate-3 shrink-0">
                                <FiShoppingBag className="text-lg" />
                            </div>
                            <div>
                                <h3 className="text-lg font-extrabold text-gray-900">Reglas de Compra</h3>
                            </div>
                        </div>

                        <div className="space-y-4">
                            <label className="flex items-start gap-3 cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={hideOutOfStock}
                                    onChange={(e) => setHideOutOfStock(e.target.checked)}
                                    className="mt-1 w-4 h-4 text-[var(--theme-primary)] rounded border-gray-300 focus:ring-[var(--theme-primary)]"
                                />
                                <div>
                                    <span className="block text-sm font-bold text-gray-900">Ocultar productos sin stock</span>
                                    <span className="block text-xs text-gray-500 mt-0.5">
                                        Los alumnos no verán productos agotados.
                                    </span>
                                </div>
                            </label>

                            <label className="flex items-start gap-3 cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={allowReservations}
                                    onChange={(e) => setAllowReservations(e.target.checked)}
                                    className="mt-1 w-4 h-4 text-[var(--theme-primary)] rounded border-gray-300 focus:ring-[var(--theme-primary)]"
                                />
                                <div>
                                    <span className="block text-sm font-bold text-gray-900">Permitir reservas</span>
                                    <span className="block text-xs text-gray-500 mt-0.5">
                                        El alumno puede apartar un producto y pagarlo en el Dojang.
                                    </span>
                                </div>
                            </label>
                        </div>

                        <button
                            type="button"
                            onClick={handleSave}
                            disabled={isSaving}
                            className="mt-6 w-full py-2.5 bg-gradient-to-r from-[var(--theme-primary)] to-[var(--theme-primary-dark)] text-white rounded-xl font-bold text-sm shadow-sm hover:opacity-95 disabled:opacity-60 transition-all flex items-center justify-center gap-2"
                        >
                            <FiCheckCircle /> {isSaving ? 'Guardando...' : 'Guardar Cambios'}
                        </button>
                    </div>

                </div>
            </div>

        </div>
    );
};
