import { useCallback, useMemo, useState } from 'react';
import type { AlertMessage } from '../../types/alerts';
import type { HouseholdProfile } from '../../types/profile';
import { buildAlerts, unreadCount } from '../../services/alertService';
import { CURRENT_CONDITIONS } from '../../data/mock/aqi';
import { readJson, writeJson, STORAGE_KEYS } from '../../utils/storage';

function sanitizeReadIds(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  return raw.filter((id): id is string => typeof id === 'string').slice(0, 200);
}

export interface AlertContextValue {
  alerts: AlertMessage[];
  readIds: string[];
  unread: number;
  markRead: (id: string) => void;
  markAllRead: () => void;
  markUnread: (id: string) => void;
}

/**
 * Owns the alert feed and read-state.
 * The feed is rebuilt whenever the household profile changes so contextual
 * alerts (no purifier, children, cooking method) stay accurate.
 */
export function useAlertState(profile: HouseholdProfile): AlertContextValue {
  const [readIds, setReadIds] = useState<string[]>(() =>
    sanitizeReadIds(readJson<unknown>(STORAGE_KEYS.alerts, [])),
  );

  const alerts = useMemo(
    () => buildAlerts(profile, CURRENT_CONDITIONS.aqi),
    [profile],
  );

  const persist = useCallback((next: string[]) => {
    setReadIds(next);
    writeJson(STORAGE_KEYS.alerts, next);
  }, []);

  const markRead = useCallback(
    (id: string) => {
      if (readIds.includes(id)) return;
      persist([...readIds, id]);
    },
    [readIds, persist],
  );

  const markUnread = useCallback(
    (id: string) => {
      persist(readIds.filter((readId) => readId !== id));
    },
    [readIds, persist],
  );

  const markAllRead = useCallback(() => {
    persist(alerts.map((alert) => alert.id));
  }, [alerts, persist]);

  return {
    alerts,
    readIds,
    unread: unreadCount(alerts, readIds),
    markRead,
    markAllRead,
    markUnread,
  };
}
