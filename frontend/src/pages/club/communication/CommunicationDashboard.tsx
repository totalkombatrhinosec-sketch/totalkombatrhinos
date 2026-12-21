import React from 'react';
import { TopNavLayout } from '../../../components/layout/TopNavLayout';
import { NewCampaignTab } from './tabs/NewCampaignTab';
import { TemplatesTab } from './tabs/TemplatesTab';
import { HistoryTab } from './tabs/HistoryTab';
import { FiSettings } from 'react-icons/fi';
import { useUrlTab } from '../../../hooks/useUrlTab';
import Swal from 'sweetalert2';

const CommunicationDashboard: React.FC = () => {
    const [activeTab, setActiveTab] = useUrlTab<'campaña' | 'plantillas' | 'historial'>('campaña', ['campaña', 'plantillas', 'historial']);

    const tabs = [
        { id: 'campaña', label: 'Nueva Campaña' },
        { id: 'plantillas', label: 'Plantillas de Mensajes' },
        { id: 'historial', label: 'Historial de Envíos' }
    ] as const;

    const handleSmtpSettings = () => {
        Swal.fire({
            title: 'Configuración de Envíos',
            html: 'Las notificaciones en la app se entregan en tiempo real y los mensajes de WhatsApp usan enlaces directos.<br/><br/>Para correos SMTP externos, configura las variables en el servidor.',
            icon: 'info',
            confirmButtonColor: '#e11d2a',
        });
    };

    return (
        <TopNavLayout>
            <div className="flex flex-col min-h-[calc(100vh-120px)] bg-transparent">
                
                {/* Main Header */}
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
                    <div>
                        <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight flex items-center gap-3">
                            <span className="w-1.5 h-7 rounded-full bg-gradient-to-b from-[var(--theme-primary)] to-[var(--theme-gold)]" />
                            <span>Comunicación</span>
                        </h1>
                        <p className="text-sm text-gray-500 mt-1">Centro de mensajes, emails y alertas push para tu academia.</p>
                    </div>
                    
                    <div className="flex flex-wrap items-center gap-3">
                        <button
                            onClick={handleSmtpSettings}
                            className="bg-white border border-gray-200 hover:border-[var(--theme-gold)]/70 hover:bg-amber-50/30 text-gray-700 px-4 py-2.5 rounded-xl flex items-center gap-2 text-sm font-bold transition-all shadow-sm"
                        >
                            <FiSettings className="text-lg text-[var(--theme-primary)]" />
                            <span>Ajustes SMTP</span>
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
                    {activeTab === 'campaña' && <NewCampaignTab />}
                    {activeTab === 'plantillas' && <TemplatesTab />}
                    {activeTab === 'historial' && <HistoryTab />}
                </div>
                
            </div>
        </TopNavLayout>
    );
};

export default CommunicationDashboard;
