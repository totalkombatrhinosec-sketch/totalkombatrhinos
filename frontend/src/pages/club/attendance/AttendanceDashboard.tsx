import React, { useState } from 'react';
import { format } from 'date-fns';
import { TopNavLayout } from '../../../components/layout/TopNavLayout';
import { AttendanceOverviewTab } from './tabs/AttendanceOverviewTab';
import { AttendanceRegisterTab } from './tabs/AttendanceRegisterTab';
import { AttendanceScannerTab } from './tabs/AttendanceScannerTab';
import { AttendanceHistoryTab } from './tabs/AttendanceHistoryTab';
import { AttendanceReportsTab } from './tabs/AttendanceReportsTab';
import { FiCalendar, FiDownload, FiCheckSquare, FiMaximize } from 'react-icons/fi';
import { attendanceService } from '../../../services/attendance.service';
import { useUrlTab } from '../../../hooks/useUrlTab';
import Swal from 'sweetalert2';

const AttendanceDashboard: React.FC = () => {
    const [activeTab, setActiveTab] = useUrlTab<'general' | 'registro' | 'escaner' | 'historial' | 'reportes'>('general', ['general', 'registro', 'escaner', 'historial', 'reportes']);
    const [selectedDate, setSelectedDate] = useState(format(new Date(), 'yyyy-MM-dd'));

    const tabs = [
        { id: 'general', label: 'General' },
        { id: 'registro', label: 'Registro' },
        { id: 'escaner', label: 'Escáner QR' },
        { id: 'historial', label: 'Historial' },
        { id: 'reportes', label: 'Reportes' }
    ] as const;

    const handleExport = async () => {
        try {
            const res = await attendanceService.getClubAttendance({ date: selectedDate, page: 1, limit: 200 });
            const rows = res.data || [];
            if (rows.length === 0) {
                Swal.fire('Sin registros', 'No hay asistencias para exportar en la fecha seleccionada.', 'info');
                return;
            }
            const csvHeader = 'Fecha,Alumno,Estado,Puntos\n';
            const csvBody = rows
                .map((r: any) => {
                    const name = r.student?.user ? `${r.student.user.firstName} ${r.student.user.lastName}` : 'Alumno';
                    return `${String(r.date).split('T')[0]},"${name}",${r.status},${r.pointsEarned ?? 0}`;
                })
                .join('\n');
            const blob = new Blob([csvHeader + csvBody], { type: 'text/csv;charset=utf-8;' });
            const url = URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `asistencia_${selectedDate}.csv`);
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            URL.revokeObjectURL(url);
        } catch {
            Swal.fire('Error', 'No se pudo exportar la asistencia', 'error');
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
                            <span>Asistencia</span>
                        </h1>
                        <p className="text-sm text-gray-500 mt-1">Control y seguimiento de asistencia de alumnos.</p>
                    </div>
                    
                    <div className="flex flex-wrap items-center gap-3">
                        {/* Date Selector */}
                        <div className="bg-white border border-gray-200 text-gray-700 px-4 py-2 rounded-xl flex items-center gap-2 text-sm font-medium shadow-sm">
                            <FiCalendar className="text-[var(--theme-primary)]" />
                            <input
                                type="date"
                                value={selectedDate}
                                onChange={(e) => setSelectedDate(e.target.value)}
                                className="bg-transparent text-sm font-medium text-gray-700 outline-none cursor-pointer"
                            />
                        </div>
                        
                        <button
                            onClick={handleExport}
                            className="bg-white border border-gray-200 hover:border-[var(--theme-gold)]/70 hover:bg-amber-50/30 text-gray-700 px-4 py-2.5 rounded-xl flex items-center gap-2 text-sm font-semibold transition-all shadow-sm"
                        >
                            <FiDownload className="text-[var(--theme-primary)]" />
                            <span>Exportar</span>
                        </button>
                        
                        <button 
                            onClick={() => setActiveTab('registro')}
                            className="bg-gradient-to-r from-[var(--theme-primary)] to-[var(--theme-primary-dark)] hover:brightness-110 text-white px-5 py-2.5 rounded-xl flex items-center gap-2 shadow-md shadow-red-600/20 transition-all font-bold text-sm"
                        >
                            <FiCheckSquare className="text-lg" />
                            <span>Registrar asistencia</span>
                        </button>

                        <button 
                            onClick={() => setActiveTab('escaner')}
                            className="bg-white border border-[var(--theme-gold)]/70 hover:bg-amber-50/50 text-gray-900 px-5 py-2.5 rounded-xl flex items-center gap-2 shadow-sm transition-all font-bold text-sm"
                        >
                            <FiMaximize className="text-lg text-[var(--theme-gold-dark)]" />
                            <span>Escanear QR</span>
                        </button>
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
