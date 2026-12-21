import React, { useState } from 'react';
import { FiUsers, FiSettings, FiPlus, FiMoreHorizontal } from 'react-icons/fi';
import { useNavigate } from 'react-router-dom';
import { ClassGroup } from '../../../../services/classes.service';

interface Props {
    onCreateNew?: () => void;
    classes: ClassGroup[];
}

const getLevelConfig = (level: string) => {
    switch (level) {
        case 'Principiantes':
            return {
                badge: 'bg-gray-100 text-gray-800 border-gray-200',
                squircle: 'theme-squircle-dark text-white',
                topLine: 'from-[var(--theme-obsidian)] via-[var(--theme-gold)] to-transparent',
            };
        case 'Intermedios':
            return {
                badge: 'bg-amber-50 text-amber-800 border-amber-200',
                squircle: 'theme-squircle-gold text-gray-950',
                topLine: 'from-[var(--theme-gold)] via-[var(--theme-primary)] to-transparent',
            };
        case 'Avanzados':
            return {
                badge: 'bg-red-50 text-[var(--theme-primary)] border-red-200',
                squircle: 'theme-squircle-red text-white',
                topLine: 'from-[var(--theme-primary)] via-[var(--theme-gold)] to-transparent',
            };
        case 'Competición':
            return {
                badge: 'bg-red-50 text-[var(--theme-primary)] border-red-200',
                squircle: 'theme-squircle-red text-white',
                topLine: 'from-[var(--theme-primary)] via-[var(--theme-obsidian)] to-transparent',
            };
        default:
            return {
                badge: 'bg-gray-100 text-gray-700 border-gray-200',
                squircle: 'theme-squircle-dark text-white',
                topLine: 'from-[var(--theme-primary)] via-[var(--theme-gold)] to-transparent',
            };
    }
};

