import { useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';

/**
 * Syncs an active tab state with the `?tab=` URL query parameter so
 * browser refreshes preserve the currently selected tab.
 */
export function useUrlTab<T extends string>(
    defaultTab: T,
    validTabs?: readonly T[]
): [T, (tab: T) => void] {
    const [searchParams, setSearchParams] = useSearchParams();
    const rawTab = searchParams.get('tab');

    const isValid =
        rawTab !== null &&
        (!validTabs || (validTabs as readonly string[]).includes(rawTab));

    const activeTab = (isValid ? rawTab : defaultTab) as T;

    const setActiveTab = useCallback(
        (tab: T) => {
            setSearchParams(
                (prev) => {
                    const next = new URLSearchParams(prev);
                    next.set('tab', tab);
                    return next;
                },
                { replace: true }
            );
        },
        [setSearchParams]
    );

    return [activeTab, setActiveTab];
}
