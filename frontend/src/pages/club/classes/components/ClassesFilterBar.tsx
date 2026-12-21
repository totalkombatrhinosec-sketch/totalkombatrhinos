import React from 'react';
import { FiSearch, FiRefreshCw } from 'react-icons/fi';
import { PremiumSelect } from '../../../../components/ui/PremiumSelect';

export interface ClassFilters {
    search: string;
    day: string;
    level: string;
    instructor: string;
}

interface ClassesFilterBarProps {
    filters?: ClassFilters;
    onFilterChange?: (next: ClassFilters) => void;
    instructors?: string[];
}

export const ClassesFilterBar: React.FC<ClassesFilterBarProps> = ({
    filters = { search: '', day: 'Todos', level: 'Todos', instructor: 'Todos' },
    onFilterChange,
    instructors = []
}) => {
    const update = (patch: Partial<ClassFilters>) => {
        if (onFilterChange) onFilterChange({ ...filters, ...patch });
    };

    const handleReset = () => {
        if (onFilterChange) {
            onFilterChange({ search: '', day: 'Todos', level: 'Todos', instructor: 'Todos' });
        }
    };

    return (
        <div className="theme-card-luxury p-4 mb-6 flex flex-wrap items-center gap-4">
            <span className="pointer-events-none absolute top-0 left-0 h-[2px] w-24 bg-gradient-to-r from-[var(--theme-primary)] via-[var(--theme-gold)] to-transparent" aria-hidden="true" />
            <div className="relative flex-grow md:max-w-xs">
                <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                    type="text"
                    value={filters.search}
                    onChange={(e) => update({ search: e.target.value })}
                    placeholder="Buscar clase..."
                    className="w-full pl-9 pr-4 py-2 bg-white border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-[var(--theme-primary)] transition-colors"
                />
            </div>

            <div className="flex-grow flex flex-wrap gap-3">
                <div className="flex flex-col gap-1 min-w-[120px]">
                    <span className="text-[10px] text-gray-500 font-semibold px-1">Día</span>
                    <PremiumSelect
                        value={filters.day}
                        onChange={(e) => update({ day: e.target.value })}
                        className="bg-white border border-gray-200 text-gray-700 text-sm rounded-xl focus:ring-[var(--theme-primary)] focus:border-[var(--theme-primary)] block w-full p-2"
                    >
                        <option value="Todos">Todos</option>
                        <option value="Lunes">Lunes</option>
                        <option value="Martes">Martes</option>
                        <option value="Miércoles">Miércoles</option>
                        <option value="Jueves">Jueves</option>
                        <option value="Viernes">Viernes</option>
                        <option value="Sábado">Sábado</option>
                    </PremiumSelect>
                </div>

                <div className="flex flex-col gap-1 min-w-[120px]">
                    <span className="text-[10px] text-gray-500 font-semibold px-1">Nivel</span>
                    <PremiumSelect
                        value={filters.level}
                        onChange={(e) => update({ level: e.target.value })}
                        className="bg-white border border-gray-200 text-gray-700 text-sm rounded-xl focus:ring-[var(--theme-primary)] focus:border-[var(--theme-primary)] block w-full p-2"
                    >
                        <option value="Todos">Todos</option>
                        <option value="Principiantes">Principiantes</option>
                        <option value="Intermedios">Intermedios</option>
                        <option value="Avanzados">Avanzados</option>
                        <option value="Competición">Competición</option>
                    </PremiumSelect>
                </div>

                <div className="flex flex-col gap-1 min-w-[140px]">
                    <span className="text-[10px] text-gray-500 font-semibold px-1">Instructor</span>
                    <PremiumSelect
                        value={filters.instructor}
                        onChange={(e) => update({ instructor: e.target.value })}
                        className="bg-white border border-gray-200 text-gray-700 text-sm rounded-xl focus:ring-[var(--theme-primary)] focus:border-[var(--theme-primary)] block w-full p-2"
                    >
                        <option value="Todos">Todos</option>
                        {instructors.map((inst) => (
                            <option key={inst} value={inst}>{inst}</option>
                        ))}
                    </PremiumSelect>
                </div>
            </div>

            <div className="flex flex-col justify-end mt-5">
                <button
                    onClick={handleReset}
                    className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-800 font-medium px-2 py-2"
                >
                    <FiRefreshCw />
                    Limpiar filtros
                </button>
            </div>
        </div>
    );
};
