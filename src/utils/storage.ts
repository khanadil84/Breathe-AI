/**
 * Safe localStorage abstraction.
 *
 * Every read/write is guarded because localStorage throws in private
 * browsing modes, when quota is exceeded or when storage is disabled.
 * The application must keep working with in-memory fallbacks.
 */

export const STORAGE_KEYS = {
  profile: 'breathe.ai.profile.v1',
  preferences: 'breathe.ai.preferences.v1',
  routine: 'breathe.ai.routine.v1',
  alerts: 'breathe.ai.alerts.v1',
  community: 'breathe.ai.community.v1',
  impact: 'breathe.ai.impact.v1',
  chat: 'breathe.ai.chat.v1',
  indoor: 'breathe.ai.indoor.v1',
} as const;

export type StorageKey = (typeof STORAGE_KEYS)[keyof typeof STORAGE_KEYS];

const memoryFallback = new Map<string, string>();
let storageProbe: boolean | null = null;

/** Probes once whether persistent storage is usable in this session. */
export function isStorageAvailable(): boolean {
  if (storageProbe !== null) return storageProbe;
  try {
    const probeKey = 'breathe.ai.probe';
    window.localStorage.setItem(probeKey, '1');
    window.localStorage.removeItem(probeKey);
    storageProbe = true;
  } catch {
    storageProbe = false;
  }
  return storageProbe;
}

/**
 * Reads and JSON-parses a stored value.
 * Corrupted payloads fall back to the provided default instead of crashing.
 */
export function readJson<T>(key: StorageKey, fallback: T): T {
  try {
    if (!isStorageAvailable()) {
      const cached = memoryFallback.get(key);
      return cached ? (JSON.parse(cached) as T) : fallback;
    }
    const raw = window.localStorage.getItem(key);
    if (raw === null) return fallback;
    return JSON.parse(raw) as T;
  } catch (error) {
    console.warn(`[storage] Failed to read "${key}", using fallback.`, error);
    return fallback;
  }
}

/** Persists a JSON value. Returns false when writing was not possible. */
export function writeJson(key: StorageKey, value: unknown): boolean {
  try {
    const payload = JSON.stringify(value);
    if (!isStorageAvailable()) {
      memoryFallback.set(key, payload);
      return false;
    }
    window.localStorage.setItem(key, payload);
    return true;
  } catch (error) {
    console.warn(`[storage] Failed to write "${key}".`, error);
    try {
      memoryFallback.set(key, JSON.stringify(value));
    } catch {
      /* memory fallback exhausted — nothing else we can do safely */
    }
    return false;
  }
}

/** Removes a single key without throwing. */
export function removeKey(key: StorageKey): boolean {
  try {
    memoryFallback.delete(key);
    if (isStorageAvailable()) {
      window.localStorage.removeItem(key);
    }
    return true;
  } catch (error) {
    console.warn(`[storage] Failed to remove "${key}".`, error);
    return false;
  }
}

/** Clears every BREATHE AI key (used by the "Reset demo" action). */
export function clearAllAppKeys(): { cleared: string[]; failed: string[] } {
  const cleared: string[] = [];
  const failed: string[] = [];
  for (const key of Object.values(STORAGE_KEYS)) {
    if (removeKey(key)) cleared.push(key);
    else failed.push(key);
  }
  return { cleared, failed };
}
