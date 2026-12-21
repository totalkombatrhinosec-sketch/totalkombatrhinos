import React, { useState, useEffect, useRef } from 'react';
import { FiCamera, FiCheckCircle, FiXCircle, FiAlertCircle } from 'react-icons/fi';
import { Html5QrcodeScanner } from 'html5-qrcode';
import { studentsService } from '../../../../services/students.service';
import { attendanceService } from '../../../../services/attendance.service';
import { AttendanceStatus } from '../../../../types/attendance.types';
import './AttendanceScanner.css'; // We'll add some CSS to hide default scanner ugliness

type ScanState = 'scanning' | 'success' | 'error' | 'warning';

export const AttendanceScannerTab: React.FC = () => {
    const [scanState, setScanState] = useState<ScanState>('scanning');
    const [scannedStudent, setScannedStudent] = useState<any>(null);
    const [errorMessage, setErrorMessage] = useState('');
    
    const scannerRef = useRef<Html5QrcodeScanner | null>(null);
    const processingRef = useRef(false);

    useEffect(() => {
        // Initialize Scanner on mount
        const scanner = new Html5QrcodeScanner(
            "reader", 
            { 
                fps: 10, 
                qrbox: { width: 250, height: 250 },
                aspectRatio: 1,
                showTorchButtonIfSupported: true,
            }, 
            false
        );
        scannerRef.current = scanner;

        const onScanSuccess = async (decodedText: string) => {
            if (processingRef.current) return;
            processingRef.current = true;
            
            console.log("QR Escaneado:", decodedText);

            await processScannedCode(decodedText);
        };

        const onScanFailure = (error: any) => {
            // Usually just background noise, ignore
        };

        scanner.render(onScanSuccess, onScanFailure);

        // Cleanup on unmount
        return () => {
            if (scannerRef.current) {
                scannerRef.current.clear().catch(e => console.error("Failed to clear scanner", e));
            }
        };
    }, []);

    const processScannedCode = async (code: string) => {
        setScanState('scanning');
        setScannedStudent(null);
        
        try {
            console.log("Buscando en API alumno con código:", code);
            // 1. Find the student by customId
            const student = await studentsService.getByCustomId(code);
            
            console.log("Alumno encontrado, registrando asistencia:", student.id);
            // 2. Register attendance for today (Local Time YYYY-MM-DD)
            const now = new Date();
            const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
            await attendanceService.register(student.id, today, AttendanceStatus.PRESENT);
            
            console.log("Asistencia registrada correctamente");
            setScannedStudent(student);
            setScanState('success');
            
            // Reset state after 3 seconds and resume scanning
            setTimeout(() => {
                resetScannerState();
            }, 3000);

        } catch (error: any) {
            console.error('Scan error:', error);
            const msg = error.response?.data?.message || 'Error desconocido';
            
            if (msg.includes('Attendance already registered')) {
                setErrorMessage('El alumno ya registró su asistencia hoy.');
                setScanState('warning');
            } else if (msg.includes('Student not found')) {
                setErrorMessage('El código escaneado no pertenece a ningún alumno activo.');
                setScanState('error');
            } else {
                setErrorMessage(msg);
                setScanState('error');
            }

            // Reset state after 4 seconds
            setTimeout(() => {
                resetScannerState();
            }, 4000);
        }
    };

    const resetScannerState = () => {
        setScanState('scanning');
        setScannedStudent(null);
        processingRef.current = false;
    };

    return (
        <div className="flex flex-col items-center justify-center min-h-[600px] theme-card-luxury p-6 relative overflow-hidden">
            <span className="pointer-events-none absolute top-0 left-0 h-[2.5px] w-32 bg-gradient-to-r from-[var(--theme-primary)] via-[var(--theme-gold)] to-transparent z-20" aria-hidden="true" />
            
            <div className="text-center z-10 mb-8 mt-4">
                <h2 className="text-2xl font-extrabold text-gray-900 mb-2 flex items-center justify-center gap-2.5">
                    <span className="w-1.5 h-6 rounded-full bg-gradient-to-b from-[var(--theme-primary)] to-[var(--theme-gold)]" />
                    <span>Escáner de Asistencia</span>
                </h2>
                <p className="text-gray-500">Muestra el código QR a la cámara</p>
            </div>

            <div className="relative z-10 flex flex-col items-center w-full">
                
                {/* Contenedor del escáner real (el borde de color cambia según estado) */}
                <div className={`w-80 rounded-3xl border-4 overflow-hidden flex flex-col items-center justify-center transition-colors duration-500 bg-white ${
                    scanState === 'scanning' ? 'border-[var(--theme-primary)]/50 shadow-[0_0_30px_rgba(225,29,42,0.28)]' : 
                    scanState === 'success' ? 'border-green-500 shadow-[0_0_30px_rgba(34,197,94,0.3)]' : 
                    scanState === 'warning' ? 'border-orange-500 shadow-[0_0_30px_rgba(249,115,22,0.3)]' : 
                    'border-red-500 shadow-[0_0_30px_rgba(239,68,68,0.3)]'
                }`}>
                    
                    {/* El div donde html5-qrcode inyecta el video */}
                    <div id="reader" className="w-full h-full min-h-[300px]"></div>

                </div>

                {/* Tarjetas de Resultado Flotantes */}
                <div className="h-48 mt-8 flex justify-center w-full max-w-sm">
                    {scanState === 'success' && scannedStudent && (
                        <div className="bg-white border-2 border-green-100 rounded-2xl p-5 shadow-xl w-full flex flex-col items-center text-center animate-[slideUp_0.3s_ease-out]">
                            <div className="w-12 h-12 bg-green-100 text-green-600 rounded-full flex items-center justify-center mb-3">
                                <FiCheckCircle className="text-2xl" />
                            </div>
                            <h3 className="text-sm font-bold text-green-600 uppercase tracking-wider mb-1">Asistencia registrada</h3>
                            <p className="text-lg font-black text-gray-900 mb-0.5">
                                {scannedStudent.firstName} {scannedStudent.lastName}
                            </p>
                            <p className="text-xs text-gray-500 font-medium mb-3">
                                Cinturón {scannedStudent.beltLevel || 'Blanco'} • +5 Puntos
                            </p>
                        </div>
                    )}

                    {scanState === 'warning' && (
                        <div className="bg-white border-2 border-orange-100 rounded-2xl p-5 shadow-xl w-full flex flex-col items-center text-center animate-[slideUp_0.3s_ease-out]">
                            <div className="w-12 h-12 bg-orange-100 text-orange-600 rounded-full flex items-center justify-center mb-3">
                                <FiAlertCircle className="text-2xl" />
                            </div>
                            <h3 className="text-sm font-bold text-orange-600 uppercase tracking-wider mb-1">Ya registrada</h3>
                            <p className="text-xs text-gray-500 font-medium leading-relaxed mt-2 max-w-[200px]">
                                {errorMessage}
                            </p>
                        </div>
                    )}
                    
                    {scanState === 'error' && (
                        <div className="bg-white border-2 border-red-100 rounded-2xl p-5 shadow-xl w-full flex flex-col items-center text-center animate-[slideUp_0.3s_ease-out]">
                            <div className="w-12 h-12 bg-red-100 text-red-600 rounded-full flex items-center justify-center mb-3">
                                <FiXCircle className="text-2xl" />
                            </div>
                            <h3 className="text-sm font-bold text-red-600 uppercase tracking-wider mb-1">QR Inválido</h3>
                            <p className="text-xs text-gray-500 font-medium leading-relaxed mt-2 max-w-[200px]">
                                {errorMessage}
                            </p>
                        </div>
                    )}
                </div>

                {scanState !== 'scanning' && (
                    <button 
                        onClick={resetScannerState}
                        className="mt-2 px-6 py-2.5 bg-gray-900 hover:bg-gray-800 text-white rounded-xl text-sm font-bold shadow-md transition-colors"
                    >
                        Escanear otro código
                    </button>
                )}
            </div>

            <style>{`
                @keyframes slideUp {
                    from { opacity: 0; transform: translateY(20px); }
                    to { opacity: 1; transform: translateY(0); }
                }
            `}</style>
        </div>
    );
};
