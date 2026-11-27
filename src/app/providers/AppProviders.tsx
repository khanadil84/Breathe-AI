// Context accessor hooks intentionally live beside their provider so callers
// import one stable module; this is the standard exception to fast-refresh.
/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, type ReactNode } from 'react';
import { useProfileState } from './useProfileState';
import { usePreferencesState } from './usePreferencesState';
import { useRoutineState } from './useRoutineState';
import { useAlertState } from './useAlertState';
import { useCommunityState } from './useCommunityState';
import { useImpactState } from './useImpactState';

/* ------------------------------------------------------------------ */
/* Context definitions — one per persisted domain (SoC friendly)        */
/* ------------------------------------------------------------------ */

interface ProfileApi {
  profile: ReturnType<typeof useProfileState>['profile'];
  updateProfile: ReturnType<typeof useProfileState>['updateProfile'];
  resetProfile: ReturnType<typeof useProfileState>['resetProfile'];
  storageAvailable: boolean;
}
const ProfileContext = createContext<ProfileApi | null>(null);

interface PreferencesApi {
  preferences: ReturnType<typeof usePreferencesState>['preferences'];
  setPreference: ReturnType<typeof usePreferencesState>['setPreference'];
  resetPreferences: ReturnType<typeof usePreferencesState>['resetPreferences'];
}
const PreferencesContext = createContext<PreferencesApi | null>(null);

const RoutineContext = createContext<ReturnType<typeof useRoutineState> | null>(null);
const AlertContext = createContext<ReturnType<typeof useAlertState> | null>(null);
const CommunityContext = createContext<ReturnType<typeof useCommunityState> | null>(null);
const ImpactContext = createContext<ReturnType<typeof useImpactState> | null>(null);

/* ------------------------------------------------------------------ */
/* Provider composition                                                 */
/* ------------------------------------------------------------------ */

/**
 * Mounts every persisted demo-state domain.
 * Order matters: alerts depend on the household profile.
 */
export function AppProviders({ children }: { children: ReactNode }) {
  const profileApi = useProfileState();
  const preferencesApi = usePreferencesState();
  const alertApi = useAlertState(profileApi.profile);
  const routineApi = useRoutineState();
  const communityApi = useCommunityState();
  const impactApi = useImpactState();

  return (
    <ProfileContext.Provider value={profileApi}>
      <PreferencesContext.Provider value={preferencesApi}>
        <AlertContext.Provider value={alertApi}>
          <RoutineContext.Provider value={routineApi}>
            <CommunityContext.Provider value={communityApi}>
              <ImpactContext.Provider value={impactApi}>{children}</ImpactContext.Provider>
            </CommunityContext.Provider>
          </RoutineContext.Provider>
        </AlertContext.Provider>
      </PreferencesContext.Provider>
    </ProfileContext.Provider>
  );
}

/* ------------------------------------------------------------------ */
/* Safe accessors — throw early when a provider is missing              */
/* ------------------------------------------------------------------ */

function useContextOrThrow<T>(context: React.Context<T | null>, name: string): T {
  const value = useContext(context);
  if (value === null) {
    throw new Error(`use${name} must be used inside <AppProviders>.`);
  }
  return value;
}

export function useProfile(): ProfileApi {
  return useContextOrThrow(ProfileContext, 'Profile');
}

export function usePreferences(): PreferencesApi {
  return useContextOrThrow(PreferencesContext, 'Preferences');
}

export function useRoutine(): ReturnType<typeof useRoutineState> {
  return useContextOrThrow(RoutineContext, 'Routine');
}

export function useAlerts(): ReturnType<typeof useAlertState> {
  return useContextOrThrow(AlertContext, 'Alerts');
}

export function useCommunity(): ReturnType<typeof useCommunityState> {
  return useContextOrThrow(CommunityContext, 'Community');
}

export function useImpact(): ReturnType<typeof useImpactState> {
  return useContextOrThrow(ImpactContext, 'Impact');
}
