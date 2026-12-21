import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import QRCode from 'react-qr-code';
import jsPDF from 'jspdf';
import { format, parseISO } from 'date-fns';
import { es } from 'date-fns/locale';
import type { BeltPromotion } from '../types/taekwondo.types';

export interface CertificateClubInfo {
    name?: string | null;
    logoUrl?: string | null;
    address?: string | null;
    phone?: string | null;
    email?: string | null;
}

const BELT_HEX_MAP: Record<string, string> = {
    blanco: '#f1f5f9',
    amarillo: '#facc15',
    naranja: '#f97316',
    verde: '#22c55e',
    azul: '#2563eb',
    rojo: '#dc2626',
    negro: '#18181b',
    dan: '#18181b',
    poom: '#dc2626',
};

function hexToRgb(hex: string): [number, number, number] {
    const clean = hex.replace('#', '');
    const full = clean.length === 3 ? clean.split('').map(c => c + c).join('') : clean;
    const num = parseInt(full, 16);
    if (Number.isNaN(num)) return [225, 225, 225];
    return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

function resolveBeltHexPair(beltName: string, primary?: string, secondary?: string): [string, string?] {
    if (primary) return [primary, secondary];
    const parts = beltName.toLowerCase().split(/[\/\-]/).map(p => p.trim()).filter(Boolean);
    const findColor = (txt: string) => {
        for (const [k, v] of Object.entries(BELT_HEX_MAP)) {
            if (txt.includes(k)) return v;
        }
        return undefined;
    };
    if (parts.length >= 2) {
        const c1 = findColor(parts[0]);
        const c2 = findColor(parts[1]);
        if (c1 && c2 && c1 !== c2) return [c1, c2];
        if (c1 || c2) return [c1 || c2!];
    }
    return [findColor(beltName.toLowerCase()) || '#e2e8f0'];
}

async function computeSha256Short(input: string): Promise<string> {
    try {
        if (typeof window !== 'undefined' && window.crypto?.subtle) {
            const buf = await window.crypto.subtle.digest('SHA-256', new TextEncoder().encode(input));
            const hex = Array.from(new Uint8Array(buf))
                .map(b => b.toString(16).padStart(2, '0'))
                .join('');
            return hex.slice(0, 16).toUpperCase();
        }
    } catch {
        // Fallback below
    }
    let h = 2166136261;
    for (let i = 0; i < input.length; i++) {
        h ^= input.charCodeAt(i);
        h = Math.imul(h, 16777619);
    }
    return (h >>> 0).toString(16).padStart(8, '0').toUpperCase();
}

async function svgMarkupToPngDataUrl(svgMarkup: string, width: number, height: number): Promise<string | null> {
    return new Promise((resolve) => {
        try {
            const svgBlob = new Blob([svgMarkup], { type: 'image/svg+xml;charset=utf-8' });
            const url = URL.createObjectURL(svgBlob);
            const img = new Image();
            img.onload = () => {
                const canvas = document.createElement('canvas');
                canvas.width = width;
                canvas.height = height;
                const ctx = canvas.getContext('2d');
                if (ctx) {
                    ctx.fillStyle = '#ffffff';
                    ctx.fillRect(0, 0, width, height);
                    ctx.drawImage(img, 0, 0, width, height);
                    URL.revokeObjectURL(url);
                    resolve(canvas.toDataURL('image/png'));
                } else {
                    URL.revokeObjectURL(url);
                    resolve(null);
                }
            };
            img.onerror = () => {
                URL.revokeObjectURL(url);
                resolve(null);
            };
            img.src = url;
        } catch {
            resolve(null);
        }
    });
}

interface LoadedLogoAssets {
    logoDataUrl: string | null;
    watermarkDataUrl: string | null;
}

async function loadClubLogoAssets(logoUrl?: string | null): Promise<LoadedLogoAssets> {
    if (!logoUrl) return { logoDataUrl: null, watermarkDataUrl: null };
    const apiBase = (import.meta.env.VITE_API_URL || (import.meta.env.DEV ? 'http://localhost:4000/api' : '/api')).replace(/\/api\/?$/, '');
    const resolvedUrl = logoUrl.startsWith('http') || logoUrl.startsWith('data:')
        ? logoUrl
        : `${apiBase}${logoUrl.startsWith('/') ? '' : '/'}${logoUrl}`;

    const renderFromImage = (img: HTMLImageElement): LoadedLogoAssets => {
        const size = 280;
        const logoCanvas = document.createElement('canvas');
        logoCanvas.width = size;
        logoCanvas.height = size;
        const lCtx = logoCanvas.getContext('2d');

        const wmCanvas = document.createElement('canvas');
        wmCanvas.width = size;
        wmCanvas.height = size;
        const wCtx = wmCanvas.getContext('2d');

        const ratio = Math.min(size / img.width, size / img.height);
        const w = img.width * ratio;
        const h = img.height * ratio;
        const x = (size - w) / 2;
        const y = (size - h) / 2;

        if (lCtx) {
            lCtx.clearRect(0, 0, size, size);
            lCtx.save();
            lCtx.beginPath();
            lCtx.arc(size / 2, size / 2, size / 2 - 4, 0, Math.PI * 2);
            lCtx.clip();
            lCtx.drawImage(img, x, y, w, h);
            lCtx.restore();
        }

        if (wCtx) {
            wCtx.clearRect(0, 0, size, size);
            wCtx.globalAlpha = 0.06;
            wCtx.drawImage(img, x, y, w, h);
        }

        return {
            logoDataUrl: lCtx ? logoCanvas.toDataURL('image/png') : null,
            watermarkDataUrl: wCtx ? wmCanvas.toDataURL('image/png') : null,
        };
    };

    try {
        const resp = await fetch(resolvedUrl, { mode: 'cors' });
        if (resp.ok) {
            const blob = await resp.blob();
            const objUrl = URL.createObjectURL(blob);
            return await new Promise<LoadedLogoAssets>((resolve) => {
                const img = new Image();
                img.onload = () => {
                    try {
                        resolve(renderFromImage(img));
                    } finally {
                        URL.revokeObjectURL(objUrl);
                    }
                };
                img.onerror = () => {
                    URL.revokeObjectURL(objUrl);
                    resolve({ logoDataUrl: null, watermarkDataUrl: null });
                };
                img.src = objUrl;
            });
        }
    } catch {
        // Fallback to direct Image load below
    }

    return new Promise((resolve) => {
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.onload = () => {
            try {
                resolve(renderFromImage(img));
            } catch {
                resolve({ logoDataUrl: null, watermarkDataUrl: null });
            }
        };
        img.onerror = () => resolve({ logoDataUrl: null, watermarkDataUrl: null });
        img.src = resolvedUrl;
    });
}

function drawFallbackCrest(doc: jsPDF, cx: number, cy: number) {
    // Gold laurel wreath arcs
    doc.setDrawColor(212, 154, 42);
    doc.setLineWidth(0.7);
    doc.circle(cx, cy, 10.5, 'S');

    // Crimson shield polygon
    doc.setFillColor(185, 28, 28);
    doc.setDrawColor(245, 196, 81);
    doc.setLineWidth(0.65);
    doc.lines(
        [
            [12, 0],
            [0, 8],
            [-6, 5.5],
            [-6, -5.5],
        ],
        cx - 6,
        cy - 6.5,
        [1, 1],
        'FD',
        true
    );

    doc.setTextColor(255, 248, 220);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(6.5);
    doc.text('DOJANG', cx, cy + 0.8, { align: 'center' });
}

function drawOfficialLuxurySeal(doc: jsPDF, cx: number, cy: number, year: string) {
    // Two notched crimson ribbons hanging below
    doc.setFillColor(153, 27, 27);
    doc.setDrawColor(212, 154, 42);
    doc.setLineWidth(0.35);
    // Left ribbon
    doc.lines(
        [
            [6.5, 0],
            [-2, 11],
            [-2.5, -2.2],
            [-2.5, 2.2],
        ],
        cx - 7.5,
        cy + 9.5,
        [1, 1],
        'FD',
        true
    );
    // Right ribbon
    doc.lines(
        [
            [6.5, 0],
            [0.5, 11],
            [-2.5, -2.2],
            [-2.5, 2.2],
        ],
        cx + 1,
        cy + 9.5,
        [1, 1],
        'FD',
        true
    );

    // 24-point scalloped gold rosette
    const points = 24;
    const outerR = 14.5;
    const innerR = 12.6;
    const vectors: Array<[number, number]> = [];
    let prevX = cx + outerR;
    let prevY = cy;
    for (let i = 1; i <= points * 2; i++) {
        const angle = (i * Math.PI) / points;
        const r = i % 2 === 0 ? outerR : innerR;
        const nx = cx + r * Math.cos(angle);
        const ny = cy + r * Math.sin(angle);
        vectors.push([nx - prevX, ny - prevY]);
        prevX = nx;
        prevY = ny;
    }
    doc.setFillColor(212, 154, 42);
    doc.setDrawColor(180, 123, 22);
    doc.setLineWidth(0.4);
    doc.lines(vectors, cx + outerR, cy, [1, 1], 'FD', true);

    // Inner bright gold ring
    doc.setFillColor(245, 196, 81);
    doc.setDrawColor(255, 244, 194);
    doc.setLineWidth(0.35);
    doc.circle(cx, cy, 11.2, 'FD');

    // Deep crimson inner medallion
    doc.setFillColor(127, 13, 20);
    doc.setDrawColor(212, 154, 42);
    doc.setLineWidth(0.5);
    doc.circle(cx, cy, 9.2, 'FD');

    // Hairline gold inner border
    doc.setDrawColor(255, 232, 163);
    doc.setLineWidth(0.25);
    doc.circle(cx, cy, 8.1, 'S');

    // Stars & text
    doc.setTextColor(245, 196, 81);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(6);
    doc.text('*  *  *', cx, cy - 3.6, { align: 'center' });

    doc.setTextColor(255, 255, 255);
    doc.setFontSize(5.5);
    doc.text('SELLO OFICIAL', cx, cy - 0.3, { align: 'center' });

    doc.setTextColor(245, 196, 81);
    doc.setFontSize(6.2);
    doc.text('AUTENTICO', cx, cy + 3.2, { align: 'center' });

    doc.setTextColor(255, 244, 194);
    doc.setFontSize(5);
    doc.text(year, cx, cy + 6.3, { align: 'center' });
}

export async function generateBeltPromotionCertificatePdf(
    promo: BeltPromotion,
    studentName?: string,
    club?: CertificateClubInfo | null
): Promise<void> {
    const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
    const width = doc.internal.pageSize.getWidth(); // 297mm
    const height = doc.internal.pageSize.getHeight(); // 210mm

    const beltName = promo.toBelt?.name || 'Grado';
    const fromBeltName = promo.fromBelt?.name || null;
    const displayStudent = (studentName || 'Alumno').trim();
    const clubName = (club?.name || 'KORYO TAEKWONDO CLUB').trim();

    const dateStr = promo.date ? String(promo.date).split('T')[0] : new Date().toISOString().split('T')[0];
    const year = dateStr.slice(0, 4) || String(new Date().getFullYear());
    const cleanRef = promo.id.replace('initial-', '').replace(/-/g, '').slice(0, 8).toUpperCase();
    const folio = `TKD-${year}-${cleanRef}`;

    const formattedDate = promo.date
        ? format(parseISO(String(promo.date)), "dd 'de' MMMM 'de' yyyy", { locale: es })
        : format(new Date(), "dd 'de' MMMM 'de' yyyy", { locale: es });

    const verifyUrl = `${window.location.origin}/verify-promotion/${promo.id}`;
    const shaHash = await computeSha256Short(`${promo.id}|${promo.studentId}|${beltName}|${dateStr}|${promo.clubId}`);

    const qrSvg = renderToStaticMarkup(
        React.createElement(QRCode, {
            value: verifyUrl,
            size: 220,
            bgColor: '#ffffff',
            fgColor: '#111827',
            level: 'M',
        })
    );
    const [qrDataUrl, logoAssets] = await Promise.all([
        svgMarkupToPngDataUrl(qrSvg, 220, 220),
        loadClubLogoAssets(club?.logoUrl),
    ]);
    const { logoDataUrl, watermarkDataUrl } = logoAssets;

    // 1. Subtle ivory paper base
    doc.setFillColor(255, 253, 249);
    doc.rect(0, 0, width, height, 'F');

    // 2. Corner diagonal crimson & gold luxury ribbons
    doc.setFillColor(185, 28, 28);
    doc.triangle(0, 0, 56, 0, 0, 56, 'F');
    doc.setFillColor(212, 154, 42);
    doc.triangle(0, 56, 6, 56, 56, 6, 'F');
    doc.triangle(56, 0, 56, 6, 0, 56, 'F');

    doc.setFillColor(185, 28, 28);
    doc.triangle(width, height, width - 56, height, width, height - 56, 'F');
    doc.setFillColor(212, 154, 42);
    doc.triangle(width - 56, height, width - 56, height - 6, width, height - 56, 'F');

    // 3. Triple Architectural Frame
    doc.setDrawColor(185, 28, 28);
    doc.setLineWidth(1.6);
    doc.rect(9, 9, width - 18, height - 18);

    doc.setDrawColor(212, 154, 42);
    doc.setLineWidth(0.7);
    doc.rect(12.5, 12.5, width - 25, height - 25);

    doc.setDrawColor(229, 231, 235);
    doc.setLineWidth(0.3);
    doc.rect(14.5, 14.5, width - 29, height - 29);

    // 4. Subtle pre-faded watermark in center (never opaque red!)
    if (watermarkDataUrl) {
        doc.addImage(watermarkDataUrl, 'PNG', width / 2 - 42, height / 2 - 42, 84, 84);
    }

    // 5. Header: Club Logo + Name + Contact
    if (logoDataUrl) {
        doc.setFillColor(255, 255, 255);
        doc.setDrawColor(212, 154, 42);
        doc.setLineWidth(0.65);
        doc.circle(width / 2, 29, 12.5, 'FD');
        doc.addImage(logoDataUrl, 'PNG', width / 2 - 10.5, 18.5, 21, 21);
    } else {
        drawFallbackCrest(doc, width / 2, 29);
    }

    doc.setTextColor(185, 28, 28);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(13);
    doc.text(clubName.toUpperCase(), width / 2, 48, { align: 'center' });

    const contactParts = [club?.address, club?.phone, club?.email].filter(Boolean);
    if (contactParts.length > 0) {
        doc.setTextColor(107, 114, 128);
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(7.5);
        doc.text(contactParts.join('  •  '), width / 2, 53, { align: 'center' });
    }

    // 6. Main Ceremonial Title
    doc.setTextColor(17, 24, 39);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(23);
    doc.text('CERTIFICADO OFICIAL DE ASCENSO DE GRADO', width / 2, 65, { align: 'center' });

    doc.setTextColor(180, 123, 22);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.text('OTORGADO EN RECONOCIMIENTO AL MÉRITO TÉCNICO Y DISCIPLINA MARCIAL', width / 2, 71, { align: 'center' });

    doc.setDrawColor(212, 154, 42);
    doc.setLineWidth(0.6);
    doc.line(width / 2 - 58, 74.5, width / 2 + 58, 74.5);

    // 7. Student Name & Citation
    doc.setTextColor(75, 85, 99);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(11.5);
    doc.text('Se confiere el presente reconocimiento oficial a:', width / 2, 85, { align: 'center' });

    doc.setTextColor(17, 24, 39);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(26);
    doc.text(displayStudent, width / 2, 98, { align: 'center' });

    doc.setDrawColor(229, 231, 235);
    doc.setLineWidth(0.4);
    doc.line(width / 2 - 65, 101.5, width / 2 + 65, 101.5);

    doc.setTextColor(75, 85, 99);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10.5);
    doc.text(
        'Por haber aprobado satisfactoriamente los requisitos académicos, técnicos y de combate para obtener el grado:',
        width / 2,
        110,
        { align: 'center' }
    );

    // 8. Dual-Color Belt Graphic + Target Belt Name
    const [hex1, hex2] = resolveBeltHexPair(beltName, promo.toBelt?.color, promo.toBelt?.secondaryColor);
    const [r1, g1, b1] = hexToRgb(hex1);
    const beltW = 44;
    const beltH = 8.5;
    const beltX = width / 2 - beltW / 2;
    const beltY = 115;

    doc.setDrawColor(148, 163, 184);
    doc.setLineWidth(0.4);
    if (hex2) {
        const [r2, g2, b2] = hexToRgb(hex2);
        doc.setFillColor(r1, g1, b1);
        doc.rect(beltX, beltY, beltW, beltH / 2, 'F');
        doc.setFillColor(r2, g2, b2);
        doc.rect(beltX, beltY + beltH / 2, beltW, beltH / 2, 'F');
        doc.rect(beltX, beltY, beltW, beltH, 'S');
    } else {
        doc.setFillColor(r1, g1, b1);
        doc.rect(beltX, beltY, beltW, beltH, 'FD');
    }
    // Stitch line
    doc.setDrawColor(203, 213, 225);
    doc.setLineWidth(0.25);
    doc.line(beltX + 2, beltY + beltH / 2, beltX + beltW - 2, beltY + beltH / 2);

    doc.setTextColor(185, 28, 28);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(19);
    doc.text(`Cinturón ${beltName}`, width / 2, 134, { align: 'center' });

    const subMeta: string[] = [];
    if (fromBeltName) subMeta.push(`Grado anterior: ${fromBeltName}`);
    subMeta.push(`Fecha de obtención: ${formattedDate}`);
    doc.setTextColor(75, 85, 99);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.text(subMeta.join('   •   '), width / 2, 141.5, { align: 'center' });

    if (promo.notes) {
        doc.setTextColor(107, 114, 128);
        doc.setFont('helvetica', 'italic');
        doc.setFontSize(8.5);
        doc.text(`"${promo.notes}"`, width / 2, 147.5, { align: 'center' });
    }

    // 9. Bottom Left: Luxury Gold Rosette Official Seal & Signature
    drawOfficialLuxurySeal(doc, 46, 169, year);

    // Signature block
    doc.setDrawColor(100, 116, 139);
    doc.setLineWidth(0.45);
    doc.line(78, 173, 144, 173);
    doc.setTextColor(17, 24, 39);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.text('Dirección Técnica / Master del Club', 111, 178.5, { align: 'center' });
    doc.setTextColor(107, 114, 128);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.text(clubName, 111, 183, { align: 'center' });

    // 10. Bottom Right: Security Verification Box + Real QR Code
    const boxX = 172;
    const boxY = 156;
    const boxW = 104;
    const boxH = 31;
    doc.setFillColor(248, 250, 252);
    doc.setDrawColor(212, 154, 42);
    doc.setLineWidth(0.45);
    doc.roundedRect(boxX, boxY, boxW, boxH, 2.5, 2.5, 'FD');

    if (qrDataUrl) {
        doc.addImage(qrDataUrl, 'PNG', boxX + 3.5, boxY + 3.5, 24, 24);
    }

    const textX = boxX + 31;
    doc.setTextColor(185, 28, 28);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.5);
    doc.text('AUTENTICIDAD VERIFICABLE', textX, boxY + 7.5);

    doc.setTextColor(17, 24, 39);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.text(`Folio: ${folio}`, textX, boxY + 13.5);

    doc.setTextColor(75, 85, 99);
    doc.setFont('courier', 'bold');
    doc.setFontSize(7.5);
    doc.text(`SHA-256: ${shaHash}`, textX, boxY + 19);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(6.5);
    doc.setTextColor(107, 114, 128);
    doc.text('Escanea el código QR para validar', textX, boxY + 24.5);
    doc.text('este certificado en línea.', textX, boxY + 28);

    const safeFileName = `Certificado_${displayStudent.replace(/\s+/g, '_')}_${beltName.replace(/[\/\s]+/g, '_')}.pdf`;
    doc.save(safeFileName);
}
