import React, { useState, useEffect } from 'react';
import { TopNavLayout } from '../../components/layout/TopNavLayout';
import { ProfileSidebar } from '../../components/alumnos/profile/ProfileSidebar';
import { StudentHeaderInfo } from '../../components/alumnos/profile/StudentHeaderInfo';
import { ProfileMetricsGrid } from '../../components/alumnos/profile/ProfileMetricsGrid';
import { BeltProgressStepper } from '../../components/alumnos/profile/BeltProgressStepper';
import { QuickInfoSidebar } from '../../components/alumnos/profile/QuickInfoSidebar';
import { AttendanceChart } from '../../components/alumnos/profile/AttendanceChart';
import { InstructorNoteCard } from '../../components/alumnos/profile/InstructorNoteCard';
import { StudentAttendanceTab } from '../../components/alumnos/profile/attendance/StudentAttendanceTab';
import { StudentBeltsTab } from '../../components/alumnos/profile/belts/StudentBeltsTab';
import { StudentExamsTab } from '../../components/alumnos/profile/exams/StudentExamsTab';
import { StudentPaymentsTab } from '../../components/alumnos/profile/payments/StudentPaymentsTab';
import { StudentMembershipTab } from '../../components/alumnos/profile/membership/StudentMembershipTab';
import { StudentClassesTab } from '../../components/alumnos/profile/classes/StudentClassesTab';
import { StudentEventsTab } from '../../components/alumnos/profile/events/StudentEventsTab';
import { StudentDocumentsTab } from '../../components/alumnos/profile/documents/StudentDocumentsTab';
import { StudentNotesTab } from '../../components/alumnos/profile/notes/StudentNotesTab';
import { NextClassesList } from '../../components/dashboard/NextClassesList';
import { RecentActivityBar } from '../../components/dashboard/RecentActivityBar';
import { Skeleton } from '../../components/ui';
import { StudentFormModal } from '../../components/alumnos/StudentFormModal';
import { DeleteStudentModal } from '../../components/alumnos/DeleteStudentModal';
import { StudentQRCodeModal } from '../../components/alumnos/StudentQRCodeModal';
import { StudentCredentialsModal } from '../../components/alumnos/profile/StudentCredentialsModal';
import { FiArrowLeft, FiEdit2, FiChevronDown, FiLoader, FiTrash2, FiMaximize, FiKey, FiUserX, FiUserCheck } from 'react-icons/fi';
import { Link, useParams, useNavigate } from 'react-router-dom';
import Swal from 'sweetalert2';
import { studentsService } from '../../services/students.service';
import { attendanceService } from '../../services/attendance.service';
import { useUrlTab } from '../../hooks/useUrlTab';
import { useAuthStore } from '../../store/auth.store';
import { StudentStatus, type Student } from '../../types/students.types';

