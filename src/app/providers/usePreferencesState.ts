import { useCallback, useState } from 'react';
import type { AppPreferences } from '../../types/preferences';
import { DEFAULT_PREFERENCES } from '../../data/mock/profileDefaults';
import { readJson, writeJson, STORAGE_KEYS } from '../../utils/storage';

export type PreferenceKey = keyof AppPreferences;

function sanitizePreferences(raw: unknown): AppPreferences {
  if (typeof raw !== 'object' || raw === null) return DEFAULT_PREFERENCES;
  const record = raw as Record<string, unknown>;
  const next: AppPreferences = { ...DEFAULT_PREFERENCES };

  for (const key of Object.keys(DEFAULT_PREFERENCES) as PreferenceKey[]) {
    const value = record[key];
    if (key === 'version') {
      if (typeof value === 'number') next.version = value;
      continue;
    }
    if (typeof value === 'boolean') next[key] = value;
  }
  return next;
}

export interface PreferencesContextValue {
  preferences: AppPreferences;
  setPreference: <K extends PreferenceKey>(key: K, value: AppPreferences[K]) => void;
  resetPreferences: () => void;
}

export function usePreferencesState(): PreferencesContextValue {
  const [preferences, setPreferences] = useState<AppPreferences>(() =>
    sanitizePreferences(readJson<unknown>(STORAGE_KEYS.preferences, null)),
  );

  const setPreference = useCallback(<K extends PreferenceKey>(key: K, value: AppPreferences[K]) => {
    setPreferences((current) => {
      const next = { ...current, [key]: value };
      writeJson(STORAGE_KEYS.preferences, next);
      return next;
    });
  }, []);

  const resetPreferences = useCallback(() => {
    setPreferences(DEFAULT_PREFERENCES);
    writeJson(STORAGE_KEYS.preferences, DEFAULT_PREFERENCES);
  }, []);

  return { preferences, setPreference, resetPreferences };
}
