import React, { useState } from 'react';
import { TopNavLayout } from '../../../components/layout/TopNavLayout';
import { CoursesTab } from './tabs/CoursesTab';
import { CourseBuilderTab } from './tabs/CourseBuilderTab';
import { EnrolledStudentsTab } from './tabs/EnrolledStudentsTab';
import { FiPlus } from 'react-icons/fi';
import { useUrlTab } from '../../../hooks/useUrlTab';
import type { Course } from '../../../types/courses.types';

const AcademyDashboard: React.FC = () => {
    const [activeTab, setActiveTab] = useUrlTab<'catalogo' | 'constructor' | 'alumnos'>('catalogo', ['catalogo', 'constructor', 'alumnos']);
    const [editingCourse, setEditingCourse] = useState<Course | null>(null);
    const [refreshKey, setRefreshKey] = useState(0);

    const tabs = [
        { id: 'catalogo', label: 'Mis Cursos' },
        { id: 'constructor', label: 'Constructor de Cursos' },
        { id: 'alumnos', label: 'Alumnos Inscritos' }
    ] as const;

    const handleCreateNew = () => {
        setEditingCourse(null);
        setActiveTab('constructor');
    };

    const handleEditCourse = (course: Course) => {
        setEditingCourse(course);
        setActiveTab('constructor');
    };

    const handleSaved = () => {
        setEditingCourse(null);
        setRefreshKey(k => k + 1);
        setActiveTab('catalogo');
    };

    return (
        <TopNavLayout>
            <div className="flex flex-col min-h-[calc(100vh-120px)] bg-transparent">
                {/* Main Header */}
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
                    <div>
                        <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight flex items-center gap-3">
                            <span className="w-1.5 h-7 rounded-full bg-gradient-to-b from-[var(--theme-primary)] to-[var(--theme-gold)]" />
                            <span>Academia Online</span>
                        </h1>
                        <p className="text-sm text-gray-500 mt-1">Tu plataforma de E-Learning. Vende cursos y genera ingresos pasivos.</p>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                        <button
                            onClick={handleCreateNew}
                            className="bg-gradient-to-r from-[var(--theme-primary)] to-[var(--theme-primary-dark)] hover:brightness-110 text-white px-5 py-2.5 rounded-xl flex items-center gap-2 shadow-md shadow-red-600/20 transition-all font-bold text-sm"
                        >
                            <FiPlus className="text-lg" />
                            <span>Crear Nuevo Curso</span>
                        </button>
                    </div>
                </div>

                {/* Sub Navigation */}
                <div className="flex items-center gap-1 mb-6 border-b border-gray-200 overflow-x-auto hide-scrollbar">
                    {tabs.map(tab => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id as any)}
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
                    {activeTab === 'catalogo' && <CoursesTab key={refreshKey} onEdit={handleEditCourse} />}
                    {activeTab === 'constructor' && <CourseBuilderTab courseToEdit={editingCourse} onSaved={handleSaved} />}
                    {activeTab === 'alumnos' && <EnrolledStudentsTab />}
                </div>
            </div>
        </TopNavLayout>
    );
};

export default AcademyDashboard;
