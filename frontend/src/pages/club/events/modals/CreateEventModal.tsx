import React, { useState } from 'react';
import { FiX, FiInfo, FiMapPin, FiUsers, FiDollarSign, FiMap, FiImage, FiTrash2 } from 'react-icons/fi';
import { format } from 'date-fns';
import { Event } from '../../../../services/events.service';
import { MapPicker } from '../components/MapPicker';
import { PremiumSelect } from '../../../../components/ui/PremiumSelect';

interface CreateEventModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSubmit: (data: Partial<Event>, file?: File) => Promise<void>;
    eventToEdit?: Event | null;
}

export const CreateEventModal: React.FC<CreateEventModalProps> = ({ isOpen, onClose, onSubmit, eventToEdit }) => {
    const [name, setName] = useState('');
    const [type, setType] = useState('Torneo');
    const [status, setStatus] = useState('Activo');
    const [location, setLocation] = useState('');
    const [date, setDate] = useState(format(new Date(), "yyyy-MM-dd'T'HH:mm"));
    const [totalSpots, setTotalSpots] = useState<number | ''>('');
    const [price, setPrice] = useState<number | ''>('');
    const [externalCost, setExternalCost] = useState<number | ''>('');
    const [imageFile, setImageFile] = useState<File | null>(null);
    const [imagePreview, setImagePreview] = useState<string>('');
    const [description, setDescription] = useState('');
    const [showMap, setShowMap] = useState(false);
    const [coordinates, setCoordinates] = useState<{lat: number, lng: number} | null>(null);
    
    const [isSubmitting, setIsSubmitting] = useState(false);

    React.useEffect(() => {
        if (eventToEdit) {
            setName(eventToEdit.name || '');
            setType(eventToEdit.type || 'Torneo');
            setStatus(eventToEdit.status || 'Activo');
            setLocation(eventToEdit.location || '');
            try {
                setDate(format(new Date(eventToEdit.date), "yyyy-MM-dd'T'HH:mm"));
            } catch {
                setDate(format(new Date(), "yyyy-MM-dd'T'HH:mm"));
            }
            setTotalSpots(eventToEdit.totalSpots ?? '');
            setPrice(eventToEdit.price ?? '');
            setExternalCost(eventToEdit.externalCost ?? '');
            setDescription(eventToEdit.description || '');
            if (eventToEdit.latitude && eventToEdit.longitude) {
                setCoordinates({ lat: eventToEdit.latitude, lng: eventToEdit.longitude });
                setShowMap(true);
            } else {
                setCoordinates(null);
                setShowMap(false);
            }
            if (eventToEdit.imageUrl) {
                const API_URL = import.meta.env.VITE_API_URL || (import.meta.env.DEV ? 'http://localhost:4000/api' : '/api');
                const baseUrl = API_URL.replace('/api', '');
                setImagePreview(eventToEdit.imageUrl.startsWith('http') || eventToEdit.imageUrl.startsWith('data:') ? eventToEdit.imageUrl : `${baseUrl}${eventToEdit.imageUrl}`);
            } else {
                setImagePreview('');
            }
            setImageFile(null);
        } else {
            setName('');
            setType('Torneo');
            setStatus('Activo');
            setLocation('');
            setDate(format(new Date(), "yyyy-MM-dd'T'HH:mm"));
            setTotalSpots('');
            setPrice('');
            setExternalCost('');
            setImageFile(null);
            setImagePreview('');
            setDescription('');
            setShowMap(false);
            setCoordinates(null);
        }
    }, [eventToEdit, isOpen]);

    if (!isOpen) return null;

    const numericPrice = price === '' ? 0 : Math.max(0, Number(price));
    const numericExternal = externalCost === '' ? 0 : Math.max(0, Number(externalCost));
    const clubProfit = numericPrice - numericExternal;
    const hasLoss = numericExternal > numericPrice;

    const handleSubmit = async () => {
        if (!name || !location || !date || totalSpots === '' || price === '') return;

        setIsSubmitting(true);
        try {
            await onSubmit({
                name,
                type,
                status,
                location,
                date: new Date(date).toISOString(),
                totalSpots: Number(totalSpots),
                price: numericPrice,
                externalCost: numericExternal,
                description: description || undefined,
                latitude: coordinates?.lat,
                longitude: coordinates?.lng
            }, imageFile || undefined);
            onClose();
        } catch (error) {
            console.error('Error submitting event:', error);
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="fixed inset-0 z-[999] flex justify-end bg-gray-900/40 backdrop-blur-sm transition-all duration-300">
            {/* Modal Container - Offcanvas style on the right */}
            <div className="bg-white w-full max-w-3xl h-full shadow-2xl flex flex-col animate-slide-in-right overflow-hidden relative">
                
                {/* Header */}
                <div className="flex items-center justify-between px-6 py-5 border-b border-gray-100 bg-white z-10 sticky top-0">
                    <div>
                        <h2 className="text-xl font-bold text-gray-900">
                            {eventToEdit ? 'Editar Evento' : 'Crear Nuevo Evento'}
                        </h2>
                        <p className="text-xs text-gray-500 mt-0.5">
                            {eventToEdit ? 'Modifica los datos y configuración del evento.' : 'Configura un torneo, seminario o campamento para tus alumnos.'}
                        </p>
                    </div>
                    <button 
                        onClick={onClose}
                        className="p-2 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded-full transition-colors"
                    >
                        <FiX className="text-xl" />
                    </button>
                </div>

                {/* Body - Scrollable */}
                <div className="flex-1 overflow-y-auto p-6 space-y-5 hide-scrollbar bg-gray-50/40">
                    
                    {/* 1. Información Básica */}
                    <section className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm space-y-4">
                        <h3 className="text-base font-bold text-gray-800 flex items-center gap-2">
                            <FiInfo className="text-[var(--theme-primary)]" /> Información Básica
                        </h3>
                        
                        <div>
                            <label className="block text-xs font-semibold text-gray-700 mb-1.5">Nombre del evento *</label>
                            <input 
                                type="text" 
                                value={name} 
                                onChange={e => setName(e.target.value)} 
                                placeholder="Ej. Open de Ibarra" 
                                className="w-full px-3.5 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:border-[var(--theme-primary)] focus:ring-2 focus:ring-[var(--theme-primary)]/20 outline-none transition-all" 
                            />
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div className="min-w-0">
                                <label className="block text-xs font-semibold text-gray-700 mb-1.5">Tipo de Evento</label>
                                <PremiumSelect 
                                    value={type} 
                                    onChange={e => setType(e.target.value)} 
                                    className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:border-[var(--theme-primary)] focus:ring-2 focus:ring-[var(--theme-primary)]/20 outline-none transition-all appearance-none text-sm"
                                >
                                    <option value="Torneo">Torneo</option>
                                    <option value="Seminario">Seminario</option>
                                    <option value="Campamento">Campamento</option>
                                    <option value="Tope">Tope</option>
                                </PremiumSelect>
                            </div>
                            <div className="min-w-0">
                                <label className="block text-xs font-semibold text-gray-700 mb-1.5">Estado del Evento</label>
                                <PremiumSelect 
                                    value={status} 
                                    onChange={e => setStatus(e.target.value)} 
                                    className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:border-[var(--theme-primary)] focus:ring-2 focus:ring-[var(--theme-primary)]/20 outline-none transition-all appearance-none text-sm font-semibold text-gray-800"
                                >
                                    <option value="Próximamente">🟡 Próximamente</option>
                                    <option value="Activo">🟢 Activo (Abierto)</option>
                                    <option value="Finalizado">⚪ Finalizado</option>
                                    <option value="Cancelado">🔴 Cancelado</option>
                                </PremiumSelect>
                            </div>
                        </div>

                        <div>
                            <label className="block text-xs font-semibold text-gray-700 mb-1.5">Imagen Promocional</label>
                            <div className="flex items-center gap-3 p-3 bg-gray-50 border border-dashed border-gray-300 rounded-xl hover:border-[var(--theme-primary)]/50 transition-colors">
                                {imagePreview ? (
                                    <div className="w-16 h-12 rounded-lg overflow-hidden flex-shrink-0 border border-gray-200 bg-white">
                                        <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
                                    </div>
                                ) : (
                                    <div className="w-12 h-12 rounded-lg flex items-center justify-center flex-shrink-0 bg-white border border-gray-200 text-gray-400">
                                        <FiImage className="text-lg" />
                                    </div>
                                )}
                                <div className="flex-1 min-w-0">
                                    <p className="text-xs font-medium text-gray-700 truncate">
                                        {imageFile ? imageFile.name : (imagePreview ? 'Imagen cargada' : 'Sube un banner para el evento')}
                                    </p>
                                    <p className="text-[11px] text-gray-400">PNG, JPG o WebP</p>
                                </div>
                                <div className="flex items-center gap-2 flex-shrink-0">
                                    {imagePreview && (
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setImageFile(null);
                                                setImagePreview('');
                                            }}
                                            title="Quitar imagen"
                                            className="p-2 text-gray-400 hover:text-gray-700 hover:bg-gray-200/70 rounded-lg transition-colors"
                                        >
                                            <FiTrash2 className="text-sm" />
                                        </button>
                                    )}
                                    <label className="px-3.5 py-2 rounded-lg text-xs font-semibold bg-[var(--theme-primary)]/10 text-[var(--theme-primary)] hover:bg-[var(--theme-primary)]/20 cursor-pointer transition-colors">
                                        {imagePreview ? 'Cambiar' : 'Seleccionar'}
                                        <input 
                                            type="file" 
                                            accept="image/*"
                                            className="hidden"
                                            onChange={e => {
                                                const file = e.target.files?.[0];
                                                if (file) {
                                                    setImageFile(file);
                                                    setImagePreview(URL.createObjectURL(file));
                                                }
                                            }} 
                                        />
                                    </label>
                                </div>
                            </div>
                        </div>
                    </section>

                    {/* 2. Detalles de Logística */}
                    <section className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm space-y-4">
                        <h3 className="text-base font-bold text-gray-800 flex items-center gap-2">
                            <FiMapPin className="text-[var(--theme-primary)]" /> Logística
                        </h3>
                        
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div className="min-w-0">
                                <div className="flex items-center justify-between mb-1.5">
                                    <label className="block text-xs font-semibold text-gray-700">Ubicación *</label>
                                    <button 
                                        type="button" 
                                        onClick={() => setShowMap(!showMap)} 
                                        className="text-xs font-semibold text-[var(--theme-primary)] hover:underline flex items-center gap-1"
                                    >
                                        <FiMap /> {showMap ? 'Ocultar Mapa' : 'Usar Mapa'}
                                    </button>
                                </div>
                                <div className="relative">
                                    <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"><FiMapPin /></span>
                                    <input 
                                        type="text" 
                                        value={location} 
                                        onChange={e => setLocation(e.target.value)} 
                                        placeholder="Coliseo General Rumiñahui" 
                                        className="w-full pl-10 pr-3.5 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:border-[var(--theme-primary)] focus:ring-2 focus:ring-[var(--theme-primary)]/20 outline-none transition-all" 
                                    />
                                </div>
                            </div>
                            <div className="min-w-0">
                                <label className="block text-xs font-semibold text-gray-700 mb-1.5">Fecha y Hora *</label>
                                <input 
                                    type="datetime-local" 
                                    value={date} 
                                    onChange={e => setDate(e.target.value)} 
                                    className="w-full px-3.5 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:border-[var(--theme-primary)] focus:ring-2 focus:ring-[var(--theme-primary)]/20 outline-none transition-all" 
                                />
                            </div>
                        </div>

                        {showMap && (
                            <div className="pt-1 animate-fadeIn">
                                <p className="text-xs text-gray-500 mb-2">Haz clic en el mapa para marcar la ubicación exacta del evento.</p>
                                <MapPicker position={coordinates} onChange={setCoordinates} />
                                {coordinates && (
                                    <p className="text-xs text-[var(--theme-primary)] mt-2 font-medium">
                                        Coordenadas seleccionadas: {coordinates.lat.toFixed(6)}, {coordinates.lng.toFixed(6)}
                                    </p>
                                )}
                            </div>
                        )}
                    </section>

                    {/* 3. Precios y Cupos */}
                    <section className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm space-y-4">
                        <h3 className="text-base font-bold text-gray-800 flex items-center gap-2">
                            <FiUsers className="text-[var(--theme-primary)]" /> Participación y Precios
                        </h3>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                            <div className="min-w-0">
                                <label className="block text-xs font-semibold text-gray-700 mb-1.5">Cupos Totales *</label>
                                <div className="relative">
                                    <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"><FiUsers /></span>
                                    <input 
                                        type="number" 
                                        min="1"
                                        value={totalSpots} 
                                        onChange={e => setTotalSpots(e.target.value ? Number(e.target.value) : '')} 
                                        placeholder="Ej: 150" 
                                        className="w-full pl-10 pr-3.5 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:border-[var(--theme-primary)] focus:ring-2 focus:ring-[var(--theme-primary)]/20 outline-none transition-all" 
                                    />
                                </div>
                            </div>
                            <div className="min-w-0">
                                <label className="block text-xs font-semibold text-gray-700 mb-1.5">Precio al Alumno ($) *</label>
                                <div className="relative">
                                    <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"><FiDollarSign /></span>
                                    <input 
                                        type="number" 
                                        min="0"
                                        step="0.01"
                                        value={price} 
                                        onChange={e => setPrice(e.target.value === '' ? '' : Number(e.target.value))} 
                                        placeholder="12.00" 
                                        className="w-full pl-10 pr-3.5 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:border-[var(--theme-primary)] focus:ring-2 focus:ring-[var(--theme-primary)]/20 outline-none transition-all" 
                                    />
                                </div>
                            </div>
                            <div className="min-w-0">
                                <label className="block text-xs font-semibold text-gray-700 mb-1.5">Costo Asociación ($)</label>
                                <div className="relative">
                                    <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"><FiDollarSign /></span>
                                    <input 
                                        type="number" 
                                        min="0"
                                        step="0.01"
                                        value={externalCost} 
                                        onChange={e => setExternalCost(e.target.value === '' ? '' : Number(e.target.value))} 
                                        placeholder="0.00" 
                                        className="w-full pl-10 pr-3.5 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:border-[var(--theme-primary)] focus:ring-2 focus:ring-[var(--theme-primary)]/20 outline-none transition-all" 
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Live Profit Summary */}
                        <div className={`rounded-xl border p-3.5 flex flex-wrap items-center justify-between gap-3 ${
                            hasLoss ? 'bg-red-50/70 border-red-200' : 'bg-gradient-to-r from-amber-50/60 via-white to-red-50/40 border-amber-200/70'
                        }`}>
                            <div className="text-xs text-gray-600 space-y-0.5">
                                <p>Total cobrado: <span className="font-bold text-gray-900">${numericPrice.toFixed(2)}</span></p>
                                <p>A la asociación / tercero: <span className="font-bold text-gray-800">${numericExternal.toFixed(2)}</span></p>
                            </div>
                            <div className="text-right">
                                <p className="text-[10px] font-bold uppercase tracking-wider text-gray-400">Ganancia club / alumno</p>
                                <p className={`text-lg font-black ${hasLoss ? 'text-red-600' : 'text-[var(--theme-primary)]'}`}>
                                    ${clubProfit.toFixed(2)}
                                </p>
                                {hasLoss && (
                                    <p className="text-[10px] font-semibold text-red-600">El costo supera el precio al alumno</p>
                                )}
                            </div>
                        </div>
                    </section>
                    
                    {/* Padding bottom para el scroll */}
                    <div className="h-2"></div>
                </div>

                {/* Footer / Actions */}
                <div className="px-6 py-4 border-t border-gray-100 bg-white flex justify-end gap-3 z-10 sticky bottom-0">
                    <button 
                        onClick={onClose}
                        className="px-5 py-2.5 rounded-xl text-sm font-semibold text-gray-500 hover:bg-gray-100 transition-colors"
                    >
                        Cancelar
                    </button>
                    <button 
                        onClick={handleSubmit}
                        disabled={isSubmitting || !name || !location || !date || totalSpots === '' || price === '' || hasLoss}
                        className="px-7 py-2.5 rounded-xl text-sm font-bold text-white bg-gradient-to-r from-[var(--theme-primary)] to-[var(--theme-primary-dark)] hover:opacity-95 shadow-sm transition-all disabled:opacity-50"
                    >
                        {isSubmitting 
                            ? (eventToEdit ? 'Guardando...' : 'Creando...') 
                            : (eventToEdit ? 'Guardar Cambios' : 'Crear Evento')
                        }
                    </button>
                </div>
                
            </div>
            
            {/* Minimal inline CSS for the slide animation */}
            <style>{`
                .animate-slide-in-right {
                    animation: slideInRight 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards;
                }
                @keyframes slideInRight {
                    from { transform: translateX(100%); }
                    to { transform: translateX(0); }
                }
                .hide-scrollbar::-webkit-scrollbar {
                    display: none;
                }
                .hide-scrollbar {
                    -ms-overflow-style: none;
                    scrollbar-width: none;
                }
            `}</style>
        </div>
    );
};
