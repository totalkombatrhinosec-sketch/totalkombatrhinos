import React, { useEffect, useState, useCallback } from 'react';
import { TopNavLayout } from '../../components/layout/TopNavLayout';
import { StudentFiltersBar } from '../../components/alumnos/StudentFiltersBar';
import { StudentTable } from '../../components/alumnos/StudentTable';
import { StudentSummaryWidget } from '../../components/alumnos/StudentSummaryWidget';
import { StudentFormModal } from '../../components/alumnos/StudentFormModal';
import { BeltDistributionChart } from '../../components/dashboard/BeltDistributionChart';
import { studentsService } from '../../services/students.service';
import type { Student, StudentFilters } from '../../types/students.types';
import { Skeleton } from '../../components/ui';
import { FiPlus } from 'react-icons/fi';

const ClubStudents: React.FC = () => {
    const [students, setStudents] = useState<Student[]>([]);
    const [pagination, setPagination] = useState({ total: 0, page: 1, limit: 6, totalPages: 1 });
    const [isLoading, setIsLoading] = useState(true);
    const [filters, setFilters] = useState<StudentFilters>({ page: 1, limit: 6 });
    const [isModalOpen, setIsModalOpen] = useState(false);

    const fetchStudents = useCallback(async () => {
        setIsLoading(true);
        try {
            const response = await studentsService.getAll(filters);
            setStudents(response.data);
            if (response.pagination) {
                setPagination(response.pagination);
            }
        } catch (error) {
            console.error('Error fetching students:', error);
        } finally {
            setIsLoading(false);
        }
    }, [filters]);

    useEffect(() => {
        fetchStudents();
    }, [fetchStudents]);

    const handleFilterChange = (newFilters: Partial<StudentFilters>) => {
        setFilters(prev => ({ ...prev, ...newFilters, page: 1 }));
    };

    const handlePageChange = (page: number) => {
        setFilters(prev => ({ ...prev, page }));
    };

    return (
        <TopNavLayout>
            {/* Single-Row Header + Filters + Action */}
            <div className="theme-card-luxury p-4 sm:p-5 mb-5">
                <span
                    className="pointer-events-none absolute top-0 left-0 h-[2.5px] w-28 bg-gradient-to-r from-[var(--theme-primary)] via-[var(--theme-gold)] to-transparent"
                    aria-hidden="true"
                />
                <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
                    <div className="shrink-0">
                        <h1 className="text-2xl font-extrabold text-gray-900 tracking-tight leading-tight flex items-center gap-2.5">
                            <span className="w-1 h-6 rounded-full bg-[var(--theme-primary)]" />
                            <span>Alumnos</span>
                        </h1>
                        <div className="text-xs text-gray-500 mt-1 pl-3.5">
                            {isLoading ? <Skeleton className="h-3.5 w-32" /> : `${pagination.total} registrados en el club`}
                        </div>
                    </div>

                    <div className="flex-1 min-w-0">
                        <StudentFiltersBar onFilterChange={handleFilterChange} filters={filters} inline />
                    </div>

                    <button
                        onClick={() => setIsModalOpen(true)}
                        className="theme-btn-primary hover:brightness-110 text-white px-4 py-2.5 rounded-xl flex items-center justify-center space-x-2 transition-all font-bold text-sm shrink-0"
                    >
                        <FiPlus />
                        <span>Nuevo alumno</span>
                    </button>
                </div>
            </div>

            {/* Main Layout Grid */}
            <div className="grid grid-cols-1 xl:grid-cols-4 gap-5 lg:gap-6 items-start">
                {/* Left Column (Table) */}
                <div className="xl:col-span-3">
                    <StudentTable
                        students={students}
                        isLoading={isLoading}
                        pagination={pagination}
                        onPageChange={handlePageChange}
                        onRefresh={fetchStudents}
                    />
                </div>

                {/* Right Column (Widgets) */}
                <div className="flex flex-col gap-5 lg:gap-6">
                    <StudentSummaryWidget total={pagination.total} />
                    <BeltDistributionChart />
                </div>
            </div>

            <StudentFormModal 
                isOpen={isModalOpen} 
                onClose={() => setIsModalOpen(false)} 
                onSuccess={fetchStudents} 
            />
        </TopNavLayout>
    );
};

export default ClubStudents;
