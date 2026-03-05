interface CacheEntry<T> {
  value: T;
  expiresAt: number;
}

export class CacheService {
  private store = new Map<string, CacheEntry<unknown>>();
  private defaultTtl: number;

  constructor(defaultTtlMs: number = 5 * 60 * 1000) {
    this.defaultTtl = defaultTtlMs;
  }

  get<T>(key: string): T | null {
    const entry = this.store.get(key);
    if (!entry) return null;
    if (Date.now() > entry.expiresAt) {
      this.store.delete(key);
      return null;
    }
    return entry.value as T;
  }

  set<T>(key: string, value: T, ttlMs?: number): void {
    this.store.set(key, {
      value,
      expiresAt: Date.now() + (ttlMs ?? this.defaultTtl),
    });
  }

  delete(key: string): void {
    this.store.delete(key);
  }

  has(key: string): boolean {
    return this.get(key) !== null;
  }

  keys(prefix?: string): string[] {
    const allKeys: string[] = [];
    for (const key of this.store.keys()) {
      const entry = this.store.get(key)!;
      if (Date.now() > entry.expiresAt) {
        this.store.delete(key);
        continue;
      }
      if (!prefix || key.startsWith(prefix)) {
        allKeys.push(key);
      }
    }
    return allKeys;
  }
}

export const cache = new CacheService();
