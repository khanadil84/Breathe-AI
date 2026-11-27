import { useCallback, useState } from 'react';
import type { HouseholdProfile, ProfileUpdatePayload } from '../../types/profile';
import { DEFAULT_PROFILE } from '../../data/mock/profileDefaults';
import { isStorageAvailable, readJson, writeJson, STORAGE_KEYS } from '../../utils/storage';
import { validateHouseholdProfile } from '../../utils/validation';

export interface ProfileContextValue {
  profile: HouseholdProfile;
  /** Validates, sanitises and persists an update; returns field errors. */
  updateProfile: (payload: ProfileUpdatePayload) => { ok: boolean; errors: Record<string, string> };
  resetProfile: () => void;
  storageAvailable: boolean;
}

function loadProfile(): HouseholdProfile {
  const stored = readJson<unknown>(STORAGE_KEYS.profile, null);
  const result = validateHouseholdProfile(stored);
  if (result.valid && result.value) return result.value;
  if (stored !== null) {
    console.warn('[profile] Stored profile failed validation; restored defaults.');
  }
  return DEFAULT_PROFILE;
}

export function useProfileState(): ProfileContextValue {
  const [profile, setProfile] = useState<HouseholdProfile>(loadProfile);
  const [storageAvailable] = useState(() => isStorageAvailable());

  const updateProfile = useCallback(
    (payload: ProfileUpdatePayload) => {
      const result = validateHouseholdProfile({ ...profile, ...payload });
      if (!result.valid || !result.value) {
        return { ok: false, errors: result.errors };
      }
      setProfile(result.value);
      writeJson(STORAGE_KEYS.profile, result.value);
      return { ok: true, errors: {} };
    },
    [profile],
  );

  const resetProfile = useCallback(() => {
    setProfile(DEFAULT_PROFILE);
    writeJson(STORAGE_KEYS.profile, DEFAULT_PROFILE);
  }, []);

  return { profile, updateProfile, resetProfile, storageAvailable };
}
