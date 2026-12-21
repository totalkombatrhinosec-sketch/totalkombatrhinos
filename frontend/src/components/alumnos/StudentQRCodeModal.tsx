import React, { useRef } from 'react';
import { Modal, Button } from '../ui';
import { Student } from '../../types/students.types';
import QRCode from 'react-qr-code';
import { FiDownload } from 'react-icons/fi';

interface StudentQRCodeModalProps {
    isOpen: boolean;
    onClose: () => void;
    student: Student | null;
}

export const StudentQRCodeModal: React.FC<StudentQRCodeModalProps> = ({
    isOpen,
    onClose,
    student
}) => {
    const qrRef = useRef<HTMLDivElement>(null);

    if (!student) return null;

    const fullName = `${student.firstName ?? student.user?.firstName ?? ''} ${student.lastName ?? student.user?.lastName ?? ''}`.trim();
    const qrValue = student.customId || student.id; // Fallback to UUID if customId is missing somehow

    const downloadQR = () => {
        if (!qrRef.current) return;
        
        // Find the SVG element inside the wrapper
        const svg = qrRef.current.querySelector('svg');
        if (!svg) return;

        // Serialize SVG to string
        const svgData = new XMLSerializer().serializeToString(svg);
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        const img = new Image();

        // Create blob from SVG
        const blob = new Blob([svgData], { type: 'image/svg+xml;charset=utf-8' });
        const url = URL.createObjectURL(blob);

        img.onload = () => {
            // Add some padding around the QR code in the downloaded image
            const padding = 20;
            canvas.width = img.width + (padding * 2);
            canvas.height = img.height + (padding * 2) + 40; // Extra space for text at bottom

            if (ctx) {
                // Fill background white
                ctx.fillStyle = 'white';
                ctx.fillRect(0, 0, canvas.width, canvas.height);
                
                // Draw QR Code
                ctx.drawImage(img, padding, padding);
                
                // Draw text
                ctx.fillStyle = 'black';
                ctx.font = 'bold 16px sans-serif';
                ctx.textAlign = 'center';
                ctx.fillText(fullName, canvas.width / 2, canvas.height - 25);
                
                ctx.font = '14px monospace';
                ctx.fillStyle = '#666';
                ctx.fillText(student.customId || '', canvas.width / 2, canvas.height - 8);

                // Download the canvas as PNG
                const pngUrl = canvas.toDataURL('image/png');
                const downloadLink = document.createElement('a');
                downloadLink.href = pngUrl;
                downloadLink.download = `QR_${student.customId || 'Alumno'}.png`;
                document.body.appendChild(downloadLink);
                downloadLink.click();
                document.body.removeChild(downloadLink);
            }
            URL.revokeObjectURL(url);
        };
        img.src = url;
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title="Código QR del Alumno" maxWidth="400px">
            <div className="flex flex-col items-center justify-center py-6">
                
                {/* QR Code Container */}
                <div 
                    ref={qrRef} 
                    className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 mb-6 flex flex-col items-center"
                >
                    <QRCode
                        value={qrValue}
                        size={200}
                        level="H"
                        bgColor="#ffffff"
                        fgColor="#000000"
                    />
                </div>

                <h3 className="text-xl font-bold text-gray-800 capitalize text-center mb-1">
                    {fullName}
                </h3>
                <p className="text-gray-500 font-mono bg-gray-100 px-3 py-1 rounded-md text-sm mb-8">
                    {student.customId}
                </p>

                <div className="flex w-full gap-3">
                    <Button variant="ghost" className="flex-1" onClick={onClose}>
                        Cerrar
                    </Button>
                    <Button variant="primary" className="flex-1 flex items-center justify-center gap-2" onClick={downloadQR}>
                        <FiDownload />
                        Descargar QR
                    </Button>
                </div>
            </div>
        </Modal>
    );
};
