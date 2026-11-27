import { useCallback, useMemo, useState } from 'react';
import { readJson, writeJson, STORAGE_KEYS } from '../../utils/storage';
import { toDateKey } from '../../utils/date';

/** Date → completed task ids, with every value validated on read. */
type RoutineRecords = Record<string, string[]>;

function sanitizeRecords(raw: unknown): RoutineRecords {
  if (typeof raw !== 'object' || raw === null) return {};
  const records: RoutineRecords = {};
  for (const [dateKey, ids] of Object.entries(raw as Record<string, unknown>)) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(dateKey)) continue;
    if (Array.isArray(ids) && ids.every((id) => typeof id === 'string')) {
      records[dateKey] = ids as string[];
    }
  }
  return records;
}

export interface RoutineContextValue {
  records: RoutineRecords;
  completedFor: (dateKey?: string) => string[];
  toggleTask: (taskId: string, dateKey?: string) => void;
  setCompleted: (ids: string[], dateKey?: string) => void;
  resetDay: (dateKey?: string) => void;
}

export function useRoutineState(): RoutineContextValue {
  const [records, setRecords] = useState<RoutineRecords>(() =>
    sanitizeRecords(readJson<unknown>(STORAGE_KEYS.routine, {})),
  );

  const persist = useCallback((next: RoutineRecords) => {
    setRecords(next);
    writeJson(STORAGE_KEYS.routine, next);
  }, []);

  const completedFor = useCallback(
    (dateKey: string = toDateKey()) => records[dateKey] ?? [],
    [records],
  );

  const toggleTask = useCallback(
    (taskId: string, dateKey: string = toDateKey()) => {
      const current = records[dateKey] ?? [];
      const next = current.includes(taskId)
        ? current.filter((id) => id !== taskId)
        : [...current, taskId];
      persist({ ...records, [dateKey]: next });
    },
    [records, persist],
  );

  const setCompleted = useCallback(
    (ids: string[], dateKey: string = toDateKey()) => {
      persist({ ...records, [dateKey]: ids });
    },
    [records, persist],
  );

  const resetDay = useCallback(
    (dateKey: string = toDateKey()) => {
      const next = { ...records };
      delete next[dateKey];
      persist(next);
    },
    [records, persist],
  );

  return useMemo(
    () => ({ records, completedFor, toggleTask, setCompleted, resetDay }),
    [records, completedFor, toggleTask, setCompleted, resetDay],
  );
}
