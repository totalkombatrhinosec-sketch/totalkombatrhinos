import React, { useState } from 'react';
import { TopNavLayout } from '../../../components/layout/TopNavLayout';
import { CoursesTab } from './tabs/CoursesTab';
import { CourseBuilderTab } from './tabs/CourseBuilderTab';
import { EnrolledStudentsTab } from './tabs/EnrolledStudentsTab';
import { useUrlTab } from '../../../hooks/useUrlTab';
import type { Course } from '../../../types/courses.types';

const AcademyDashboard: React.FC = () => {
    const [activeTab, setActiveTab] = useUrlTab<'catalogo' | 'alumnos'>('catalogo', ['catalogo', 'alumnos']);
    const [editingCourse, setEditingCourse] = useState<Course | null>(null);
    const [isDrawerOpen, setIsDrawerOpen] = useState(false);
    const [refreshKey, setRefreshKey] = useState(0);

    const tabs = [
        { id: 'catalogo', label: 'Mis Cursos' },
        { id: 'alumnos', label: 'Alumnos Inscritos' }
    ] as const;

    const handleCreateNew = () => {
        setEditingCourse(null);
        setIsDrawerOpen(true);
    };

    const handleEditCourse = (course: Course) => {
        setEditingCourse(course);
        setIsDrawerOpen(true);
    };

    const handleCloseDrawer = () => {
        setIsDrawerOpen(false);
        setEditingCourse(null);
    };

    const handleSaved = () => {
        setIsDrawerOpen(false);
        setEditingCourse(null);
        setRefreshKey(k => k + 1);
        setActiveTab('catalogo');
    };

    return (
        <TopNavLayout>
            <div className="flex flex-col min-h-[calc(100vh-120px)] bg-transparent">
                {/* Main Header */}
                <div className="mb-6">
                    <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight flex items-center gap-3">
                        <span className="w-1.5 h-7 rounded-full bg-gradient-to-b from-[var(--theme-primary)] to-[var(--theme-gold)]" />
                        <span>Academia Online</span>
                    </h1>
                    <p className="text-sm text-gray-500 mt-1">Tu plataforma de E-Learning. Vende cursos y genera ingresos pasivos.</p>
                </div>

                {/* Sub Navigation */}
                <div className="flex items-center gap-1 mb-6 border-b border-gray-200 overflow-x-auto hide-scrollbar">
                    {tabs.map(tab => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={`px-4 py-2 text-sm transition-colors whitespace-nowrap ${
                                activeTab === tab.id
                                    ? 'font-bold text-[var(--theme-primary)] border-b-2 border-[var(--theme-primary)]'
                                    : 'font-medium text-gray-500 hover:text-gray-800'
                            }`}
                        >
                            {tab.label}
                        </button>
                    ))}
                </div>

                {/* Content Area */}
                <div className="flex-1 pb-10">
                    {activeTab === 'catalogo' && (
                        <CoursesTab key={refreshKey} onEdit={handleEditCourse} onCreateNew={handleCreateNew} />
                    )}
                    {activeTab === 'alumnos' && <EnrolledStudentsTab />}
                </div>
            </div>

            {/* Slide-Over Course Builder Drawer */}
            {isDrawerOpen && (
                <div className="fixed inset-0 z-50 flex justify-end">
                    <div
                        className="fixed inset-0 bg-gray-900/40 backdrop-blur-sm transition-opacity"
                        onClick={handleCloseDrawer}
                        aria-hidden="true"
                    />
                    <aside className="relative z-10 w-full max-w-[500px] h-full bg-white shadow-2xl overflow-hidden flex flex-col">
                        <CourseBuilderTab
                            courseToEdit={editingCourse}
                            onSaved={handleSaved}
                            onClose={handleCloseDrawer}
                        />
                    </aside>
                </div>
            )}
        </TopNavLayout>
    );
};

export default AcademyDashboard;
