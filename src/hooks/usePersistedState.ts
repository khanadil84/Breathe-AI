import { useCallback, useState } from 'react';
import { readJson, writeJson, type StorageKey } from '../utils/storage';

/**
 * Local persisted state for page-scoped settings.
 * Values are re-validated through the supplied sanitizer on every read, so
 * corrupted or hand-edited storage never reaches the UI unvalidated.
 */
export function usePersistedState<T>(
  key: StorageKey,
  fallback: T,
  sanitize: (raw: unknown) => T,
): [T, (next: T | ((previous: T) => T)) => void] {
  const [value, setValue] = useState<T>(() => sanitize(readJson<unknown>(key, fallback)));

  const update = useCallback(
    (next: T | ((previous: T) => T)) => {
      setValue((previous) => {
        const resolved =
          typeof next === 'function' ? (next as (previous: T) => T)(previous) : next;
        const safe = sanitize(resolved);
        writeJson(key, safe);
        return safe;
      });
    },
    [key, sanitize],
  );

  return [value, update];
}
