import React, { useState } from 'react';
import { FiX, FiInfo, FiCalendar, FiMapPin, FiUsers, FiDollarSign, FiTag, FiMap } from 'react-icons/fi';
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
            setImageFile(null);
            setImagePreview('');
            setDescription('');
            setShowMap(false);
            setCoordinates(null);
        }
    }, [eventToEdit, isOpen]);

    if (!isOpen) return null;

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
                price: Number(price),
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
                <div className="flex items-center justify-between px-8 py-6 border-b border-gray-100 bg-white z-10 sticky top-0">
                    <div>
                        <h2 className="text-2xl font-bold text-gray-900">
                            {eventToEdit ? 'Editar Evento' : 'Crear Nuevo Evento'}
                        </h2>
                        <p className="text-sm text-gray-500 mt-1">
                            {eventToEdit ? 'Modifica los datos y configuración del evento.' : 'Configura un torneo, seminario o campamento para tus alumnos.'}
                        </p>
                    </div>
                    <button 
                        onClick={onClose}
                        className="p-2 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded-full transition-colors"
                    >
                        <FiX className="text-2xl" />
                    </button>
                </div>

                {/* Body - Scrollable */}
                <div className="flex-1 overflow-y-auto p-8 space-y-8 hide-scrollbar bg-gray-50/30">
                    
                    {/* 1. Información Básica */}
                    <section className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
                        <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
                            <FiInfo className="text-[var(--theme-primary)]" /> Información Básica
                        </h3>
                        
                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-1">Nombre del evento *</label>
                                <input 
                                    type="text" 
                                    value={name} 
                                    onChange={e => setName(e.target.value)} 
                                    placeholder="Ej. Open de Ibarra" 
                                    className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:border-[var(--theme-primary)] focus:ring-2 focus:ring-[var(--theme-primary)]/20 outline-none transition-all" 
                                />
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-1">Tipo de Evento</label>
                                    <PremiumSelect 
                                        value={type} 
                                        onChange={e => setType(e.target.value)} 
                                        className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:border-[var(--theme-primary)] focus:ring-2 focus:ring-[var(--theme-primary)]/20 outline-none transition-all appearance-none text-sm"
                                    >
                                        <option value="Torneo">Torneo</option>
                                        <option value="Seminario">Seminario</option>
                                        <option value="Campamento">Campamento</option>
                                        <option value="Tope">Tope</option>
                                    </PremiumSelect>
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-1">Estado del Evento</label>
                                    <PremiumSelect 
                                        value={status} 
                                        onChange={e => setStatus(e.target.value)} 
                                        className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:border-[var(--theme-primary)] focus:ring-2 focus:ring-[var(--theme-primary)]/20 outline-none transition-all appearance-none text-sm font-bold text-gray-800"
                                    >
                                        <option value="Próximamente">🟡 Próximamente (Bloquea inscripciones)</option>
                                        <option value="Activo">🟢 Activo (Inscripciones abiertas)</option>
                                        <option value="Finalizado">⚪ Finalizado (Mueve al Historial)</option>
                                        <option value="Cancelado">🔴 Cancelado (Mueve al Historial)</option>
                                    </PremiumSelect>
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-1">Imagen Promocional</label>
                                    <div className="flex items-center gap-2">
                                        {imagePreview && (
                                            <div className="w-10 h-10 rounded-lg overflow-hidden flex-shrink-0 border border-gray-200">
                                                <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
                                            </div>
                                        )}
                                        <input 
                                            type="file" 
                                            accept="image/*"
                                            onChange={e => {
                                                const file = e.target.files?.[0];
                                                if (file) {
                                                    setImageFile(file);
                                                    setImagePreview(URL.createObjectURL(file));
                                                }
                                            }} 
                                            className="w-full p-1.5 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:border-[var(--theme-primary)] focus:ring-2 focus:ring-[var(--theme-primary)]/20 outline-none transition-all text-xs file:mr-2 file:py-1 file:px-2.5 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-[var(--theme-primary)]/10 file:text-[var(--theme-primary)] hover:file:bg-[var(--theme-primary)]/20 cursor-pointer" 
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>
                    </section>

                    {/* 2. Detalles de Logística */}
                    <section className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
                        <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
                            <FiMapPin className="text-[var(--theme-primary)]" /> Logística
                        </h3>
                        
                        <div className="space-y-4">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <div className="flex items-center justify-between mb-1">
                                        <label className="block text-sm font-semibold text-gray-700">Ubicación *</label>
                                        <button 
                                            type="button" 
                                            onClick={() => setShowMap(!showMap)} 
                                            className="text-xs font-semibold text-[var(--theme-primary)] hover:underline flex items-center gap-1"
                                        >
                                            <FiMap /> {showMap ? 'Ocultar Mapa' : 'Usar Mapa'}
                                        </button>
                                    </div>
                                    <div className="relative">
                                        <span className="absolute left-3 top-3.5 text-gray-400"><FiMapPin /></span>
                                        <input 
                                            type="text" 
                                            value={location} 
                                            onChange={e => setLocation(e.target.value)} 
                                            placeholder="Coliseo General Rumiñahui" 
                                            className="w-full pl-10 p-3 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:border-[var(--theme-primary)] focus:ring-2 focus:ring-[var(--theme-primary)]/20 outline-none transition-all" 
                                        />
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-1">Fecha y Hora *</label>
                                    <div className="relative">
                                        <input 
                                            type="datetime-local" 
                                            value={date} 
                                            onChange={e => setDate(e.target.value)} 
                                            className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:border-[var(--theme-primary)] focus:ring-2 focus:ring-[var(--theme-primary)]/20 outline-none transition-all" 
                                        />
                                    </div>
                                </div>
                            </div>

                            {showMap && (
                                <div className="mt-4 animate-fadeIn">
                                    <p className="text-xs text-gray-500 mb-2">Haz clic en el mapa para marcar la ubicación exacta del evento.</p>
                                    <MapPicker position={coordinates} onChange={setCoordinates} />
                                    {coordinates && (
                                        <p className="text-xs text-[var(--theme-primary)] mt-2 font-medium">
                                            Coordenadas seleccionadas: {coordinates.lat.toFixed(6)}, {coordinates.lng.toFixed(6)}
                                        </p>
                                    )}
                                </div>
                            )}
                        </div>
                    </section>

                    {/* 3. Precios y Cupos */}
                    <section className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
                        <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
                            <FiUsers className="text-[var(--theme-primary)]" /> Participación
                        </h3>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-1">Cupos Totales *</label>
                                <div className="relative">
                                    <span className="absolute left-3 top-3.5 text-gray-400"><FiUsers /></span>
                                    <input 
                                        type="number" 
                                        min="1"
                                        value={totalSpots} 
                                        onChange={e => setTotalSpots(e.target.value ? Number(e.target.value) : '')} 
                                        placeholder="Ej: 150" 
                                        className="w-full pl-10 p-3 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:border-[var(--theme-primary)] focus:ring-2 focus:ring-[var(--theme-primary)]/20 outline-none transition-all" 
                                    />
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-1">Precio ($) *</label>
                                <div className="relative">
                                    <span className="absolute left-3 top-3.5 text-gray-400"><FiDollarSign /></span>
                                    <input 
                                        type="number" 
                                        min="0"
                                        step="0.01"
                                        value={price} 
                                        onChange={e => setPrice(e.target.value ? Number(e.target.value) : '')} 
                                        placeholder="0.00" 
                                        className="w-full pl-10 p-3 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:border-[var(--theme-primary)] focus:ring-2 focus:ring-[var(--theme-primary)]/20 outline-none transition-all" 
                                    />
                                </div>
                            </div>
                        </div>
                    </section>
                    
                    {/* Padding bottom para el scroll */}
                    <div className="h-10"></div>
                </div>

                {/* Footer / Actions */}
                <div className="p-6 border-t border-gray-100 bg-white flex justify-end gap-3 z-10 sticky bottom-0">
                    <button 
                        onClick={onClose}
                        className="px-6 py-2.5 rounded-xl font-bold text-gray-500 hover:bg-gray-100 transition-colors"
                    >
                        Cancelar
                    </button>
                    <button 
                        onClick={handleSubmit}
                        disabled={isSubmitting || !name || !location || !date || totalSpots === '' || price === ''}
                        className="px-8 py-2.5 rounded-xl font-bold text-white bg-[var(--theme-primary)] hover:bg-[var(--theme-primary-dark)] shadow-md shadow-purple-500/20 transition-all disabled:opacity-50"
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
