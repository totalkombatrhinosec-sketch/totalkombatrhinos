import React from 'react';
import { TopNavLayout } from '../../../components/layout/TopNavLayout';
import { UpcomingEventsTab } from './tabs/UpcomingEventsTab';
import { RegistrationsTab } from './tabs/RegistrationsTab';
import { PastEventsTab } from './tabs/PastEventsTab';
import { useUrlTab } from '../../../hooks/useUrlTab';

const EventsDashboard: React.FC = () => {
    const [activeTab, setActiveTab] = useUrlTab<'proximos' | 'inscripciones' | 'historial'>('proximos', ['proximos', 'inscripciones', 'historial']);

    const tabs = [
        { id: 'proximos', label: 'Próximos Eventos' },
        { id: 'inscripciones', label: 'Inscripciones' },
        { id: 'historial', label: 'Historial' }
    ] as const;

    return (
        <TopNavLayout>
            <div className="flex flex-col min-h-[calc(100vh-120px)] bg-transparent">
                
                {/* Main Header */}
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
                    <div>
                        <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight flex items-center gap-3">
                            <span className="w-1.5 h-7 rounded-full bg-gradient-to-b from-[var(--theme-primary)] to-[var(--theme-gold)]" />
                            <span>Eventos</span>
                        </h1>
                        <p className="text-sm text-gray-500 mt-1">Torneos, seminarios, topes y actividades extracurriculares.</p>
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
                    {activeTab === 'proximos' && <UpcomingEventsTab />}
                    {activeTab === 'inscripciones' && <RegistrationsTab />}
                    {activeTab === 'historial' && <PastEventsTab />}
                </div>
            </div>
        </TopNavLayout>
    );
};

export default EventsDashboard;
