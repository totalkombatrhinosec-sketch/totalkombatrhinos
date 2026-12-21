import { useEffect, useState } from 'react';

/**
 * Delays updating the returned value until `delayMs` has elapsed
 * without further changes, preventing excessive API requests while typing.
 */
export function useDebounce<T>(value: T, delayMs: number = 300): T {
    const [debouncedValue, setDebouncedValue] = useState<T>(value);

    useEffect(() => {
        const timer = setTimeout(() => setDebouncedValue(value), delayMs);
        return () => clearTimeout(timer);
    }, [value, delayMs]);

    return debouncedValue;
}
