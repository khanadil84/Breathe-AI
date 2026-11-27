export type TransportMode =
  | 'private-car'
  | 'two-wheeler'
  | 'public-transport'
  | 'carpool'
  | 'cycling-walking'
  | 'work-from-home';

export type CookingMethod = 'conventional-lpg' | 'improved-stove' | 'induction' | 'piped-gas' | 'firewood';

export interface HouseholdProfile {
  /** Display name of the primary household representative. */
  displayName: string;
  location: string;
  householdSize: number;
  childrenCount: number;
  elderlyCount: number;
  membersWithRespiratoryRisk: number;
  transportMode: TransportMode;
  cookingMethod: CookingMethod;
  hasAirPurifier: boolean;
  hasVentilationSchedule: boolean;
  outdoorExercisePreferredTime: 'morning' | 'evening' | 'both';
  receiveSmogAlerts: boolean;
}

export type ProfileUpdatePayload = Partial<HouseholdProfile>;
