import type { HouseholdProfile } from '../../types/profile';
import type { AppPreferences } from '../../types/preferences';

/** Delhi is the default demonstration location. */
export const SUPPORTED_LOCATIONS = [
  'New Delhi, India',
  'Noida, India',
  'Gurugram, India',
  'Ghaziabad, India',
  'Faridabad, India',
  'Mumbai, India',
  'Bengaluru, India',
  'Kolkata, India',
  'Chennai, India',
  'Lucknow, India',
] as const;

export const DEFAULT_PROFILE: HouseholdProfile = {
  displayName: 'Sharma Household',
  location: 'New Delhi, India',
  householdSize: 5,
  childrenCount: 2,
  elderlyCount: 1,
  membersWithRespiratoryRisk: 1,
  transportMode: 'private-car',
  cookingMethod: 'conventional-lpg',
  hasAirPurifier: true,
  hasVentilationSchedule: true,
  outdoorExercisePreferredTime: 'evening',
  receiveSmogAlerts: true,
};

/** Conservative defaults — all demo notifications start enabled. */
export const DEFAULT_PREFERENCES: AppPreferences = {
  version: 1,
  showDemoLabels: true,
  enableAnimations: true,
  simulateDataErrors: false,
  severeSmogAlerts: true,
  routineReminders: true,
  communityUpdates: true,
  weeklyDigest: true,
};

export const TRANSPORT_LABELS: Record<HouseholdProfile['transportMode'], string> = {
  'private-car': 'Private car',
  'two-wheeler': 'Two-wheeler',
  'public-transport': 'Public transport',
  carpool: 'Carpool',
  'cycling-walking': 'Cycling / walking',
  'work-from-home': 'Work from home',
};

export const COOKING_LABELS: Record<HouseholdProfile['cookingMethod'], string> = {
  'conventional-lpg': 'Conventional LPG',
  'improved-stove': 'Improved biomass stove',
  induction: 'Induction cooktop',
  'piped-gas': 'Piped natural gas',
  firewood: 'Firewood chulha',
};
