interface CacheEntry<T> {
    data: T;
    expiresAt: number;
}

const cacheStore = new Map<string, CacheEntry<unknown>>();
const inflightRequests = new Map<string, Promise<unknown>>();

/**
 * Fetches and caches async data in memory with TTL and in-flight request deduplication.
 */
export async function cachedFetch<T>(
    key: string,
    fetcher: () => Promise<T>,
    ttlMs: number = 30_000,
    force: boolean = false
): Promise<T> {
    if (!force) {
        const cached = cacheStore.get(key) as CacheEntry<T> | undefined;
        if (cached && cached.expiresAt > Date.now()) {
            return cached.data;
        }
    }

    const existing = inflightRequests.get(key) as Promise<T> | undefined;
    if (existing) {
        return existing;
    }

    const request = fetcher()
        .then((data) => {
            cacheStore.set(key, {
                data,
                expiresAt: Date.now() + ttlMs,
            });
            return data;
        })
        .finally(() => {
            inflightRequests.delete(key);
        });

    inflightRequests.set(key, request);
    return request;
}

/**
 * Invalidates cached entries matching a prefix, or clears the entire cache when omitted.
 */
export function invalidateCache(prefix?: string): void {
    if (!prefix) {
        cacheStore.clear();
        return;
    }
    for (const key of cacheStore.keys()) {
        if (key.startsWith(prefix)) {
            cacheStore.delete(key);
        }
    }
}
