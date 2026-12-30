import React, { useState } from 'react';
import { format } from 'date-fns';
import { TopNavLayout } from '../../../components/layout/TopNavLayout';
import { AttendanceOverviewTab } from './tabs/AttendanceOverviewTab';
import { AttendanceRegisterTab } from './tabs/AttendanceRegisterTab';
import { AttendanceScannerTab } from './tabs/AttendanceScannerTab';
import { AttendanceHistoryTab } from './tabs/AttendanceHistoryTab';
import { AttendanceReportsTab } from './tabs/AttendanceReportsTab';
import { useUrlTab } from '../../../hooks/useUrlTab';

const AttendanceDashboard: React.FC = () => {
    const [activeTab, setActiveTab] = useUrlTab<'general' | 'registro' | 'escaner' | 'historial' | 'reportes'>('general', ['general', 'registro', 'escaner', 'historial', 'reportes']);
    const [selectedDate] = useState(format(new Date(), 'yyyy-MM-dd'));

    const tabs = [
        { id: 'general', label: 'General' },
        { id: 'registro', label: 'Registro' },
        { id: 'escaner', label: 'Escáner QR' },
        { id: 'historial', label: 'Historial' },
        { id: 'reportes', label: 'Reportes' }
    ] as const;

    return (
        <TopNavLayout>
            <div className="flex flex-col min-h-[calc(100vh-120px)] bg-transparent">
                
                {/* Main Header */}
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
                    <div>
                        <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight flex items-center gap-3">
                            <span className="w-1.5 h-7 rounded-full bg-gradient-to-b from-[var(--theme-primary)] to-[var(--theme-gold)]" />
                            <span>Asistencia</span>
                        </h1>
                        <p className="text-sm text-gray-500 mt-1">Control y seguimiento de asistencia de alumnos.</p>
                    </div>
                </div>

                {/* Sub Navigation */}
                <div className="flex items-center gap-1 mb-6 border-b border-gray-200">
                    {tabs.map(tab => (
                        <button 
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id as any)}
                            className={`px-4 py-2 text-sm transition-colors ${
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
                    {activeTab === 'general' && <AttendanceOverviewTab selectedDate={selectedDate} />}
                    {activeTab === 'registro' && <AttendanceRegisterTab selectedDate={selectedDate} />}
                    
                    {activeTab === 'escaner' && <AttendanceScannerTab />}
                    {activeTab === 'historial' && <AttendanceHistoryTab />}
                    {activeTab === 'reportes' && <AttendanceReportsTab />}
                </div>
                
            </div>
        </TopNavLayout>
    );
};

export default AttendanceDashboard;
