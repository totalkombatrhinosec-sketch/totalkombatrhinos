import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import type { ClassGroup } from '../services/classes.service';
import type { ClassFilters } from '../pages/club/classes/components/ClassesFilterBar';

export type SchedulePdfMode = 'table' | 'weekly';

interface GenerateSchedulesPdfOptions {
    schedules: ClassGroup[];
    mode: SchedulePdfMode;
    clubName?: string;
    filters?: ClassFilters;
}

const WEEK_DAYS = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'] as const;

const COLORS = {
    obsidian: [17, 24, 39] as [number, number, number],
    crimson: [163, 22, 33] as [number, number, number],
    gold: [212, 175, 55] as [number, number, number],
    grayText: [75, 85, 99] as [number, number, number],
    mutedText: [107, 114, 128] as [number, number, number],
    border: [229, 231, 235] as [number, number, number],
    rowAlt: [249, 250, 251] as [number, number, number],
    white: [255, 255, 255] as [number, number, number],
};

const getStartMinutes = (cls: any): number => {
    const raw =
        cls?.scheduleTemplate?.startTime ??
        (Array.isArray(cls?.schedules) && cls.schedules.length > 0 ? cls.schedules[0]?.startTime : undefined);
    if (!raw) return Number.POSITIVE_INFINITY;
    const [h, m] = String(raw).slice(0, 5).split(':').map(Number);
    if (Number.isNaN(h) || Number.isNaN(m)) return Number.POSITIVE_INFINITY;
    return h * 60 + m;
};

const getEndMinutes = (cls: any): number => {
    const raw =
        cls?.scheduleTemplate?.endTime ??
        (Array.isArray(cls?.schedules) && cls.schedules.length > 0 ? cls.schedules[0]?.endTime : undefined);
    if (!raw) return Number.POSITIVE_INFINITY;
    const [h, m] = String(raw).slice(0, 5).split(':').map(Number);
    if (Number.isNaN(h) || Number.isNaN(m)) return Number.POSITIVE_INFINITY;
    return h * 60 + m;
};

const getTimeRange = (cls: any): string => {
    const tpl = cls?.scheduleTemplate;
    if (tpl?.startTime && tpl?.endTime) {
        return `${String(tpl.startTime).slice(0, 5)} - ${String(tpl.endTime).slice(0, 5)}`;
    }
    if (Array.isArray(cls?.schedules) && cls.schedules.length > 0) {
        const first = cls.schedules[0];
        if (first?.startTime && first?.endTime) {
            return `${String(first.startTime).slice(0, 5)} - ${String(first.endTime).slice(0, 5)}`;
        }
    }
    return 'Sin hora';
};

const getDaysList = (cls: any): string[] => {
    const tpl = cls?.scheduleTemplate;
    if (tpl) {
        if (Array.isArray(tpl.daysOfWeek)) return tpl.daysOfWeek.filter(Boolean);
        if (typeof tpl.daysOfWeek === 'string') {
            return tpl.daysOfWeek
                .split(',')
                .map((d: string) => d.trim())
                .filter(Boolean);
        }
        if (Array.isArray(tpl.days)) return tpl.days.filter(Boolean);
    }
    if (Array.isArray(cls?.schedules) && cls.schedules.length > 0) {
        return Array.from(new Set(cls.schedules.map((s: any) => s.dayOfWeek).filter(Boolean)));
    }
    return [];
};

const normalizeDay = (d: string) =>
    d
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .trim();

const sortSchedules = (schedules: ClassGroup[]): ClassGroup[] =>
    [...schedules].sort((a, b) => {
        const startDiff = getStartMinutes(a) - getStartMinutes(b);
        if (startDiff !== 0) return startDiff;
        const endDiff = getEndMinutes(a) - getEndMinutes(b);
        if (endDiff !== 0) return endDiff;
        return (a.name || '').localeCompare(b.name || '', 'es');
    });

const getLevelStyle = (level?: string): { text: [number, number, number]; fill: [number, number, number] } => {
    const l = (level || '').toLowerCase();
    if (l.includes('avanz')) return { text: [153, 27, 27], fill: [254, 242, 242] };
    if (l.includes('interm')) return { text: [146, 64, 14], fill: [255, 251, 235] };
    return { text: [55, 65, 81], fill: [243, 244, 246] };
};

