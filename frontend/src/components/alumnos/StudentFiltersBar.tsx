import React, { useEffect, useState } from 'react';
import { FiSearch, FiChevronDown, FiRotateCcw } from 'react-icons/fi';
import { useDebounce } from '../../hooks/useDebounce';
import type { StudentFilters } from '../../types/students.types';
import { PremiumSelect } from '../ui/PremiumSelect';

interface StudentFiltersBarProps {
    filters: StudentFilters;
    onFilterChange: (filters: Partial<StudentFilters>) => void;
    inline?: boolean;
}

export const StudentFiltersBar: React.FC<StudentFiltersBarProps> = ({ filters, onFilterChange, inline = false }) => {
    const [searchInput, setSearchInput] = useState(filters.search || '');
    const debouncedSearch = useDebounce(searchInput, 300);

    useEffect(() => {
        setSearchInput(filters.search || '');
    }, [filters.search]);

    useEffect(() => {
        const normalized = debouncedSearch.trim() || undefined;
        const current = (filters.search || '').trim() || undefined;
        if (normalized !== current) {
            onFilterChange({ search: normalized });
        }
    }, [debouncedSearch]);

    const content = (
        <div className="flex flex-col lg:flex-row lg:items-center justify-end gap-2.5">
            {/* Search Input */}
            <div className="relative flex-1 min-w-[200px]">
                <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--theme-primary)] text-sm" />
                <input
                    type="text"
                    placeholder="Buscar por nombre, email o teléfono..."
                    className="w-full pl-9 pr-3 py-2 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[var(--theme-primary)]/20 focus:border-[var(--theme-primary)] text-sm bg-gray-50/60 focus:bg-white transition-colors"
                    value={searchInput}
                    onChange={(e) => setSearchInput(e.target.value)}
                />
            </div>

            {/* Selects & Clear */}
            <div className="flex flex-wrap items-center gap-2 shrink-0">
                <div className="relative min-w-[155px]">
                    <PremiumSelect
                        aria-label="Filtrar por estado"
                        className="appearance-none w-full bg-gray-50/70 hover:bg-white border border-gray-200 rounded-xl pl-3 pr-8 py-2 text-sm font-medium text-gray-700 focus:outline-none focus:ring-2 focus:ring-[var(--theme-primary)]/20 focus:border-[var(--theme-primary)] transition-colors cursor-pointer"
                        value={filters.status || ''}
                        onChange={(e) => onFilterChange({ status: e.target.value as any || undefined })}
                    >
                        <option value="">Todos los estados</option>
                        <option value="ACTIVE">Activo</option>
                        <option value="INACTIVE">Inactivo</option>
                        <option value="SUSPENDED">Suspendido</option>
                    </PremiumSelect>
                    <FiChevronDown className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 text-sm" />
                </div>

                <div className="relative min-w-[165px]">
                    <PremiumSelect
                        aria-label="Filtrar por cinturón"
                        className="appearance-none w-full bg-gray-50/70 hover:bg-white border border-gray-200 rounded-xl pl-3 pr-8 py-2 text-sm font-medium text-gray-700 focus:outline-none focus:ring-2 focus:ring-[var(--theme-primary)]/20 focus:border-[var(--theme-primary)] transition-colors cursor-pointer"
                        value={filters.beltLevel || ''}
                        onChange={(e) => onFilterChange({ beltLevel: e.target.value || undefined })}
                    >
                        <option value="">Todos los cinturones</option>
                        <option value="blanco">Blanco</option>
                        <option value="amarillo">Amarillo</option>
                        <option value="naranja">Naranja</option>
                        <option value="verde">Verde</option>
                        <option value="azul">Azul</option>
                        <option value="rojo">Rojo</option>
                        <option value="negro">Negro</option>
                    </PremiumSelect>
                    <FiChevronDown className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 text-sm" />
                </div>

                <button
                    type="button"
                    onClick={() => onFilterChange({ search: undefined, status: undefined, beltLevel: undefined })}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-red-200/80 bg-red-50/60 hover:bg-red-50 text-xs font-bold text-[var(--theme-primary)] transition-colors whitespace-nowrap"
                >
                    <FiRotateCcw className="text-xs" />
                    <span>Limpiar</span>
                </button>
            </div>
        </div>
    );

    if (inline) return content;

    return (
        <div className="theme-card-luxury p-3.5 sm:p-4 mb-5">
            <span
                className="pointer-events-none absolute top-0 left-0 h-[2.5px] w-24 bg-gradient-to-r from-[var(--theme-primary)] via-[var(--theme-gold)] to-transparent"
                aria-hidden="true"
            />
            {content}
        </div>
    );
};
