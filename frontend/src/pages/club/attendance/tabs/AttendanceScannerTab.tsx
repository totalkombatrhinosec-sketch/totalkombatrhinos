import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { FiCheckCircle, FiXCircle, FiAlertCircle, FiClock, FiSearch, FiUsers, FiCalendar, FiRefreshCw } from 'react-icons/fi';
import { Html5QrcodeScanner } from 'html5-qrcode';
import { format } from 'date-fns';
import { studentsService } from '../../../../services/students.service';
import { classesService, type ClassGroup } from '../../../../services/classes.service';
import { attendanceService } from '../../../../services/attendance.service';
import { AttendanceStatus } from '../../../../types/attendance.types';
import { useClubStore } from '../../../../store/club.store';
import {
    formatMinutesCountdown,
    getLiveSession,
    getNextUpcomingSession,
    getScheduledSessionsForDate,
    getWeekdayLabelEs,
} from '../../../../utils/scheduleMatcher';
import './AttendanceScanner.css';

type ScanState = 'idle' | 'success' | 'error' | 'warning';

interface RecentScan {
    id: string;
    name: string;
    belt: string;
    status: AttendanceStatus;
    time: string;
    groupName?: string;
    note?: string;
}

export const AttendanceScannerTab: React.FC = () => {
    const clubDetails = useClubStore((s) => s.clubDetails);
    const fetchClubDetails = useClubStore((s) => s.fetchClubDetails);
    const lateToleranceMinutes =
        typeof clubDetails?.lateToleranceMinutes === 'number' ? clubDetails.lateToleranceMinutes : 15;
    const lateToleranceRef = useRef(lateToleranceMinutes);
    useEffect(() => { lateToleranceRef.current = lateToleranceMinutes; }, [lateToleranceMinutes]);
    useEffect(() => {
        if (clubDetails?.lateToleranceMinutes === undefined) {
            fetchClubDetails();
        }
    }, [clubDetails?.lateToleranceMinutes, fetchClubDetails]);

    const [scanState, setScanState] = useState<ScanState>('idle');
    const [scannedStudent, setScannedStudent] = useState<any>(null);
    const [lastRegisteredStatus, setLastRegisteredStatus] = useState<AttendanceStatus>(AttendanceStatus.PRESENT);
    const [lastNote, setLastNote] = useState('');
    const [errorMessage, setErrorMessage] = useState('');
    const [manualCode, setManualCode] = useState('');
    const [recentScans, setRecentScans] = useState<RecentScan[]>([]);

    // Schedule intelligence
    const [classes, setClasses] = useState<ClassGroup[]>([]);
    const [classesLoading, setClassesLoading] = useState(true);
    const [classesError, setClassesError] = useState(false);
    const [isRefreshing, setIsRefreshing] = useState(false);
    const [now, setNow] = useState<Date>(() => new Date());
    const [liveEnrolledIds, setLiveEnrolledIds] = useState<Set<string> | null>(null);

    const scannerRef = useRef<Html5QrcodeScanner | null>(null);
    const processingRef = useRef(false);
    const resetTimerRef = useRef<number | null>(null);

    const todayStr = format(now, 'yyyy-MM-dd');
    const currentTimeLabel = format(now, 'HH:mm');
    const weekdayLabel = getWeekdayLabelEs(todayStr);

    useEffect(() => {
        const timer = setInterval(() => setNow(new Date()), 60_000);
        return () => clearInterval(timer);
    }, []);

    const loadClasses = useCallback((retry = true) => {
        setClassesError(false);
        setClassesLoading(true);
        classesService.getAll()
            .then(res => {
                setClasses(res.data || []);
                setClassesLoading(false);
            })
            .catch(() => {
                if (retry) {
                    window.setTimeout(() => loadClasses(false), 3000);
                } else {
                    setClassesError(true);
                    setClassesLoading(false);
                }
            });
    }, []);

    useEffect(() => {
        loadClasses(true);
    }, [loadClasses]);

    const handleRefreshTab = useCallback(() => {
        setIsRefreshing(true);
        setNow(new Date());
        setScanState('idle');
        setScannedStudent(null);
        setLastNote('');
        setErrorMessage('');
        processingRef.current = false;
        setClassesError(false);

        classesService.getAll()
            .then(res => {
                setClasses(res.data || []);
                setClassesLoading(false);
            })
            .catch(() => {
                setClassesError(true);
                setClassesLoading(false);
            })
            .finally(() => {
                window.setTimeout(() => setIsRefreshing(false), 350);
            });
    }, []);

    const scheduledSessions = useMemo(
        () => getScheduledSessionsForDate(classes, todayStr, 0, now),
        [classes, todayStr, now]
    );
    const liveSession = useMemo(
        () => getLiveSession(scheduledSessions),
        [scheduledSessions]
    );
    const nextUpcoming = useMemo(
        () => getNextUpcomingSession(classes, 0, now),
        [classes, now]
    );

    // Load active group's enrolled student IDs so we can verify membership
    useEffect(() => {
        if (!liveSession) {
            setLiveEnrolledIds(null);
            return;
        }
        classesService.getById(liveSession.classGroupId)
            .then((res: any) => {
                const cls = res?.data ?? res;
                const list = cls?.enrolledStudents || cls?.students || [];
                const ids = new Set<string>(
                    list.map((enr: any) => enr?.student?.id || enr?.id).filter(Boolean)
                );
                setLiveEnrolledIds(ids);
            })
            .catch(() => setLiveEnrolledIds(null));
    }, [liveSession?.classGroupId]);

    const liveSessionRef = useRef(liveSession);
    const liveEnrolledRef = useRef(liveEnrolledIds);
    const nowRef = useRef(now);
    useEffect(() => { liveSessionRef.current = liveSession; }, [liveSession]);
    useEffect(() => { liveEnrolledRef.current = liveEnrolledIds; }, [liveEnrolledIds]);
    useEffect(() => { nowRef.current = now; }, [now]);

    const scheduleReset = useCallback((ms: number) => {
        if (resetTimerRef.current) window.clearTimeout(resetTimerRef.current);
        resetTimerRef.current = window.setTimeout(() => {
            setScanState('idle');
            setScannedStudent(null);
            setLastNote('');
            setErrorMessage('');
            processingRef.current = false;
        }, ms);
    }, []);

    const processScannedCode = useCallback(async (rawCode: string) => {
        const code = (rawCode || '').trim();
        if (!code) return;

        setScanState('idle');
        setScannedStudent(null);
        setLastNote('');
        setErrorMessage('');

        try {
            // 1. Lookup by customId OR UUID (case-insensitive, trimmed)
            const student = await studentsService.getByCustomId(code);
            const currentNow = new Date();
            const today = format(currentNow, 'yyyy-MM-dd');
            const timeLabel = format(currentNow, 'HH:mm');
            const activeClass = liveSessionRef.current;
            const enrolledSet = liveEnrolledRef.current;

            // Strict schedule check: require an active live class OR warn clearly
            if (!activeClass) {
                setErrorMessage('No hay una clase en curso en este horario. La asistencia por QR se habilita exactamente al iniciar la clase.');
                setScanState('warning');
                scheduleReset(4000);
                return;
            }

            // Decide PRESENT vs LATE (> configured toleranceMinutes after class startTime)
            const nowMins = currentNow.getHours() * 60 + currentNow.getMinutes();
            const isLate = nowMins > activeClass.startMinutes + lateToleranceRef.current;
            const targetStatus = isLate ? AttendanceStatus.LATE : AttendanceStatus.PRESENT;

            const isInGroup = enrolledSet ? enrolledSet.has(student.id) : true;
            const note = isInGroup
                ? (isLate ? 'Llegada tardía (+3 pts)' : 'A tiempo (+5 pts)')
                : 'No pertenece a este horario (registrado como reposición)';

            await attendanceService.register(student.id, today, targetStatus, activeClass.classGroupId);

            const fullName = `${student.firstName ?? student.user?.firstName ?? ''} ${student.lastName ?? student.user?.lastName ?? ''}`.trim() || 'Alumno';

            setScannedStudent(student);
            setLastRegisteredStatus(targetStatus);
            setLastNote(note);
            setScanState('success');

            setRecentScans(prev => [
                {
                    id: `${student.id}-${Date.now()}`,
                    name: fullName,
                    belt: student.beltLevel || 'Blanco',
                    status: targetStatus,
                    time: timeLabel,
                    groupName: activeClass.name,
                    note: !isInGroup ? 'Reposición' : undefined,
                },
                ...prev.slice(0, 5),
            ]);

            scheduleReset(3000);
        } catch (error: any) {
            const msg = error?.response?.data?.message || 'Error desconocido';

            if (msg.includes('Attendance already registered')) {
                setErrorMessage('Este alumno ya registró su asistencia en esta clase hoy.');
                setScanState('warning');
            } else if (msg.includes('Student not found')) {
                setErrorMessage(`Código "${code}" no encontrado en el club.`);
                setScanState('error');
            } else {
                setErrorMessage(msg);
                setScanState('error');
            }

            scheduleReset(3500);
        }
    }, [scheduleReset]);

    useEffect(() => {
        let isDisposed = false;
        const host = document.getElementById('reader');
        if (!host) return;

        const stopAllVideoTracks = (root: HTMLElement | null) => {
            if (!root) return;
            const videos = root.querySelectorAll('video');
            videos.forEach((video) => {
                const stream = video.srcObject as MediaStream | null;
                if (stream && typeof stream.getTracks === 'function') {
                    stream.getTracks().forEach((track) => {
                        try {
                            track.stop();
                        } catch {
                            // ignore
                        }
                    });
                }
                video.srcObject = null;
                try {
                    video.pause();
                } catch {
                    // ignore
                }
            });
        };

        // Create an isolated child container per mount so StrictMode cleanup never wipes the next mount
        const mountId = `qr-mount-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
        const mountDiv = document.createElement('div');
        mountDiv.id = mountId;
        mountDiv.style.width = '100%';
        host.appendChild(mountDiv);

        const scanner = new Html5QrcodeScanner(
            mountId,
            {
                fps: 10,
                qrbox: { width: 200, height: 200 },
                showTorchButtonIfSupported: true,
            },
            false
        );
        scannerRef.current = scanner;

        scanner.render(
            async (decodedText: string) => {
                if (isDisposed || processingRef.current) return;
                processingRef.current = true;
                await processScannedCode(decodedText);
            },
            () => {}
        );

        const handlePageHide = () => {
            stopAllVideoTracks(mountDiv);
        };
        window.addEventListener('pagehide', handlePageHide);

        return () => {
            isDisposed = true;
            window.removeEventListener('pagehide', handlePageHide);
            if (resetTimerRef.current) window.clearTimeout(resetTimerRef.current);

            stopAllVideoTracks(mountDiv);

            scanner.clear()
                .catch(() => {})
                .finally(() => {
                    stopAllVideoTracks(mountDiv);
                    mountDiv.remove();
                });

            if (scannerRef.current === scanner) {
                scannerRef.current = null;
            }
        };
    }, [processScannedCode]);

    const handleManualSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!manualCode.trim() || processingRef.current) return;
        processingRef.current = true;
        const code = manualCode.trim();
        setManualCode('');
        await processScannedCode(code);
    };

    const borderColor =
        scanState === 'success' ? 'border-emerald-500 shadow-[0_0_24px_rgba(16,185,129,0.22)]' :
        scanState === 'warning' ? 'border-amber-400 shadow-[0_0_24px_rgba(245,158,11,0.22)]' :
        scanState === 'error' ? 'border-red-500 shadow-[0_0_24px_rgba(239,68,68,0.22)]' :
        'border-gray-200';

    return (
        <div className="theme-card-luxury relative overflow-hidden p-5 sm:p-6">
            <span className="pointer-events-none absolute top-0 left-0 h-[2.5px] w-28 bg-gradient-to-r from-[var(--theme-primary)] via-[var(--theme-gold)] to-transparent z-20" aria-hidden="true" />

            {/* Top Compact Header with Live Schedule Context */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 mb-5 border-b border-gray-100">
                <div>
                    <h2 className="text-lg font-extrabold text-gray-900 flex items-center gap-2">
                        <span className="w-1 h-5 rounded-full bg-[var(--theme-primary)]" />
                        <span>Escáner QR Inteligente</span>
                    </h2>
                    <p className="text-xs text-gray-500 mt-0.5 ml-3">
                        {weekdayLabel} · {currentTimeLabel} — detecta automáticamente la clase en curso y llegadas tardías.
                    </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                    {classesLoading ? (
                        <div className="h-9 w-52 rounded-xl bg-gray-200/80 animate-pulse shrink-0" aria-label="Cargando horario..." />
                    ) : liveSession ? (
                        <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-bold shrink-0">
                            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                            <span>{liveSession.name}</span>
                            <span className="text-emerald-700 font-semibold">· {liveSession.startTime}–{liveSession.endTime}</span>
                            <span className="text-emerald-700/80 font-medium border-l border-emerald-200 pl-2">
                                {lateToleranceMinutes === 0 ? 'Sin tolerancia' : `Tol. ${lateToleranceMinutes} min`}
                            </span>
                        </div>
                    ) : classesError ? (
                        <button
                            onClick={() => loadClasses(false)}
                            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-bold shrink-0 hover:bg-red-100 transition-colors"
                        >
                            <FiAlertCircle />
                            <span>Error al cargar horarios · Reintentar</span>
                        </button>
                    ) : (
                        <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs font-bold shrink-0">
                            <FiClock className="text-amber-600" />
                            <span>
                                {nextUpcoming?.isToday && nextUpcoming.minutesUntilOpen !== null
                                    ? `Próxima: ${nextUpcoming.session.name} (${formatMinutesCountdown(nextUpcoming.minutesUntilOpen)})`
                                    : 'Sin clase en curso ahora'}
                            </span>
                        </div>
                    )}

                    <button
                        onClick={handleRefreshTab}
                        disabled={isRefreshing || classesLoading}
                        title="Actualizar horario y estado del escáner"
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white border border-gray-200 hover:border-gray-300 hover:bg-gray-50 text-gray-700 text-xs font-bold transition-all shadow-sm disabled:opacity-50"
                    >
                        <FiRefreshCw className={`text-xs ${isRefreshing ? 'animate-spin text-[var(--theme-primary)]' : ''}`} />
                        <span>Actualizar</span>
                    </button>
                </div>
            </div>

            {/* Compact 2-Column Layout (Zero Scrolling!) */}
            <div className="grid grid-cols-1 lg:grid-cols-[360px_1fr] gap-6 items-start">
                {/* Left Column: Camera Preview */}
                <div className="flex flex-col gap-3">
                    <div className={`w-full rounded-2xl border-2 overflow-hidden bg-gray-900 transition-all duration-300 ${borderColor}`}>
                        <div id="reader" className="w-full" />
                    </div>

                    {/* Manual Code Input Fallback */}
                    <form onSubmit={handleManualSubmit} className="flex items-center gap-2">
                        <div className="relative flex-1">
                            <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm" />
                            <input
                                type="text"
                                value={manualCode}
                                onChange={(e) => setManualCode(e.target.value)}
                                placeholder="Ingresar código o ID manual..."
                                className="w-full pl-9 pr-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-[var(--theme-primary)]/20 focus:border-[var(--theme-primary)]"
                            />
                        </div>
                        <button
                            type="submit"
                            className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-[var(--theme-primary)] to-[var(--theme-primary-dark)] text-white text-xs font-bold hover:brightness-110 transition-all whitespace-nowrap"
                        >
                            Registrar
                        </button>
                    </form>
                </div>

                {/* Right Column: Live Result + Recent Scans */}
                <div className="flex flex-col gap-4">
                    {/* Active Scan Result Card */}
                    {scanState === 'success' && scannedStudent ? (
                        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-5 flex items-center gap-4">
                            <div className="w-12 h-12 rounded-2xl bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-sm">
                                <FiCheckCircle className="text-2xl" />
                            </div>
                            <div className="min-w-0">
                                <span className={`inline-block text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full mb-1 ${
                                    lastRegisteredStatus === AttendanceStatus.LATE
                                        ? 'bg-amber-100 text-amber-800'
                                        : 'bg-emerald-100 text-emerald-800'
                                }`}>
                                    {lastRegisteredStatus === AttendanceStatus.LATE ? 'Tardanza registrada' : 'Asistencia registrada'}
                                </span>
                                <p className="text-lg font-black text-gray-900 truncate">
                                    {scannedStudent.firstName ?? scannedStudent.user?.firstName} {scannedStudent.lastName ?? scannedStudent.user?.lastName}
                                </p>
                                <p className="text-xs text-gray-600 font-medium">
                                    Cinturón {scannedStudent.beltLevel || 'Blanco'} · {lastNote}
                                </p>
                            </div>
                        </div>
                    ) : scanState === 'warning' ? (
                        <div className="rounded-2xl border border-amber-200 bg-amber-50/60 p-5 flex items-center gap-4">
                            <div className="w-12 h-12 rounded-2xl bg-amber-500 text-white flex items-center justify-center shrink-0 shadow-sm">
                                <FiAlertCircle className="text-2xl" />
                            </div>
                            <div>
                                <p className="text-xs font-bold uppercase tracking-wider text-amber-700 mb-0.5">Aviso</p>
                                <p className="text-sm font-semibold text-gray-800">{errorMessage}</p>
                            </div>
                        </div>
                    ) : scanState === 'error' ? (
                        <div className="rounded-2xl border border-red-200 bg-red-50/60 p-5 flex items-center gap-4">
                            <div className="w-12 h-12 rounded-2xl bg-red-600 text-white flex items-center justify-center shrink-0 shadow-sm">
                                <FiXCircle className="text-2xl" />
                            </div>
                            <div>
                                <p className="text-xs font-bold uppercase tracking-wider text-red-700 mb-0.5">QR no válido</p>
                                <p className="text-sm font-semibold text-gray-800">{errorMessage}</p>
                            </div>
                        </div>
                    ) : classesLoading ? (
                        <div className="rounded-2xl border border-gray-100 bg-gray-50/70 p-5 flex items-center gap-4 animate-pulse">
                            <div className="w-12 h-12 rounded-2xl bg-gray-200/80 shrink-0" />
                            <div className="space-y-2 flex-1">
                                <div className="h-4 w-44 rounded bg-gray-200/90" />
                                <div className="h-3 w-64 rounded bg-gray-200/70" />
                            </div>
                        </div>
                    ) : (
                        <div className="rounded-2xl border border-dashed border-gray-200 bg-gray-50/60 p-5 flex items-center gap-4">
                            <div className="w-12 h-12 rounded-2xl bg-white border border-gray-200 text-[var(--theme-primary)] flex items-center justify-center shrink-0 shadow-sm">
                                {liveSession ? <FiUsers className="text-xl" /> : <FiCalendar className="text-xl" />}
                            </div>
                            <div>
                                <p className="text-sm font-bold text-gray-900">
                                    {liveSession ? 'Listo para escanear' : 'Esperando inicio de clase'}
                                </p>
                                <p className="text-xs text-gray-500 mt-0.5">
                                    {liveSession
                                        ? `Los alumnos escaneados se registrarán automáticamente en "${liveSession.name}".`
                                        : 'Cuando una clase entre exactamente en su horario, el escáner registrará las asistencias automáticamente.'}
                                </p>
                            </div>
                        </div>
                    )}

                    {/* Recent Scans Feed */}
                    <div className="rounded-2xl border border-gray-100 bg-white overflow-hidden">
                        <div className="px-4 py-2.5 bg-gray-50/70 border-b border-gray-100 flex items-center justify-between">
                            <p className="text-xs font-bold text-gray-700 uppercase tracking-wider">Últimos escaneos</p>
                            <span className="text-[11px] font-semibold text-gray-400">{recentScans.length}</span>
                        </div>
                        {recentScans.length === 0 ? (
                            <p className="px-4 py-6 text-center text-xs text-gray-400">
                                Aún no se ha escaneado ningún alumno en esta sesión.
                            </p>
                        ) : (
                            <ul className="divide-y divide-gray-100">
                                {recentScans.map((scan) => (
                                    <li key={scan.id} className="px-4 py-2.5 flex items-center justify-between gap-3">
                                        <div className="min-w-0">
                                            <p className="text-xs font-bold text-gray-900 truncate flex items-center gap-1.5">
                                                <span>{scan.name}</span>
                                                {scan.note && (
                                                    <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-amber-50 text-amber-700 border border-amber-200">
                                                        {scan.note}
                                                    </span>
                                                )}
                                            </p>
                                            <p className="text-[11px] text-gray-400">
                                                {scan.groupName || 'Clase'} · Cinturón {scan.belt}
                                            </p>
                                        </div>
                                        <div className="flex items-center gap-2 shrink-0">
                                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                                                scan.status === AttendanceStatus.LATE
                                                    ? 'bg-amber-50 text-amber-700 border border-amber-200'
                                                    : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                            }`}>
                                                {scan.status === AttendanceStatus.LATE ? 'Tarde' : 'Presente'}
                                            </span>
                                            <span className="text-[11px] font-medium text-gray-400">{scan.time}</span>
                                        </div>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};
