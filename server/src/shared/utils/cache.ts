/** Isolated cache interface so in-memory caching can be swapped for Redis without touching callers. */
export interface CacheStore {
  get<T>(key: string): T | null;
  set<T>(key: string, value: T, ttlMs?: number): void;
  invalidatePrefix(prefix: string): void;
  clear(): void;
}

interface CacheEntry {
  value: unknown;
  expiresAt: number;
}

class MemoryCacheStore implements CacheStore {
  private readonly store = new Map<string, CacheEntry>();

  get<T>(key: string): T | null {
    const entry = this.store.get(key);
    if (!entry) return null;
    if (Date.now() > entry.expiresAt) {
      this.store.delete(key);
      return null;
    }
    return entry.value as T;
  }

  set<T>(key: string, value: T, ttlMs = 60_000): void {
    this.store.set(key, { value, expiresAt: Date.now() + ttlMs });
  }

  invalidatePrefix(prefix: string): void {
    for (const key of this.store.keys()) {
      if (key.startsWith(prefix)) {
        this.store.delete(key);
      }
    }
  }

  clear(): void {
    this.store.clear();
  }
}

export const cacheStore: CacheStore = new MemoryCacheStore();

/** Namespaced per-user cache key so private user data is never shared across users. */
export function userCacheKey(userId: string, scope: string, suffix = ''): string {
  return `user:${userId}:${scope}${suffix ? `:${suffix}` : ''}`;
}
