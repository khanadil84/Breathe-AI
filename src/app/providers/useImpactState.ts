import { useCallback, useMemo, useState } from 'react';
import type { ImpactLogEntry } from '../../types/impact';
import { IMPACT_ACTIONS } from '../../data/mock/impactActions';
import { appendAction, appendCustom, buildSeedLog, computeTotals } from '../../services/impactService';
import { readJson, writeJson, STORAGE_KEYS } from '../../utils/storage';
import { toDateKey } from '../../utils/date';

function sanitizeLog(raw: unknown): ImpactLogEntry[] {
  if (!Array.isArray(raw)) return [];
  return raw.filter((entry): entry is ImpactLogEntry => {
    if (typeof entry !== 'object' || entry === null) return false;
    const record = entry as Record<string, unknown>;
    return (
      typeof record.dateKey === 'string' &&
      /^\d{4}-\d{2}-\d{2}$/.test(record.dateKey) &&
      typeof record.actionsCompleted === 'number' &&
      typeof record.kgCo2Avoided === 'number' &&
      typeof record.kwhSaved === 'number' &&
      typeof record.tripsAvoided === 'number'
    );
  });
}

function loadInitialLog(): ImpactLogEntry[] {
  const stored = sanitizeLog(readJson<unknown>(STORAGE_KEYS.impact, []));
  return stored.length > 0 ? stored : buildSeedLog();
}

export interface ImpactContextValue {
  log: ImpactLogEntry[];
  totals: ReturnType<typeof computeTotals>;
  /** True while the 30-day series is still the untouched DEMO seed. */
  isSeededData: boolean;
  /** Returns false when the action id is unknown. */
  logAction: (actionId: string) => boolean;
  /** Records a free-form what-if estimate against today. */
  logCustom: (payload: { kgCo2Avoided: number; kwhSaved: number; tripsAvoided: number }) => void;
  resetImpact: () => void;
}

export function useImpactState(): ImpactContextValue {
  const [log, setLog] = useState<ImpactLogEntry[]>(loadInitialLog);
  const [isSeededData, setIsSeededData] = useState(
    () => sanitizeLog(readJson<unknown>(STORAGE_KEYS.impact, [])).length === 0,
  );

  const logAction = useCallback(
    (actionId: string): boolean => {
      const action = IMPACT_ACTIONS.find((entry) => entry.id === actionId);
      if (!action) return false;

      const next = appendAction(log, action, toDateKey());
      setLog(next);
      setIsSeededData(false);
      writeJson(STORAGE_KEYS.impact, next);
      return true;
    },
    [log],
  );

  const logCustom = useCallback(
    (payload: { kgCo2Avoided: number; kwhSaved: number; tripsAvoided: number }) => {
      const next = appendCustom(log, payload, toDateKey());
      setLog(next);
      setIsSeededData(false);
      writeJson(STORAGE_KEYS.impact, next);
    },
    [log],
  );

  const resetImpact = useCallback(() => {
    const seed = buildSeedLog();
    setLog(seed);
    setIsSeededData(true);
    writeJson(STORAGE_KEYS.impact, []);
  }, []);

  const totals = useMemo(() => computeTotals(log), [log]);

  return { log, totals, isSeededData, logAction, logCustom, resetImpact };
}
