import React, { useState } from 'react';
import { TopNavLayout } from '../../../components/layout/TopNavLayout';
import { UpcomingEventsTab } from './tabs/UpcomingEventsTab';
import { RegistrationsTab } from './tabs/RegistrationsTab';
import { PastEventsTab } from './tabs/PastEventsTab';
import { FiPlus, FiCalendar } from 'react-icons/fi';
import Swal from 'sweetalert2';
import { eventsService } from '../../../services/events.service';
import type { Event } from '../../../services/events.service';
import { CreateEventModal } from './modals/CreateEventModal';
import { useAuthStore } from '../../../store/auth.store';
import { useUrlTab } from '../../../hooks/useUrlTab';

const EventsDashboard: React.FC = () => {
    const { user } = useAuthStore();
    const [activeTab, setActiveTab] = useUrlTab<'proximos' | 'inscripciones' | 'historial'>('proximos', ['proximos', 'inscripciones', 'historial']);
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

    const tabs = [
        { id: 'proximos', label: 'Próximos Eventos' },
        { id: 'inscripciones', label: 'Inscripciones' },
        { id: 'historial', label: 'Historial' }
    ] as const;

    const handleCreateEventClick = () => {
        setIsCreateModalOpen(true);
    };

    const handleCreateEventSubmit = async (data: Partial<Event>, file?: File) => {
        try {
            const res = await eventsService.create({ ...data, clubId: user?.clubId || undefined });
            
            if (file && res.data?.id) {
                await eventsService.uploadImage(res.data.id, file);
            }

            Swal.fire({
                title: '¡Éxito!',
                text: 'Evento creado correctamente',
                icon: 'success',
                timer: 1500,
                showConfirmButton: false
            });
            setIsCreateModalOpen(false);
            window.dispatchEvent(new Event('events_updated'));
        } catch (error) {
            Swal.fire('Error', 'No se pudo crear el evento', 'error');
        }
    };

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
                    
                    <div className="flex flex-wrap items-center gap-3">
                        <button
                            onClick={() => setActiveTab('proximos')}
                            className="bg-white border border-gray-200 hover:border-[var(--theme-gold)]/70 hover:bg-amber-50/30 text-gray-700 px-4 py-2.5 rounded-xl flex items-center gap-2 text-sm font-bold transition-all shadow-sm"
                        >
                            <FiCalendar className="text-lg text-[var(--theme-primary)]" />
                            <span>Calendario</span>
                        </button>
                        
                        <button 
                            onClick={handleCreateEventClick}
                            className="bg-gradient-to-r from-[var(--theme-primary)] to-[var(--theme-primary-dark)] hover:brightness-110 text-white px-5 py-2.5 rounded-xl flex items-center gap-2 shadow-md shadow-red-600/20 transition-all font-bold text-sm"
                        >
                            <FiPlus className="text-lg" />
                            <span>Crear Evento</span>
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
                    {activeTab === 'proximos' && <UpcomingEventsTab />}
                    {activeTab === 'inscripciones' && <RegistrationsTab />}
                    {activeTab === 'historial' && <PastEventsTab />}
                </div>
                
                <CreateEventModal 
                    isOpen={isCreateModalOpen}
                    onClose={() => setIsCreateModalOpen(false)}
                    onSubmit={handleCreateEventSubmit}
                />
            </div>
        </TopNavLayout>
    );
};

export default EventsDashboard;
