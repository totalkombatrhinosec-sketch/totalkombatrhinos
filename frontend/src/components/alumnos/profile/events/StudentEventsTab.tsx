import React, { useState, useEffect } from 'react';
import { EventsMetricsRow } from './EventsMetricsRow';
import { EventsHistoryTable } from './EventsHistoryTable';
import { UpcomingEventsWidget } from './UpcomingEventsWidget';
import { TrophyCabinetWidget } from './TrophyCabinetWidget';
import { EnrollStudentModal } from './EnrollStudentModal';
import { FiPlus } from 'react-icons/fi';
import { eventsService } from '../../../../services/events.service';
import type { EventParticipation } from '../../../../services/events.service';
import type { Student } from '../../../../types/students.types';

interface StudentEventsTabProps {
    studentId?: string;
    student?: Student | null;
}

export const StudentEventsTab: React.FC<StudentEventsTabProps> = ({ studentId, student }) => {
    const [participations, setParticipations] = useState<EventParticipation[]>([]);
    const [loading, setLoading] = useState(true);
    const [isEnrollModalOpen, setIsEnrollModalOpen] = useState(false);

    const actualStudentId = studentId || student?.id;

    useEffect(() => {
        if (actualStudentId) {
            loadStudentEvents();
        }
    }, [actualStudentId]);

    const loadStudentEvents = async () => {
        if (!actualStudentId) return;
        try {
            setLoading(true);
            const res = await eventsService.getStudentParticipations(actualStudentId);
            setParticipations(res.data || []);
        } catch (error) {
            console.error('Error fetching student participations:', error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex flex-col h-full min-w-0">
            {/* Header & Actions */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-2 gap-4">
                <div>
                    <h2 className="text-2xl font-extrabold text-gray-900 tracking-tight flex items-center gap-2.5">
                        <span className="w-1.5 h-6 rounded-full bg-gradient-to-b from-[var(--theme-primary)] to-[var(--theme-gold)]" />
                        <span>Eventos y Competencias</span>
                    </h2>
                    <p className="text-sm text-gray-500 mt-1">Participación en torneos, seminarios y actividades del club.</p>
                </div>
                
                <div className="flex items-center gap-3">
                    <button 
                        onClick={() => setIsEnrollModalOpen(true)}
                        className="bg-gradient-to-r from-[var(--theme-primary)] to-[var(--theme-primary-dark)] hover:brightness-110 text-white px-4 py-2.5 rounded-xl flex items-center gap-2 shadow-md shadow-red-600/20 transition-all font-semibold text-sm cursor-pointer"
                    >
                        <FiPlus className="text-base" />
                        <span>Inscribir a evento</span>
                    </button>
                </div>
            </div>
            
            <EventsMetricsRow participations={participations} loading={loading} />
            
            <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
                <div className="xl:col-span-2 min-w-0 flex flex-col">
                    <EventsHistoryTable 
                        participations={participations} 
                        loading={loading} 
                        onParticipationChanged={loadStudentEvents}
                    />
                </div>
                <div className="xl:col-span-1 min-w-0 flex flex-col gap-6">
                    <TrophyCabinetWidget participations={participations} loading={loading} />
                    <UpcomingEventsWidget participations={participations} loading={loading} />
                </div>
            </div>

            {/* Modal de Inscripción */}
            {student && (
                <EnrollStudentModal 
                    isOpen={isEnrollModalOpen}
                    onClose={() => setIsEnrollModalOpen(false)}
                    student={student}
                    onEnrolled={loadStudentEvents}
                />
            )}
        </div>
    );
};
