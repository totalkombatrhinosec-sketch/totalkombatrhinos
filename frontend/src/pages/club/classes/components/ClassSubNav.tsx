import React from 'react';

interface ClassSubNavProps {
    activeTab: 'todas' | 'calendario' | 'horarios' | 'grupos';
    setActiveTab: (tab: 'todas' | 'calendario' | 'horarios' | 'grupos') => void;
}

export const ClassSubNav: React.FC<ClassSubNavProps> = ({ activeTab, setActiveTab }) => {
    const tabs = [
        { id: 'todas', label: 'Todas' },
        { id: 'calendario', label: 'Calendario' },
        { id: 'horarios', label: 'Horarios' },
        { id: 'grupos', label: 'Grupos' }
    ] as const;

    return (
        <div className="flex items-center gap-1 mb-6 border-b border-gray-200">
            {tabs.map(tab => (
                <button 
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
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
    );
};
