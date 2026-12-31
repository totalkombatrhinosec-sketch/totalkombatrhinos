export const NO_EMAIL_DOMAIN = '@sin-correo.local';

export const formatBeltName = (name?: string | null): string => {
    if (!name) return '';
    return name
        .trim()
        .toLowerCase()
        .replace(/(^|[\s/-])(\p{L})/gu, (_, sep: string, ch: string) => sep + ch.toUpperCase());
};

export const isPlaceholderEmail = (email?: string | null): boolean =>
    Boolean(email && email.toLowerCase().endsWith(NO_EMAIL_DOMAIN));

export const formatDisplayEmail = (email?: string | null): string =>
    !email || isPlaceholderEmail(email) ? 'Sin correo' : email;

/**
 * Normalizes user input to local Ecuador phone digits (max 10, e.g. 0997985449).
 */
export const sanitizeLocalPhone = (raw?: string | null): string => {
    if (!raw) return '';
    let digits = raw.replace(/\D/g, '');
    if (digits.startsWith('593') && digits.length >= 11) {
        digits = '0' + digits.slice(3);
    }
    return digits.slice(0, 10);
};

/**
 * Converts a local/international Ecuador phone into a wa.me-compatible number (e.g. 593997985449).
 */
export const toEcuadorWhatsAppNumber = (phone?: string | null): string => {
    if (!phone) return '';
    let digits = phone.replace(/\D/g, '');
    if (!digits) return '';
    if (digits.startsWith('593')) {
        const rest = digits.slice(3).replace(/^0+/, '');
        return rest ? `593${rest}` : '';
    }
    if (digits.startsWith('0')) {
        digits = digits.slice(1);
    }
    return `593${digits}`;
};