const StudentProfile: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const { user } = useAuthStore();
    const canManageStatusOrDelete = user?.role === 'CLUB_OWNER' || user?.role === 'CLUB_ADMIN';
    const [student, setStudent] = useState<Student | null>(null);
    const [studentClasses, setStudentClasses] = useState<any[]>([]);
    const [studentAttendances, setStudentAttendances] = useState<any[]>([]);
    const [studentActivities, setStudentActivities] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [activeTab, setActiveTab] = useUrlTab<string>('resumen', [
        'resumen',
        'asistencia',
        'cinturones',
        'examenes',
        'pagos',
        'membresia',
        'clases',
        'eventos',
        'documentos',
        'notas',
    ]);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [isActionsDropdownOpen, setIsActionsDropdownOpen] = useState(false);
    const [isQrModalOpen, setIsQrModalOpen] = useState(false);
    const [isCredentialsModalOpen, setIsCredentialsModalOpen] = useState(false);

    const fetchStudent = async () => {
        if (!id) return;
        setIsLoading(true);
        try {
            const [data, classesRes, attRes] = await Promise.all([
                studentsService.getById(id),
                studentsService.getClasses(id).catch(() => []),
                attendanceService.getByStudent(id, { page: 1, limit: 100 }).catch(() => ({ data: [] })),
            ]);
            setStudent(data);

            const mappedClasses = (classesRes || []).map((sc: any) => ({
                id: sc.classGroup?.id || sc.classGroupId,
                name: sc.classGroup?.name || 'Clase',
                belt: sc.classGroup?.level || 'Todos los niveles',
                beltColor: sc.classGroup?.beltColor || 'bg-purple-500',
                instructor: sc.classGroup?.instructorName || 'Instructor',
                location: sc.classGroup?.location || 'Dojo Central',
                timeStart: sc.classGroup?.scheduleTemplate?.startTime || '17:00',
                timeEnd: sc.classGroup?.scheduleTemplate?.endTime || '18:00',
            }));
            setStudentClasses(mappedClasses);

            const attList = attRes.data || [];
            setStudentAttendances(attList);

            const mappedAtt = attList.slice(0, 5).map((a: any) => ({
                id: a.id,
                type: 'attendance' as const,
                title: a.status === 'PRESENT' ? 'Asistencia registrada' : 'Ausencia registrada',
                desc: `+${a.pointsEarned ?? 0} pts`,
                timestamp: a.createdAt || a.date,
            }));
            setStudentActivities(mappedAtt);
        } catch (error) {
            console.error('Error fetching student:', error);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchStudent();
    }, [id]);

    const fullName = student
        ? `${student.firstName ?? student.user?.firstName ?? ''} ${student.lastName ?? student.user?.lastName ?? ''}`.trim()
        : 'Cargando...';

    return (
        <TopNavLayout>
            {/* Top Breadcrumb & Actions Bar */}
            <div className="theme-card-luxury !overflow-visible relative z-30 p-4 sm:p-5 mb-5 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <span
                    className="pointer-events-none absolute top-0 left-0 h-[2.5px] w-28 rounded-tl-2xl bg-gradient-to-r from-[var(--theme-primary)] via-[var(--theme-gold)] to-transparent"
                    aria-hidden="true"
                />
                <div className="flex items-center gap-5">
                    <Link to="/club/students" className="flex items-center text-sm font-semibold text-gray-500 hover:text-[var(--theme-primary)] transition-colors">
                        <FiArrowLeft className="mr-2" />
                        Volver a la lista
                    </Link>
                    
                    <div className="h-5 w-px bg-gray-200 hidden md:block"></div>
                    
                    <div className="flex items-center text-sm">
                        <Link to="/club/students" className="text-gray-500 hover:text-[var(--theme-primary)] transition-colors">Alumnos</Link>
                        <span className="mx-2 text-gray-300">&gt;</span>
                        <span className="font-bold text-gray-900">
                            {isLoading ? <Skeleton className="h-4 w-28 inline-block align-middle" /> : fullName}
                        </span>
                    </div>
                </div>
                
                <div className="flex items-center gap-3">
                    <button 
                        onClick={() => setIsEditModalOpen(true)}
                        className="bg-white border border-gray-200 hover:border-gray-300 hover:bg-gray-50 text-gray-700 px-4 py-2 rounded-xl flex items-center gap-2 text-sm font-semibold transition-all shadow-sm"
                    >
                        <FiEdit2 className="text-[var(--theme-primary)]" />
                        <span>Editar alumno</span>
                    </button>
                    
                    {/* Actions Dropdown */}
                    <div className="relative">
                        <button 
                            onClick={() => setIsActionsDropdownOpen(!isActionsDropdownOpen)}
                            onBlur={() => setTimeout(() => setIsActionsDropdownOpen(false), 200)}
                            className="theme-btn-primary hover:brightness-110 text-white px-4 py-2 rounded-xl flex items-center gap-2 text-sm font-bold transition-all"
                        >
                            <span>Acciones</span>
                            <FiChevronDown />
                        </button>
                        
                        {isActionsDropdownOpen && (
                            <div className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-xl border border-gray-100 overflow-hidden z-50">
                                <button
                                    onClick={() => {
                                        setIsActionsDropdownOpen(false);
                                        setIsQrModalOpen(true);
                                    }}
                                    className="w-full text-left px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 flex items-center gap-2 transition-colors"
                                >
                                    <FiMaximize className="text-gray-400" />
                                    Ver Código QR
                                </button>
                                <button
                                    onClick={() => {
                                        setIsActionsDropdownOpen(false);
                                        setIsCredentialsModalOpen(true);
                                    }}
                                    className="w-full text-left px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 flex items-center gap-2 transition-colors"
                                >
                                    <FiKey className="text-gray-400" />
                                    Acceso y Contraseña
                                </button>
                                {canManageStatusOrDelete && student && (
                                    <button
                                        onClick={async () => {
                                            setIsActionsDropdownOpen(false);
                                            const isActive = student.status === StudentStatus.ACTIVE;
                                            const nextStatus = isActive ? StudentStatus.INACTIVE : StudentStatus.ACTIVE;
                                            const confirm = await Swal.fire({
                                                title: isActive ? '¿Desactivar alumno?' : '¿Reactivar alumno?',
                                                text: isActive
                                                    ? `${fullName} pasará a estado Inactivo.`
                                                    : `${fullName} volverá a estado Activo.`,
                                                icon: 'question',
                                                showCancelButton: true,
                                                confirmButtonText: isActive ? 'Sí, desactivar' : 'Sí, reactivar',
                                                cancelButtonText: 'Cancelar',
                                                confirmButtonColor: isActive ? '#374151' : '#059669',
                                            });
                                            if (!confirm.isConfirmed) return;
                                            try {
                                                await studentsService.changeStatus(student.id, nextStatus);
                                                Swal.fire({
                                                    icon: 'success',
                                                    title: isActive ? 'Alumno desactivado' : 'Alumno reactivado',
                                                    timer: 1300,
                                                    showConfirmButton: false,
                                                });
                                                fetchStudent();
                                            } catch (error: any) {
                                                Swal.fire('Error', error?.response?.data?.message || 'No se pudo cambiar el estado.', 'error');
                                            }
                                        }}
                                        className="w-full text-left px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 flex items-center gap-2 transition-colors"
                                    >
                                        {student.status === StudentStatus.ACTIVE ? (
                                            <>
                                                <FiUserX className="text-amber-600" />
                                                Desactivar alumno
                                            </>
                                        ) : (
                                            <>
                                                <FiUserCheck className="text-emerald-600" />
                                                Reactivar alumno
                                            </>
                                        )}
                                    </button>
                                )}
                                <div className="h-[1px] bg-gray-100 w-full"></div>
                                {canManageStatusOrDelete && (
                                    <button
                                        onClick={() => {
                                            setIsActionsDropdownOpen(false);
                                            setIsDeleteModalOpen(true);
                                        }}
                                        className="w-full text-left px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-100 flex items-center gap-2 transition-colors"
                                    >
                                        <FiTrash2 className="text-gray-500" />
                                        Eliminar alumno
                                    </button>
                                )}
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Main Content Grid - Sidebar & Main Content */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                
                {/* Left Column - Sidebar (Sticky below top HUD navbar) */}
                <div className="lg:col-span-3 xl:col-span-2 lg:col-start-1 lg:sticky lg:top-28 self-start">
                    <ProfileSidebar activeTab={activeTab} onTabChange={setActiveTab} student={student} />
                </div>

                {activeTab === 'resumen' ? (
                    <div className="lg:col-span-9 xl:col-span-10 min-w-0">
                        {/* Top Row: 4 KPI Cards full width */}
                        <ProfileMetricsGrid studentId={id} attendances={studentAttendances} attendancesLoading={isLoading} />

                        {/* Second Row: Ficha del Alumno full width */}
                        <StudentHeaderInfo student={student} classes={studentClasses} />

                        {/* Third Row: Progreso de Taekwondo full width */}
                        <BeltProgressStepper currentBelt={student?.beltLevel} />
                        
                        {/* Fourth Row: 3 balanced equal-height cards */}
                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
                            <NextClassesList classes={studentClasses} isLoading={isLoading} />
                            <AttendanceChart studentId={id} attendances={studentAttendances} isLoading={isLoading} />
                            <InstructorNoteCard studentId={id} onViewAll={() => setActiveTab('notas')} />
                        </div>

                        {/* Fifth Row: Full-width Recent Activity Bar */}
                        <RecentActivityBar activities={studentActivities} isLoading={isLoading} />
                    </div>
                ) : activeTab === 'asistencia' ? (
                    <div className="lg:col-span-9 xl:col-span-10 min-w-0">
                        <StudentAttendanceTab studentId={id} />
                    </div>
                ) : activeTab === 'cinturones' ? (
                    <div className="lg:col-span-9 xl:col-span-10 min-w-0">
                        <StudentBeltsTab 
                            studentId={id} 
                            currentBelt={student?.beltLevel} 
                            studentName={fullName}
                            onPromotionSuccess={fetchStudent} 
                        />
                    </div>
                ) : activeTab === 'examenes' ? (
                    <div className="lg:col-span-9 xl:col-span-10 min-w-0">
                        <StudentExamsTab studentId={id} studentName={fullName} />
                    </div>
                ) : activeTab === 'pagos' ? (
                    <div className="lg:col-span-9 xl:col-span-10 min-w-0">
                        <StudentPaymentsTab studentId={id} studentName={fullName} />
                    </div>
                ) : activeTab === 'membresia' ? (
                    <div className="lg:col-span-9 xl:col-span-10 min-w-0">
                        <StudentMembershipTab studentId={id || ''} />
                    </div>
                ) : activeTab === 'clases' ? (
                    <div className="lg:col-span-9 xl:col-span-10 min-w-0">
                        <StudentClassesTab studentId={id} />
                    </div>
                ) : activeTab === 'eventos' ? (
                    <div className="lg:col-span-9 xl:col-span-10 min-w-0">
                        <StudentEventsTab studentId={id} student={student} />
                    </div>
                ) : activeTab === 'documentos' ? (
                    <div className="lg:col-span-9 xl:col-span-10 min-w-0">
                        <StudentDocumentsTab studentId={id} />
                    </div>
                ) : activeTab === 'notas' ? (
                    <div className="lg:col-span-9 xl:col-span-10 min-w-0">
                        <StudentNotesTab studentId={id} />
                    </div>
                ) : (
                    <div className="lg:col-span-9 xl:col-span-10 min-w-0">
                        <div className="bg-white p-6 rounded-2xl border border-gray-100 text-center text-gray-500 py-20">
                            Contenido de la pestaña "{activeTab}" estará disponible próximamente.
                        </div>
                    </div>
                )}
                
            </div>
            <StudentFormModal 
                isOpen={isEditModalOpen} 
                onClose={() => setIsEditModalOpen(false)} 
                onSuccess={fetchStudent}
                studentToEdit={student}
            />
            {student && (
                <DeleteStudentModal
                    isOpen={isDeleteModalOpen}
                    onClose={() => setIsDeleteModalOpen(false)}
                    onSuccess={() => navigate('/club/students')}
                    onDeactivated={fetchStudent}
                    studentId={student.id}
                    studentStatus={student.status}
                    studentName={`${student.firstName || student.user?.firstName || ''} ${student.lastName || student.user?.lastName || ''}`}
                />
            )}
            <StudentQRCodeModal
                isOpen={isQrModalOpen}
                onClose={() => setIsQrModalOpen(false)}
                student={student}
            />

            <StudentCredentialsModal
                isOpen={isCredentialsModalOpen}
                onClose={() => setIsCredentialsModalOpen(false)}
                student={student}
                onSuccess={fetchStudent}
            />
        </TopNavLayout>
    );
};

export default StudentProfile;
