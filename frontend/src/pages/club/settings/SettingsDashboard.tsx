import React from 'react';
import { TopNavLayout } from '../../../components/layout/TopNavLayout';
import { ClubProfileTab } from './tabs/ClubProfileTab';
import { StaffRolesTab } from './tabs/StaffRolesTab';
import { SubscriptionTab } from './tabs/SubscriptionTab';
import { useUrlTab } from '../../../hooks/useUrlTab';

const SettingsDashboard: React.FC = () => {
    const [activeTab, setActiveTab] = useUrlTab<'perfil' | 'staff' | 'suscripcion'>('perfil', ['perfil', 'staff', 'suscripcion']);

    const tabs = [
        { id: 'perfil', label: 'Perfil del Club' },
        { id: 'staff', label: 'Staff y Accesos' },
        { id: 'suscripcion', label: 'Suscripción de Cuenta' }
    ] as const;

    return (
        <TopNavLayout>
            <div className="flex flex-col min-h-[calc(100vh-120px)] bg-transparent">
                
                {/* Main Header */}
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
                    <div>
                        <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight flex items-center gap-3">
                            <span className="w-1.5 h-7 rounded-full bg-gradient-to-b from-[var(--theme-primary)] to-[var(--theme-gold)]" />
                            <span>Configuración</span>
                        </h1>
                        <p className="text-sm text-gray-500 mt-1">Administra la identidad de tu club, accesos y facturación.</p>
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
                    {activeTab === 'perfil' && <ClubProfileTab />}
                    {activeTab === 'staff' && <StaffRolesTab />}
                    {activeTab === 'suscripcion' && <SubscriptionTab />}
                </div>
                
            </div>
        </TopNavLayout>
    );
};

export default SettingsDashboard;
