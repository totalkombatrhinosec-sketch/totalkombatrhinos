import React, { useState } from 'react';
import { FiRotateCcw, FiChevronDown } from 'react-icons/fi';
import { PremiumSelect } from '../../../ui/PremiumSelect';

interface AttendanceFiltersProps {
    onFilterChange: (filters: { startDate?: string; endDate?: string; status?: string }) => void;
}

export const AttendanceFilters: React.FC<AttendanceFiltersProps> = ({ onFilterChange }) => {
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');
    const [status, setStatus] = useState('');

    const handleApply = (overrideStatus?: string) => {
        const nextStatus = overrideStatus !== undefined ? overrideStatus : status;
        onFilterChange({
            startDate: startDate || undefined,
            endDate: endDate || undefined,
            status: nextStatus || undefined,
        });
    };

    const handleClear = () => {
        setStartDate('');
        setEndDate('');
        setStatus('');
        onFilterChange({});
    };

    return (
        <div className="theme-card-luxury p-4 mb-5">
            <span
                className="pointer-events-none absolute top-0 left-0 h-[2.5px] w-24 bg-gradient-to-r from-[var(--theme-primary)] via-[var(--theme-gold)] to-transparent"
                aria-hidden="true"
            />
            <div className="flex flex-col xl:flex-row xl:items-end justify-between gap-3">
                <div className="flex flex-wrap items-end gap-3 flex-1 min-w-0">
                    <div className="flex flex-col">
                        <label className="text-[10px] text-gray-400 font-bold mb-1 uppercase tracking-wider ml-1">Rango de fechas</label>
                        <div className="flex flex-wrap items-center gap-2">
                            <input
                                type="date"
                                value={startDate}
                                onChange={(e) => setStartDate(e.target.value)}
                                className="px-3 py-2 rounded-xl border border-gray-200 bg-gray-50/60 focus:bg-white text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-[var(--theme-primary)]/20 focus:border-[var(--theme-primary)] transition-colors"
                            />
                            <span className="text-gray-400 text-xs font-bold">—</span>
                            <input
                                type="date"
                                value={endDate}
                                onChange={(e) => setEndDate(e.target.value)}
                                className="px-3 py-2 rounded-xl border border-gray-200 bg-gray-50/60 focus:bg-white text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-[var(--theme-primary)]/20 focus:border-[var(--theme-primary)] transition-colors"
                            />
                            <button
                                type="button"
                                onClick={() => handleApply()}
                                className="theme-btn-primary hover:brightness-110 text-white px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all"
                            >
                                Filtrar
                            </button>
                        </div>
                    </div>

                    <div className="flex flex-col min-w-[165px]">
                        <label className="text-[10px] text-gray-400 font-bold mb-1 uppercase tracking-wider ml-1">Estado</label>
                        <div className="relative">
                            <PremiumSelect
                                value={status}
                                onChange={(e) => {
                                    const val = e.target.value;
                                    setStatus(val);
                                    handleApply(val);
                                }}
                                className="appearance-none w-full bg-gray-50/70 hover:bg-white border border-gray-200 rounded-xl pl-3.5 pr-8 py-2 text-xs sm:text-sm font-medium text-gray-700 focus:outline-none focus:ring-2 focus:ring-[var(--theme-primary)]/20 focus:border-[var(--theme-primary)] transition-colors cursor-pointer"
                            >
                                <option value="">Todos</option>
                                <option value="PRESENT">Presente</option>
                                <option value="ABSENT">Ausente</option>
                                <option value="LATE">Tardanza</option>
                                <option value="EXCUSED">Justificado</option>
                            </PremiumSelect>
                            <FiChevronDown className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 text-sm" />
                        </div>
                    </div>
                </div>

                <button
                    type="button"
                    onClick={handleClear}
                    className="inline-flex items-center justify-center gap-1.5 text-xs font-bold text-[var(--theme-primary)] border border-red-200/80 bg-red-50/60 hover:bg-red-50 px-3.5 py-2 rounded-xl transition-colors whitespace-nowrap"
                >
                    <FiRotateCcw className="text-xs" />
                    <span>Limpiar filtros</span>
                </button>
            </div>
        </div>
    );
};
