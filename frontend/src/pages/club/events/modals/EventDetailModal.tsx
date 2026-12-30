import React, { useState, useEffect } from 'react';
import { 
    FiX, FiCalendar, FiMapPin, FiUsers, FiDollarSign, FiTag, FiTrash2, 
    FiAward, FiUserPlus, FiArrowLeft, FiCheck, FiClock, FiSearch, FiEdit2
} from 'react-icons/fi';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import Swal from 'sweetalert2';
import type { Event, EventParticipation } from '../../../../services/events.service';
import { eventsService } from '../../../../services/events.service';
import { studentsService } from '../../../../services/students.service';
import type { Student } from '../../../../types/students.types';
import { PremiumSelect } from '../../../../components/ui/PremiumSelect';

interface EventDetailModalProps {
    event: Event | null;
    isOpen: boolean;
    onClose: () => void;
    onDeleted?: () => void;
    onEventUpdated?: () => void;
    onEditEvent?: (event: Event) => void;
}

export const EventDetailModal: React.FC<EventDetailModalProps> = ({ 
    event, 
    isOpen, 
    onClose, 
    onDeleted,
    onEventUpdated,
    onEditEvent
}) => {
    const [currentView, setCurrentView] = useState<'details' | 'inscriptions'>('details');
    const [participations, setParticipations] = useState<EventParticipation[]>([]);
    const [loadingParticipations, setLoadingParticipations] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);
    
    // Inscription modal/form
    const [isAddingStudent, setIsAddingStudent] = useState(false);
    const [studentsList, setStudentsList] = useState<Student[]>([]);
    const [selectedStudentId, setSelectedStudentId] = useState('');
    const [paymentStatus, setPaymentStatus] = useState('pagado');
    const [paymentMethod, setPaymentMethod] = useState('CASH');
    const [savingParticipation, setSavingParticipation] = useState(false);
    const [studentQuery, setStudentQuery] = useState('');
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);

    const lastEventIdRef = React.useRef<string | null>(null);

    useEffect(() => {
        if (isOpen && event) {
            // Only reset to 'details' view if we opened a different event
            if (lastEventIdRef.current !== event.id) {
                setCurrentView('details');
                lastEventIdRef.current = event.id;
            }
            setIsAddingStudent(false);
            loadParticipations();
        } else if (!isOpen) {
            lastEventIdRef.current = null;
        }
    }, [isOpen, event?.id]);

    const loadParticipations = async () => {
        if (!event) return;
        try {
            setLoadingParticipations(true);
            const res = await eventsService.getParticipations(event.id);
            setParticipations(res.data);
        } catch (error) {
            console.error('Error fetching participations:', error);
        } finally {
            setLoadingParticipations(false);
        }
    };

    const handleOpenAddStudent = async () => {
        try {
            setIsAddingStudent(true);
            setSelectedStudentId('');
            setStudentQuery('');
            setIsDropdownOpen(false);
            const res = await studentsService.getAll({ status: 'ACTIVE' as any });
            setStudentsList(res.data || []);
        } catch (error) {
            console.error('Error loading students:', error);
        }
    };

    const handleSaveParticipation = async () => {
        if (!event || !selectedStudentId) return;
        try {
            setSavingParticipation(true);
            await eventsService.addParticipation(event.id, selectedStudentId, paymentStatus, { paymentMethod });
            Swal.fire({
                title: '¡Inscrito!',
                text: 'El alumno ha sido inscrito con éxito.',
                icon: 'success',
                timer: 1500,
                showConfirmButton: false
            });
            setIsAddingStudent(false);
            setSelectedStudentId('');
            await loadParticipations();
            if (onEventUpdated) onEventUpdated();
        } catch (error: any) {
            Swal.fire('Error', error.response?.data?.message || 'No se pudo inscribir al alumno', 'error');
        } finally {
            setSavingParticipation(false);
        }
    };

    const handleRemoveParticipation = async (participationId: string, studentName: string) => {
        if (!event) return;
        const confirm = await Swal.fire({
            title: '¿Dar de baja?',
            text: `¿Deseas retirar a ${studentName} de este evento?`,
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#ef4444',
            confirmButtonText: 'Sí, retirar',
            cancelButtonText: 'Cancelar'
        });

        if (confirm.isConfirmed) {
            try {
                await eventsService.removeParticipation(event.id, participationId);
                await loadParticipations();
                if (onEventUpdated) onEventUpdated();
            } catch (error) {
                Swal.fire('Error', 'No se pudo retirar al alumno', 'error');
            }
        }
    };

    if (!isOpen || !event) return null;

    const formatDate = (dateStr: string) => {
        const d = new Date(dateStr);
        return d.toLocaleDateString('es-ES', { 
            weekday: 'long', 
            day: 'numeric', 
            month: 'long', 
            year: 'numeric', 
            hour: '2-digit', 
            minute: '2-digit', 
            hour12: true 
        });
    };

    const getImageUrl = (url?: string) => {
        if (!url) return 'https://images.unsplash.com/photo-1555597673-b21d5c935865?q=80&w=2070&auto=format&fit=crop';
        if (url.startsWith('http') || url.startsWith('data:')) return url;
        const API_URL = import.meta.env.VITE_API_URL || (import.meta.env.DEV ? 'http://localhost:4000/api' : '/api');
        const baseUrl = API_URL.replace('/api', '');
        return `${baseUrl}${url}`;
    };

    const handleDelete = async () => {
        const result = await Swal.fire({
            title: '¿Eliminar este evento?',
            text: `Se eliminará permanentemente "${event.name}". Esta acción no se puede deshacer.`,
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#ef4444',
            cancelButtonColor: '#6b7280',
            confirmButtonText: 'Sí, eliminar',
            cancelButtonText: 'Cancelar'
        });

        if (result.isConfirmed) {
            try {
                setIsDeleting(true);
                await eventsService.delete(event.id);
                Swal.fire('Eliminado', 'El evento ha sido eliminado correctamente.', 'success');
                onClose();
                if (onDeleted) onDeleted();
            } catch (error) {
                console.error('Error al eliminar evento:', error);
                Swal.fire('Error', 'No se pudo eliminar el evento.', 'error');
            } finally {
                setIsDeleting(false);
            }
        }
    };

    const takenSpots = participations.length > 0 ? participations.length : event.takenSpots;
    const spotsPercentage = event.totalSpots > 0 
        ? Math.min(100, Math.round((takenSpots / event.totalSpots) * 100)) 
        : 0;

    const hasCoords = typeof event.latitude === 'number' && typeof event.longitude === 'number' && !isNaN(event.latitude) && !isNaN(event.longitude);

    const enrolledIds = new Set(participations.map(p => p.studentId));
    const availableStudents = studentsList.filter(s => !enrolledIds.has(s.id));
    
    const searchedStudents = availableStudents.filter(s => {
        const fullName = `${s.firstName || s.user?.firstName || ''} ${s.lastName || s.user?.lastName || ''}`.toLowerCase();
        const customId = (s.customId || '').toLowerCase();
        const q = studentQuery.toLowerCase().trim();
        return !q || fullName.includes(q) || customId.includes(q);
    });

    const selectedStudent = studentsList.find(s => s.id === selectedStudentId);
    const selectedStudentName = selectedStudent 
        ? `${selectedStudent.firstName || selectedStudent.user?.firstName || ''} ${selectedStudent.lastName || selectedStudent.user?.lastName || ''}`.trim()
        : '';

    return (
        <div className="fixed inset-0 z-[999] flex justify-end bg-gray-900/40 backdrop-blur-sm transition-all duration-300">
            {/* Side Drawer Container - Offcanvas style on the right */}
            <div className="bg-white w-full max-w-2xl h-full shadow-2xl flex flex-col animate-slide-in-right overflow-hidden relative">
                
                {/* Header Image with Badges & Close Button */}
                <div className="relative h-64 w-full bg-gray-900 shrink-0">
                    <img 
                        src={getImageUrl(event.imageUrl)} 
                        alt={event.name} 
                        className="w-full h-full object-cover opacity-90"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent"></div>
                    
                    {/* Top Badges (Only in details view) */}
                    {currentView === 'details' && (
                        <div className="absolute top-4 left-4 flex gap-2">
                            <span className="px-3 py-1 bg-white/95 backdrop-blur-md rounded-full text-xs font-black tracking-wider uppercase text-gray-900 shadow-sm flex items-center gap-1.5">
                                <FiTag className="text-[var(--theme-primary)]" />
                                {event.type}
                            </span>
                            {(() => {
                                const st = (event.status || 'Activo').toLowerCase();
                                const isSoldOut = takenSpots >= event.totalSpots && event.totalSpots > 0;
                                
                                if (isSoldOut && st === 'activo') {
                                    return (
                                        <span className="px-3 py-1 bg-red-500 text-white font-black tracking-wider text-xs uppercase rounded-full shadow-sm">
                                            Agotado
                                        </span>
                                    );
                                }
                                if (st === 'próximamente' || st === 'proximamente') {
                                    return (
                                        <span className="px-3 py-1 bg-amber-400 text-amber-950 font-black tracking-wider text-xs uppercase rounded-full shadow-sm">
                                            🟡 Próximamente
                                        </span>
                                    );
                                }
                                if (st === 'finalizado') {
                                    return (
                                        <span className="px-3 py-1 bg-gray-500 text-white font-black tracking-wider text-xs uppercase rounded-full shadow-sm">
                                            ⚪ Finalizado
                                        </span>
                                    );
                                }
                                if (st === 'cancelado') {
                                    return (
                                        <span className="px-3 py-1 bg-red-600 text-white font-black tracking-wider text-xs uppercase rounded-full shadow-sm">
                                            🔴 Cancelado
                                        </span>
                                    );
                                }
                                return (
                                    <span className="px-3 py-1 bg-green-500 text-white font-black tracking-wider text-xs uppercase rounded-full shadow-sm">
                                        🟢 Inscripciones Abiertas
                                    </span>
                                );
                            })()}
                        </div>
                    )}

                    {/* Title and Nav in bottom of header */}
                    <div className="absolute bottom-4 left-6 right-6 text-white flex items-end justify-between gap-4">
                        <div>
                            <p className="text-xs font-bold tracking-widest uppercase text-purple-300 mb-0.5">
                                {currentView === 'inscriptions' ? 'Listado de Participantes' : 'Evento del Club'}
                            </p>
                            <h2 className="text-2xl md:text-3xl font-extrabold capitalize drop-shadow-md leading-tight">
                                {event.name}
                            </h2>
                        </div>
                        {currentView === 'inscriptions' && (
                            <span className="bg-purple-600/90 text-white text-xs font-bold px-3 py-1 rounded-full whitespace-nowrap shadow-sm">
                                {takenSpots} de {event.totalSpots} cupos
                            </span>
                        )}
                    </div>
                </div>

                {/* Content Body */}
                <div className="p-6 md:p-8 space-y-6 overflow-y-auto flex-1">
                    
                    {currentView === 'details' ? (
                        <>
                            {/* Quick Metric Cards */}
                            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                                {/* Price */}
                                <div className="bg-red-50/70 border border-red-100 rounded-2xl p-4 flex flex-col justify-between">
                                    <p className="text-[11px] font-bold text-[var(--theme-primary)] uppercase tracking-wider flex items-center gap-1">
                                        <FiDollarSign /> Costo de Inscripción
                                    </p>
                                    <p className="text-2xl font-black text-[var(--theme-primary)] mt-1">
                                        ${Number(event.price).toFixed(2)}
                                    </p>
                                </div>

                                {/* Cupos Card */}
                                <div 
                                    onClick={() => setCurrentView('inscriptions')}
                                    className="bg-amber-50/60 hover:bg-amber-100/50 border border-amber-200/80 rounded-2xl p-4 flex flex-col justify-between cursor-pointer transition-all shadow-sm"
                                    title="Ver lista de alumnos inscritos"
                                >
                                    <div className="flex items-center justify-between">
                                        <p className="text-[11px] font-bold text-amber-800 uppercase tracking-wider flex items-center gap-1.5">
                                            <FiUsers className="text-[var(--theme-primary)]" /> Cupos
                                        </p>
                                        <span className="text-xs font-bold text-indigo-900">{spotsPercentage}%</span>
                                    </div>
                                    <div className="mt-2">
                                        <p className="text-lg font-bold text-gray-900">
                                            {takenSpots} <span className="text-gray-400 font-normal text-sm">/ {event.totalSpots}</span>
                                        </p>
                                        <div className="w-full bg-gray-200 h-1.5 rounded-full mt-2">
                                            <div 
                                                className={`h-full rounded-full transition-all ${takenSpots >= event.totalSpots ? 'bg-red-500' : 'bg-[var(--theme-primary)]'}`}
                                                style={{ width: `${spotsPercentage}%` }}
                                            ></div>
                                        </div>
                                    </div>
                                </div>

                                {/* Points Reward */}
                                <div className="col-span-2 md:col-span-1 bg-amber-50/70 border border-amber-100 rounded-2xl p-4 flex flex-col justify-between">
                                    <p className="text-[11px] font-bold text-amber-700 uppercase tracking-wider flex items-center gap-1">
                                        <FiAward /> Puntos del Evento
                                    </p>
                                    <p className="text-2xl font-black text-amber-600 mt-1">
                                        +{event.pointsReward || 50} pts
                                    </p>
                                </div>
                            </div>

                            {/* Date and Location Information */}
                            <div className="space-y-3 bg-gray-50/70 p-4 rounded-2xl border border-gray-100">
                                <div className="flex items-start gap-3 text-sm text-gray-700">
                                    <div className="w-8 h-8 rounded-lg bg-white border border-gray-200 flex items-center justify-center text-[var(--theme-primary)] shrink-0 mt-0.5">
                                        <FiCalendar className="text-base" />
                                    </div>
                                    <div>
                                        <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">Fecha y Hora</p>
                                        <p className="font-semibold text-gray-900 capitalize mt-0.5">{formatDate(event.date)}</p>
                                    </div>
                                </div>

                                <div className="h-px bg-gray-200/60 w-full"></div>

                                <div className="flex items-start gap-3 text-sm text-gray-700">
                                    <div className="w-8 h-8 rounded-lg bg-white border border-gray-200 flex items-center justify-center text-[var(--theme-primary)] shrink-0 mt-0.5">
                                        <FiMapPin className="text-base" />
                                    </div>
                                    <div>
                                        <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">Ubicación</p>
                                        <p className="font-semibold text-gray-900 mt-0.5">{event.location}</p>
                                    </div>
                                </div>
                            </div>

                            {/* Description */}
                            {event.description && (
                                <div>
                                    <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Descripción y Bases</h4>
                                    <div className="bg-white border border-gray-100 rounded-2xl p-4 text-sm text-gray-600 leading-relaxed whitespace-pre-line shadow-sm">
                                        {event.description}
                                    </div>
                                </div>
                            )}

                            {/* Map Display if coordinates exist */}
                            {hasCoords && (
                                <div>
                                    <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                                        <FiMapPin /> Mapa del Evento
                                    </h4>
                                    <div className="h-52 w-full rounded-2xl overflow-hidden border border-gray-200 shadow-sm relative">
                                        <MapContainer 
                                            center={[event.latitude!, event.longitude!]} 
                                            zoom={15} 
                                            scrollWheelZoom={false} 
                                            style={{ height: '100%', width: '100%' }}
                                        >
                                            <TileLayer
                                                attribution='&copy; OpenStreetMap'
                                                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                                            />
                                            <Marker position={[event.latitude!, event.longitude!]}>
                                                <Popup>{event.name} - {event.location}</Popup>
                                            </Marker>
                                        </MapContainer>
                                    </div>
                                </div>
                            )}
                        </>
                    ) : (
                        /* Inscriptions View */
                        <div className="space-y-5">
                            {/* Action Header */}
                            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                                <div>
                                    <h3 className="text-lg font-bold text-gray-900">Alumnos Inscritos</h3>
                                    <p className="text-xs text-gray-500">Gestión de cupos y participantes de este evento.</p>
                                </div>
                                {(() => {
                                    const st = (event.status || 'Activo').toLowerCase();
                                    const isProximamente = st === 'próximamente' || st === 'proximamente';
                                    const isClosed = st === 'finalizado' || st === 'cancelado';
                                    const isSoldOut = takenSpots >= event.totalSpots && event.totalSpots > 0;

                                    if (isProximamente) {
                                        return (
                                            <span className="bg-amber-100 text-amber-800 px-3 py-1.5 rounded-xl text-xs font-bold border border-amber-200">
                                                Inscripciones próximamente
                                            </span>
                                        );
                                    }
                                    if (isClosed) {
                                        return (
                                            <span className="bg-gray-100 text-gray-600 px-3 py-1.5 rounded-xl text-xs font-bold border border-gray-200">
                                                Inscripciones cerradas
                                            </span>
                                        );
                                    }
                                    if (isSoldOut) {
                                        return (
                                            <span className="bg-red-100 text-red-700 px-3 py-1.5 rounded-xl text-xs font-bold border border-red-200">
                                                Cupos Agotados
                                            </span>
                                        );
                                    }
                                    return (
                                        <button 
                                            onClick={handleOpenAddStudent}
                                            className="bg-[var(--theme-primary)] hover:bg-[var(--theme-primary-dark)] text-white px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors shadow-sm"
                                        >
                                            <FiUserPlus className="text-sm" />
                                            <span>Inscribir Alumno</span>
                                        </button>
                                    );
                                })()}
                            </div>

                            {/* Form to Add Student */}
                            {isAddingStudent && (
                                <div className="bg-red-50/60 border border-red-200/80 rounded-2xl p-4 space-y-4 animate-in fade-in duration-200">
                                    <div className="flex justify-between items-center border-b border-red-100 pb-2">
                                        <h4 className="text-sm font-bold text-purple-900 flex items-center gap-1.5">
                                            <FiUserPlus /> Inscribir Alumno al Evento
                                        </h4>
                                        <button 
                                            onClick={() => setIsAddingStudent(false)}
                                            className="text-gray-400 hover:text-gray-600 text-sm"
                                        >
                                            <FiX />
                                        </button>
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                        {/* Student Search / Selector */}
                                        <div className="relative">
                                            <label className="block text-xs font-bold text-gray-700 mb-1">Buscar Alumno *</label>
                                            
                                            {selectedStudent ? (
                                                <div className="flex items-center justify-between bg-white border border-red-200 p-2 rounded-xl shadow-sm">
                                                    <div className="flex items-center gap-2 overflow-hidden">
                                                        <div className="w-7 h-7 rounded-full bg-red-100 text-[var(--theme-primary)] font-bold text-xs flex items-center justify-center shrink-0">
                                                            {selectedStudentName.charAt(0)}
                                                        </div>
                                                        <div className="truncate">
                                                            <p className="text-xs font-bold text-gray-900 truncate leading-tight">{selectedStudentName}</p>
                                                            <p className="text-[10px] text-gray-500">ID: {selectedStudent.customId || 'S/N'} • Cinta: {selectedStudent.beltLevel || 'Blanco'}</p>
                                                        </div>
                                                    </div>
                                                    <button 
                                                        type="button"
                                                        onClick={() => {
                                                            setSelectedStudentId('');
                                                            setStudentQuery('');
                                                        }}
                                                        className="text-gray-400 hover:text-red-500 p-1 transition-colors"
                                                        title="Cambiar alumno"
                                                    >
                                                        <FiX className="text-sm" />
                                                    </button>
                                                </div>
                                            ) : (
                                                <div className="relative">
                                                    <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm" />
                                                    <input 
                                                        type="text"
                                                        placeholder="Escribe el nombre o ID del alumno..."
                                                        value={studentQuery}
                                                        onChange={(e) => {
                                                            setStudentQuery(e.target.value);
                                                            setIsDropdownOpen(true);
                                                        }}
                                                        onFocus={() => setIsDropdownOpen(true)}
                                                        className="w-full pl-9 pr-3 py-2 bg-white border border-gray-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-[var(--theme-primary)]/30 shadow-sm"
                                                    />

                                                    {/* Suggestions Dropdown */}
                                                    {isDropdownOpen && (
                                                        <div className="absolute left-0 right-0 top-full mt-1 bg-white border border-gray-100 rounded-xl shadow-xl z-20 max-h-48 overflow-y-auto divide-y divide-gray-50">
                                                            {searchedStudents.length > 0 ? (
                                                                searchedStudents.map(s => {
                                                                    const name = `${s.firstName || s.user?.firstName || ''} ${s.lastName || s.user?.lastName || ''}`.trim();
                                                                    return (
                                                                        <div 
                                                                            key={s.id}
                                                                            onClick={() => {
                                                                                setSelectedStudentId(s.id);
                                                                                setStudentQuery('');
                                                                                setIsDropdownOpen(false);
                                                                            }}
                                                                            className="p-2.5 hover:bg-red-50/70 cursor-pointer flex items-center justify-between transition-colors text-xs"
                                                                        >
                                                                            <div className="flex items-center gap-2">
                                                                                <div className="w-6 h-6 rounded-full bg-red-100 text-[var(--theme-primary)] font-bold text-[10px] flex items-center justify-center shrink-0">
                                                                                    {name.charAt(0)}
                                                                                </div>
                                                                                <div>
                                                                                    <p className="font-bold text-gray-900 leading-tight">{name}</p>
                                                                                    <p className="text-[10px] text-gray-400">ID: {s.customId || 'S/N'}</p>
                                                                                </div>
                                                                            </div>
                                                                            <span className="text-[10px] bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full font-medium">
                                                                                {s.beltLevel || 'Blanco'}
                                                                            </span>
                                                                        </div>
                                                                    );
                                                                })
                                                            ) : (
                                                                <div className="p-3 text-center text-[11px] text-gray-400">
                                                                    {studentQuery ? 'No se encontraron alumnos' : 'No hay alumnos disponibles'}
                                                                </div>
                                                            )}
                                                        </div>
                                                    )}
                                                </div>
                                            )}
                                        </div>

                                        <div>
                                            <label className="block text-xs font-bold text-gray-700 mb-1">Estado del Pago</label>
                                            <PremiumSelect 
                                                value={paymentStatus}
                                                onChange={(e) => setPaymentStatus(e.target.value)}
                                                className="w-full bg-white border border-gray-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-[var(--theme-primary)]/30 shadow-sm"
                                            >
                                                <option value="pagado">Pagado</option>
                                                <option value="pendiente">Pendiente</option>
                                            </PremiumSelect>
                                        </div>

                                        {paymentStatus === 'pagado' && Number(event.price || 0) > 0 && (
                                            <div>
                                                <label className="block text-xs font-bold text-gray-700 mb-1">Método de Pago</label>
                                                <PremiumSelect
                                                    value={paymentMethod}
                                                    onChange={(e) => setPaymentMethod(e.target.value)}
                                                    className="w-full bg-white border border-gray-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-[var(--theme-primary)]/30 shadow-sm"
                                                >
                                                    <option value="CASH">Efectivo</option>
                                                    <option value="TRANSFER">Transferencia</option>
                                                    <option value="CARD">Tarjeta</option>
                                                </PremiumSelect>
                                            </div>
                                        )}
                                    </div>

                                    <div className="flex justify-end gap-2 pt-1">
                                        <button 
                                            onClick={() => setIsAddingStudent(false)}
                                            className="px-3 py-1.5 text-xs font-semibold text-gray-600 hover:bg-white rounded-lg transition-colors"
                                        >
                                            Cancelar
                                        </button>
                                        <button 
                                            onClick={handleSaveParticipation}
                                            disabled={!selectedStudentId || savingParticipation}
                                            className="bg-[var(--theme-primary)] hover:bg-[var(--theme-primary-dark)] text-white px-4 py-1.5 rounded-lg text-xs font-bold transition-colors disabled:opacity-50"
                                        >
                                            {savingParticipation ? 'Guardando...' : 'Confirmar Inscripción'}
                                        </button>
                                    </div>
                                </div>
                            )}

                            {/* Financial Summary for this Event */}
                            {(() => {
                                const paidList = participations.filter(p => (p.paymentStatus || '').toLowerCase() === 'pagado');
                                const unitPrice = Number(event.price || 0);
                                const unitExternal = Math.min(Number(event.externalCost || 0), unitPrice);
                                const totalCollected = paidList.reduce((sum, p) => sum + Number(p.amountPaid ?? unitPrice), 0);
                                const totalProfit = paidList.reduce((sum, p) => sum + Number(p.clubProfit ?? Math.max(0, unitPrice - unitExternal)), 0);
                                const totalPassThrough = Math.max(0, totalCollected - totalProfit);

                                if (unitPrice <= 0 && totalCollected <= 0) return null;
                                return (
                                    <div className="grid grid-cols-3 gap-2.5 bg-gradient-to-r from-gray-50 via-white to-amber-50/40 border border-gray-200/80 rounded-2xl p-3">
                                        <div>
                                            <p className="text-[10px] font-bold uppercase tracking-wider text-gray-400">Recaudado</p>
                                            <p className="text-sm font-black text-gray-900 mt-0.5">${totalCollected.toFixed(2)}</p>
                                        </div>
                                        <div className="border-l border-gray-200/70 pl-2.5">
                                            <p className="text-[10px] font-bold uppercase tracking-wider text-gray-400">Asociación</p>
                                            <p className="text-sm font-black text-amber-700 mt-0.5">${totalPassThrough.toFixed(2)}</p>
                                        </div>
                                        <div className="border-l border-gray-200/70 pl-2.5">
                                            <p className="text-[10px] font-bold uppercase tracking-wider text-gray-400">Ganancia Club</p>
                                            <p className="text-sm font-black text-[var(--theme-primary)] mt-0.5">${totalProfit.toFixed(2)}</p>
                                        </div>
                                    </div>
                                );
                            })()}

                            {/* Participations List */}
                            {loadingParticipations ? (
                                <div className="space-y-3 animate-pulse py-2">
                                    {[1, 2, 3].map((i) => (
                                        <div key={i} className="p-4 rounded-xl border border-gray-100 flex items-center justify-between">
                                            <div className="flex items-center gap-3">
                                                <div className="w-8 h-8 rounded-full bg-gray-200/80" />
                                                <div className="h-3.5 w-32 rounded bg-gray-200" />
                                            </div>
                                            <div className="h-5 w-16 rounded-full bg-gray-100" />
                                        </div>
                                    ))}
                                </div>
                            ) : participations.length > 0 ? (
                                <div className="border border-gray-100 rounded-2xl overflow-hidden shadow-sm">
                                    <table className="w-full text-left text-sm">
                                        <thead className="bg-gray-50/80 border-b border-gray-100 text-[11px] font-bold text-gray-500 uppercase tracking-wider">
                                            <tr>
                                                <th className="py-3 px-4">Alumno</th>
                                                <th className="py-3 px-4">Cinturón</th>
                                                <th className="py-3 px-4 text-center">Estado Pago</th>
                                                <th className="py-3 px-4 text-center">Acciones</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-gray-100">
                                            {participations.map((p) => {
                                                const sName = p.student?.user 
                                                    ? `${p.student.user.firstName} ${p.student.user.lastName}` 
                                                    : 'Alumno';
                                                const belt = p.student?.beltLevel || 'Blanco';
                                                const isPaid = p.paymentStatus?.toLowerCase() === 'pagado';

                                                return (
                                                    <tr key={p.id} className="hover:bg-gray-50/50 transition-colors">
                                                        <td className="py-3 px-4 font-semibold text-gray-800">
                                                            <div className="flex items-center gap-2.5">
                                                                <div className="w-7 h-7 rounded-full bg-red-100 text-[var(--theme-primary)] flex items-center justify-center font-bold text-xs shrink-0">
                                                                    {sName.charAt(0)}
                                                                </div>
                                                                <div>
                                                                    <p className="text-xs font-bold text-gray-900 leading-tight">{sName}</p>
                                                                    <p className="text-[10px] text-gray-400">ID: {p.student?.customId || '—'}</p>
                                                                </div>
                                                            </div>
                                                        </td>
                                                        <td className="py-3 px-4">
                                                            <span className="text-xs font-semibold text-gray-600 bg-gray-100 px-2 py-0.5 rounded-md">
                                                                {belt}
                                                            </span>
                                                        </td>
                                                        <td className="py-3 px-4 text-center">
                                                            <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border ${
                                                                isPaid 
                                                                    ? 'bg-green-50 text-green-700 border-green-200' 
                                                                    : 'bg-amber-50 text-amber-700 border-amber-200'
                                                            }`}>
                                                                {isPaid ? <FiCheck /> : <FiClock />}
                                                                {p.paymentStatus}
                                                            </span>
                                                        </td>
                                                        <td className="py-3 px-4 text-center">
                                                            <button 
                                                                onClick={() => handleRemoveParticipation(p.id, sName)}
                                                                className="text-gray-400 hover:text-red-600 p-1 rounded-md transition-colors"
                                                                title="Dar de baja del evento"
                                                            >
                                                                <FiTrash2 className="text-sm" />
                                                            </button>
                                                        </td>
                                                    </tr>
                                                );
                                            })}
                                        </tbody>
                                    </table>
                                </div>
                            ) : (
                                <div className="bg-gray-50 border border-gray-100 rounded-2xl p-8 text-center">
                                    <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center text-gray-400 mx-auto mb-3 shadow-sm">
                                        <FiUsers className="text-xl text-[var(--theme-primary)]" />
                                    </div>
                                    <h4 className="text-sm font-bold text-gray-800">Sin inscritos por ahora</h4>
                                    <p className="text-xs text-gray-500 mt-1 max-w-xs mx-auto">
                                        Aún no hay alumnos anotados en este evento. Haz clic en "Inscribir Alumno" para registrar el primero.
                                    </p>
                                </div>
                            )}
                        </div>
                    )}

                </div>

                {/* Footer Actions */}
                <div className="p-4 md:px-8 border-t border-gray-100 bg-gray-50/50 flex items-center justify-between gap-3 shrink-0">
                    {currentView === 'inscriptions' ? (
                        <button
                            onClick={() => setCurrentView('details')}
                            className="text-gray-600 hover:text-gray-900 border border-gray-200 hover:bg-white px-4 py-2.5 rounded-xl font-semibold text-xs flex items-center gap-1.5 transition-colors"
                        >
                            <FiArrowLeft /> Volver a detalles
                        </button>
                    ) : (
                        <button
                            onClick={() => setCurrentView('inscriptions')}
                            className="bg-red-50 hover:bg-red-100 text-[var(--theme-primary)] border border-red-200 px-4 py-2.5 rounded-xl font-bold text-xs flex items-center gap-2 transition-colors shadow-sm"
                        >
                            <FiUsers className="text-sm" />
                            <span>Ver Inscritos ({takenSpots})</span>
                        </button>
                    )}

                    <button
                        onClick={onClose}
                        className="bg-gray-800 hover:bg-gray-900 text-white px-6 py-2.5 rounded-xl font-bold text-sm transition-colors shadow-sm"
                    >
                        Cerrar
                    </button>
                </div>

            </div>
        </div>
    );
};