const buildFiltersSummary = (filters?: ClassFilters): string => {
    if (!filters) return '';
    const parts: string[] = [];
    if (filters.search) parts.push(`Búsqueda: "${filters.search}"`);
    if (filters.day && filters.day !== 'Todos') parts.push(`Día: ${filters.day}`);
    if (filters.level && filters.level !== 'Todos') parts.push(`Nivel: ${filters.level}`);
    if (filters.instructor && filters.instructor !== 'Todos') parts.push(`Instructor: ${filters.instructor}`);
    return parts.join('  •  ');
};

export const generateSchedulesPdf = ({
    schedules,
    mode,
    clubName = 'Academia de Taekwondo',
    filters,
}: GenerateSchedulesPdfOptions): void => {
    const sorted = sortSchedules(schedules);
    const doc = new jsPDF({
        orientation: 'landscape',
        unit: 'mm',
        format: 'a4',
    });

    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    const marginX = 14;
    const totalCapacity = sorted.reduce((acc, s) => acc + Number(s.capacity || 0), 0);
    const totalEnrolled = sorted.reduce((acc, s) => acc + Number(s.enrolled || 0), 0);
    const generatedAt = format(new Date(), "d 'de' MMMM 'de' yyyy, HH:mm", { locale: es });
    const filtersSummary = buildFiltersSummary(filters);

    // Header Banner
    doc.setFillColor(...COLORS.obsidian);
    doc.rect(0, 0, pageWidth, 28, 'F');

    // Crimson left bar
    doc.setFillColor(...COLORS.crimson);
    doc.rect(0, 0, 5, 28, 'F');

    // Gold bottom accent line
    doc.setFillColor(...COLORS.gold);
    doc.rect(0, 28, pageWidth, 1.4, 'F');

    // Club Name & Title
    doc.setTextColor(...COLORS.white);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(17);
    doc.text(clubName.toUpperCase(), marginX, 13);

    doc.setTextColor(...COLORS.gold);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.text(
        mode === 'weekly' ? 'CARTELERA SEMANAL DE HORARIOS' : 'REPORTE DE HORARIOS DE ENTRENAMIENTO',
        marginX,
        20.5
    );

    // Right side metadata inside banner
    doc.setTextColor(209, 213, 219);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.text(`Generado: ${generatedAt}`, pageWidth - marginX, 12.5, { align: 'right' });

    doc.setTextColor(...COLORS.white);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.text(
        `${sorted.length} horarios  |  ${totalEnrolled} / ${totalCapacity} cupos`,
        pageWidth - marginX,
        20.5,
        { align: 'right' }
    );

    // Optional active filters line
    let startY = 36;
    if (filtersSummary) {
        doc.setFillColor(254, 249, 231);
        doc.setDrawColor(234, 210, 140);
        doc.roundedRect(marginX, 32, pageWidth - marginX * 2, 7.5, 1.5, 1.5, 'FD');
        doc.setTextColor(120, 82, 12);
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(8);
        doc.text(`Filtros aplicados: ${filtersSummary}`, marginX + 3, 36.8);
        startY = 44;
    }

    if (mode === 'table') {
        autoTable(doc, {
            startY,
            margin: { left: marginX, right: marginX, bottom: 16 },
            head: [['Hora', 'Horario / Grupo', 'Nivel', 'Días de entrenamiento', 'Instructor', 'Ubicación', 'Cupos']],
            body: sorted.map((s) => [
                getTimeRange(s),
                (s.name || '').toUpperCase(),
                s.level || '-',
                getDaysList(s).join(', ') || '-',
                s.instructorName || '-',
                s.location || 'Dojo Central',
                `${Number(s.enrolled || 0)} / ${Number(s.capacity || 0)}`,
            ]),
            theme: 'grid',
            headStyles: {
                fillColor: COLORS.crimson,
                textColor: COLORS.white,
                fontSize: 8.5,
                fontStyle: 'bold',
                halign: 'left',
                cellPadding: 3.5,
            },
            bodyStyles: {
                fontSize: 8.5,
                textColor: COLORS.grayText,
                cellPadding: 3.5,
                valign: 'middle',
                lineColor: COLORS.border,
                lineWidth: 0.25,
            },
            alternateRowStyles: {
                fillColor: COLORS.rowAlt,
            },
            columnStyles: {
                0: { cellWidth: 28, fontStyle: 'bold', textColor: COLORS.obsidian, halign: 'center' },
                1: { cellWidth: 56, fontStyle: 'bold', textColor: COLORS.obsidian },
                2: { cellWidth: 24, halign: 'center', fontStyle: 'bold' },
                3: { cellWidth: 52 },
                4: { cellWidth: 42 },
                5: { cellWidth: 42 },
                6: { cellWidth: 24, halign: 'center', fontStyle: 'bold' },
            },
            didParseCell: (data) => {
                if (data.section === 'body' && data.column.index === 2) {
                    const style = getLevelStyle(String(data.cell.raw || ''));
                    data.cell.styles.textColor = style.text;
                    data.cell.styles.fillColor = style.fill;
                }
            },
        });
    } else {
        // Weekly poster matrix grouped by unique time range (chronologically)
        const timeSlots = Array.from(new Set(sorted.map((s) => getTimeRange(s))));

        const bodyRows = timeSlots.map((slot) => {
            const slotClasses = sorted.filter((s) => getTimeRange(s) === slot);
            const row: string[] = [slot];
            WEEK_DAYS.forEach((day) => {
                const target = normalizeDay(day);
                const matches = slotClasses.filter((cls) =>
                    getDaysList(cls).some((d) => normalizeDay(d).startsWith(target.slice(0, 3)))
                );
                if (matches.length === 0) {
                    row.push('');
                } else {
                    row.push(
                        matches
                            .map((m) => {
                                const lines = [(m.name || '').toUpperCase()];
                                if (m.level) lines.push(`Nivel: ${m.level}`);
                                if (m.instructorName) lines.push(m.instructorName);
                                return lines.join('\n');
                            })
                            .join('\n\n')
                    );
                }
            });
            return row;
        });

        autoTable(doc, {
            startY,
            margin: { left: marginX, right: marginX, bottom: 16 },
            head: [['Hora', ...WEEK_DAYS]],
            body: bodyRows,
            theme: 'grid',
            headStyles: {
                fillColor: COLORS.obsidian,
                textColor: COLORS.white,
                fontSize: 9,
                fontStyle: 'bold',
                halign: 'center',
                cellPadding: 3.8,
            },
            bodyStyles: {
                fontSize: 7.8,
                textColor: COLORS.obsidian,
                cellPadding: 3.5,
                valign: 'top',
                lineColor: COLORS.border,
                lineWidth: 0.3,
                minCellHeight: 16,
            },
            columnStyles: {
                0: {
                    cellWidth: 27,
                    halign: 'center',
                    valign: 'middle',
                    fontStyle: 'bold',
                    fillColor: [248, 250, 252],
                    textColor: COLORS.crimson,
                },
            },
            didParseCell: (data) => {
                if (data.section === 'body' && data.column.index > 0) {
                    const text = String(data.cell.raw || '').trim();
                    if (!text) {
                        data.cell.styles.fillColor = [252, 252, 253];
                    } else if (text.toLowerCase().includes('avanzado')) {
                        data.cell.styles.fillColor = [254, 242, 242];
                    } else if (text.toLowerCase().includes('intermedio')) {
                        data.cell.styles.fillColor = [255, 251, 235];
                    } else {
                        data.cell.styles.fillColor = [243, 244, 246];
                    }
                }
            },
        });
    }

    // Footer on every page
    const pageCount = doc.getNumberOfPages();
    for (let i = 1; i <= pageCount; i++) {
        doc.setPage(i);
        doc.setDrawColor(...COLORS.border);
        doc.setLineWidth(0.3);
        doc.line(marginX, pageHeight - 10.5, pageWidth - marginX, pageHeight - 10.5);

        doc.setTextColor(...COLORS.mutedText);
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8);
        doc.text(`${clubName}  •  Documento oficial de horarios`, marginX, pageHeight - 6.2);
        doc.text(`Página ${i} de ${pageCount}`, pageWidth - marginX, pageHeight - 6.2, { align: 'right' });
    }

    // Open in print-ready tab, or fall back to direct download
    const fileSlug = format(new Date(), 'yyyy-MM-dd');
    const filename = mode === 'weekly' ? `horarios_semanal_${fileSlug}.pdf` : `horarios_club_${fileSlug}.pdf`;
    const blobUrl = doc.output('bloburl');
    const opened = window.open(blobUrl, '_blank', 'noopener,noreferrer');
    if (!opened) {
        doc.save(filename);
    }
};
