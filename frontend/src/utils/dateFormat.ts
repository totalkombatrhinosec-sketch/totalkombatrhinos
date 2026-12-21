import { format, parseISO } from 'date-fns';
import { es } from 'date-fns/locale';

/**
 * Safely formats a date string or Date object without ever throwing on invalid inputs.
 */
export function formatSafeDate(
    value: string | Date | null | undefined,
    pattern: string = 'dd MMM yyyy',
    fallback: string = '—'
): string {
    if (!value) return fallback;
    try {
        const d = typeof value === 'string'
            ? (value.includes('T') || /^\d{4}-\d{2}-\d{2}$/.test(value) ? parseISO(value) : new Date(value))
            : new Date(value);
        if (Number.isNaN(d.getTime())) return fallback;
        return format(d, pattern, { locale: es });
    } catch {
        return fallback;
    }
}
