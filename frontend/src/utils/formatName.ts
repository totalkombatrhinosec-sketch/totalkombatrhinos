const PERSON_NAME_KEYS = new Set(['firstName', 'lastName', 'studentName', 'fullName']);

/**
 * Formats a person's name or surname in Title Case (first letter of each word uppercase).
 */
export const formatPersonName = (value?: string | null): string => {
    if (!value) return '';
    return value
        .trim()
        .replace(/\s+/g, ' ')
        .toLowerCase()
        .replace(/(^|\s)\S/g, (char) => char.toUpperCase());
};

/**
 * Recursively normalizes person name fields in API JSON payloads.
 */
export const normalizePersonNamesInPayload = <T>(input: T): T => {
    if (input === null || input === undefined || typeof input !== 'object') {
        return input;
    }

    if (
        input instanceof Blob ||
        input instanceof ArrayBuffer ||
        input instanceof Date ||
        ArrayBuffer.isView(input)
    ) {
        return input;
    }

    if (Array.isArray(input)) {
        for (let i = 0; i < input.length; i++) {
            input[i] = normalizePersonNamesInPayload(input[i]);
        }
        return input;
    }

    const record = input as Record<string, unknown>;
    for (const key of Object.keys(record)) {
        const val = record[key];
        if (typeof val === 'string' && PERSON_NAME_KEYS.has(key)) {
            record[key] = formatPersonName(val);
        } else if (val && typeof val === 'object') {
            normalizePersonNamesInPayload(val);
        }
    }

    return input;
};
