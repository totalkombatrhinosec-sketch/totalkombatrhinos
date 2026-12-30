import React from 'react';
import { TopNavLayout } from '../../../components/layout/TopNavLayout';
import { InventoryTab } from './tabs/InventoryTab';
import { OrdersTab } from './tabs/OrdersTab';
import { StoreSettingsTab } from './tabs/StoreSettingsTab';
import { useUrlTab } from '../../../hooks/useUrlTab';

const EcommerceDashboard: React.FC = () => {
    const [activeTab, setActiveTab] = useUrlTab<'inventario' | 'pedidos' | 'configuracion'>('inventario', ['inventario', 'pedidos', 'configuracion']);

    const tabs = [
        { id: 'inventario', label: 'Inventario de Productos' },
        { id: 'pedidos', label: 'Gestión de Pedidos' },
        { id: 'configuracion', label: 'Ajustes de Tienda' }
    ] as const;

    return (
        <TopNavLayout>
            <div className="flex flex-col min-h-[calc(100vh-120px)] bg-transparent">
                
                {/* Main Header */}
                <div className="mb-6">
                    <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight flex items-center gap-3">
                        <span className="w-1.5 h-7 rounded-full bg-gradient-to-b from-[var(--theme-primary)] to-[var(--theme-gold)]" />
                        <span>Tienda del Club</span>
                    </h1>
                    <p className="text-sm text-gray-500 mt-1">Gestiona uniformes, protecciones y merchandising oficial.</p>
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
                    {activeTab === 'inventario' && <InventoryTab />}
                    {activeTab === 'pedidos' && <OrdersTab />}
                    {activeTab === 'configuracion' && <StoreSettingsTab />}
                </div>
                
            </div>
        </TopNavLayout>
    );
};

export default EcommerceDashboard;