export const ClassesGroupsView: React.FC<Props> = ({ onCreateNew, classes }) => {
    const navigate = useNavigate();
    const [openMenuId, setOpenMenuId] = useState<string | null>(null);
    
    return (
        <div className="flex flex-col h-full">
            {/* Toolbar */}
            <div className="flex flex-wrap justify-between items-center mb-6 gap-4">
                <div>
                    <h2 className="text-xl font-extrabold text-gray-900 flex items-center gap-2">
                        <span className="w-1 h-5 rounded-full bg-[var(--theme-primary)]" />
                        <span>Grupos de Entrenamiento</span>
                    </h2>
                    <p className="text-sm text-gray-500 mt-0.5">Agrupaciones fijas de alumnos para asignación masiva.</p>
                </div>
                <div className="flex gap-3">
                    <button
                        onClick={() => navigate('/club/settings')}
                        className="flex items-center gap-2 px-4 py-2.5 border border-gray-200 hover:border-[var(--theme-gold)]/70 hover:bg-amber-50/30 text-gray-700 bg-white rounded-xl shadow-sm text-sm font-bold transition-all"
                    >
                        <FiSettings className="text-[var(--theme-primary)]" /> Configuraciones
                    </button>
                    <button 
                        onClick={() => {
                            if (onCreateNew) onCreateNew();
                        }}
                        className="flex items-center gap-2 px-4 py-2.5 text-white bg-gradient-to-r from-[var(--theme-primary)] to-[var(--theme-primary-dark)] hover:brightness-110 rounded-xl shadow-md shadow-red-600/20 text-sm font-bold transition-all"
                    >
                        <FiPlus /> Nuevo Grupo
                    </button>
                </div>
            </div>

            {/* Grid de Grupos */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {classes.length === 0 && (
                    <div className="col-span-full py-10 text-center text-gray-500">
                        No hay clases creadas. Haz clic en "Nuevo Grupo" para crear una.
                    </div>
                )}
                {classes.map(group => {
                    const { badge, squircle, topLine } = getLevelConfig(group.level);
                    const enrolledCount = group.enrolled || 0;
                    const capacity = group.capacity || 1;
                    const pct = Math.min(100, Math.round((enrolledCount / capacity) * 100));
                    return (
                    <div 
                        key={group.id}
                        onClick={() => navigate(`/club/groups/${group.id}`)}
                        className="theme-card-luxury transition-all cursor-pointer group flex flex-col overflow-hidden relative"
                    >
                        <span className={`pointer-events-none absolute top-0 left-0 h-[2.5px] w-24 bg-gradient-to-r ${topLine} z-10`} aria-hidden="true" />
                        {/* Cabecera del Card */}
                        <div className="p-5 pb-4 border-b border-gray-100">
                            <div className="flex justify-between items-start mb-3 relative">
                                <div className="flex items-center gap-2.5">
                                    <div className={`${squircle} w-9 h-9 rounded-xl flex items-center justify-center -rotate-3 shrink-0`}>
                                        <FiUsers className="text-base" />
                                    </div>
                                    <span className={`px-2.5 py-0.5 rounded-full border text-[10px] font-bold uppercase tracking-wider ${badge}`}>
                                        {group.level || 'Sin nivel'}
                                    </span>
                                </div>
                                <button
                                    type="button"
                                    aria-label={`Opciones de ${group.name}`}
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        setOpenMenuId((prev) => (prev === group.id ? null : group.id));
                                    }}
                                    className="p-1.5 rounded-lg text-gray-400 hover:text-[var(--theme-primary)] hover:bg-red-50 transition-colors"
                                >
                                    <FiMoreHorizontal />
                                </button>
                                {openMenuId === group.id && (
                                    <div
                                        onClick={(e) => e.stopPropagation()}
                                        className="absolute right-0 top-7 w-44 bg-white text-gray-700 rounded-xl shadow-lg border border-gray-100 py-1.5 z-30"
                                    >
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setOpenMenuId(null);
                                                navigate(`/club/groups/${group.id}`);
                                            }}
                                            className="w-full text-left px-3.5 py-2 text-xs font-medium hover:bg-gray-50"
                                        >
                                            Ver miembros del grupo
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setOpenMenuId(null);
                                                navigate(`/club/courses/${group.id}`);
                                            }}
                                            className="w-full text-left px-3.5 py-2 text-xs font-medium hover:bg-gray-50"
                                        >
                                            Editar detalle de clase
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setOpenMenuId(null);
                                                navigate('/club/attendance');
                                            }}
                                            className="w-full text-left px-3.5 py-2 text-xs font-medium hover:bg-gray-50"
                                        >
                                            Tomar asistencia
                                        </button>
                                    </div>
                                )}
                            </div>
                            <h3 className="text-lg font-extrabold text-gray-900 leading-tight mb-0.5 group-hover:text-[var(--theme-primary)] transition-colors">{group.name}</h3>
                            <p className="text-xs font-medium text-gray-500">{group.instructorName || 'Sin Instructor'}</p>
                        </div>

                        {/* Detalles */}
                        <div className="p-5 flex-1 flex flex-col">
                            <div className="flex justify-between items-center mb-4 text-sm">
                                <div>
                                    <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider mb-0.5">Capacidad</p>
                                    <p className="font-bold text-gray-800">{group.capacity} alumnos</p>
                                </div>
                                <div className="text-right">
                                    <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider mb-0.5">Cinturones</p>
                                    <p className="font-semibold text-gray-700 truncate max-w-[120px]" title={group.beltColor || 'Todos'}>{group.beltColor || 'Todos'}</p>
                                </div>
                            </div>

                            {/* Avatares, barra de ocupación y contador */}
                            <div className="mt-auto pt-3 border-t border-gray-100 space-y-2.5">
                                <div className="w-full h-1.5 bg-gray-100 rounded-full overflow-hidden">
                                    <div className="h-full bg-gradient-to-r from-[var(--theme-primary)] to-[var(--theme-gold)] rounded-full transition-all" style={{ width: `${pct}%` }} />
                                </div>
                                <div className="flex justify-between items-center">
                                    <div className="flex -space-x-2">
                                        {Array.from({ length: Math.min(enrolledCount, 4) }).map((_, i) => (
                                            <div
                                                key={i}
                                                className="w-7 h-7 rounded-full border-2 border-white bg-gradient-to-br from-[var(--theme-primary)] to-[var(--theme-primary-dark)] text-white flex items-center justify-center text-[10px] font-extrabold shadow-sm"
                                            >
                                                A{i + 1}
                                            </div>
                                        ))}
                                        {enrolledCount > 4 && (
                                            <div className="w-7 h-7 rounded-full border-2 border-white bg-amber-50 text-amber-800 flex items-center justify-center text-[10px] font-bold">
                                                +{enrolledCount - 4}
                                            </div>
                                        )}
                                        {enrolledCount === 0 && (
                                            <span className="text-[11px] text-gray-400 font-medium">Sin alumnos aún</span>
                                        )}
                                    </div>
                                    <div className="flex items-center gap-1.5 text-xs font-extrabold text-gray-700">
                                        <FiUsers className="text-[var(--theme-primary)]" /> {enrolledCount} / {group.capacity}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                )})}
            </div>
        </div>
    );
};
