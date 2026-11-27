import type { HouseholdProfile, TransportMode, CookingMethod } from '../types/profile';

/** Bounds shared by form validation and the mock assistant engine. */
export const PROFILE_LIMITS = {
  displayNameMax: 40,
  householdSizeMin: 1,
  householdSizeMax: 20,
  childrenMax: 15,
  elderlyMax: 15,
  respiratoryRiskMax: 20,
  messageMax: 400,
} as const;

const TRANSPORT_MODES: TransportMode[] = [
  'private-car',
  'two-wheeler',
  'public-transport',
  'carpool',
  'cycling-walking',
  'work-from-home',
];

const COOKING_METHODS: CookingMethod[] = [
  'conventional-lpg',
  'improved-stove',
  'induction',
  'piped-gas',
  'firewood',
];

/** Coerces unknown input into a finite number inside [min, max]. */
export function clamp(value: unknown, min: number, max: number, fallback: number): number {
  const parsed = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(parsed)) return fallback;
  return Math.min(max, Math.max(min, parsed));
}

/** Removes C0/C1 control characters (code points below 0x20 and 0x7F-0x9F). */
function stripControlCharacters(input: string): string {
  let output = '';
  for (const char of input) {
    const code = char.codePointAt(0) ?? 0;
    const isControl = code < 0x20 || (code >= 0x7f && code <= 0x9f);
    if (!isControl) output += char;
  }
  return output;
}

/**
 * Strips markup-like sequences and control characters from user input so the
 * string is always safe to render as text (never as HTML).
 */
export function sanitizeText(input: unknown, maxLength = 200): string {
  if (typeof input !== 'string') return '';
  return stripControlCharacters(input)
    .replace(/<[^>]*>/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLength);
}

export function isNonEmptyString(input: unknown, max = 200): boolean {
  return sanitizeText(input, max).length > 0;
}

export interface ValidationResult<T> {
  valid: boolean;
  errors: Record<string, string>;
  value?: T;
}

/**
 * Validates and normalises a household profile payload.
 * Never trusts the shape arriving from a form or from storage.
 */
export function validateHouseholdProfile(input: unknown): ValidationResult<HouseholdProfile> {
  if (typeof input !== 'object' || input === null) {
    return { valid: false, errors: { profile: 'Profile payload must be an object.' } };
  }

  const raw = input as Record<string, unknown>;
  const errors: Record<string, string> = {};

  const displayName = sanitizeText(raw.displayName, PROFILE_LIMITS.displayNameMax);
  if (!displayName) {
    errors.displayName = 'Please enter a name for the household contact.';
  }

  const location = sanitizeText(raw.location, 60);
  if (!location) errors.location = 'Please choose a location.';

  const householdSize = clamp(
    raw.householdSize,
    PROFILE_LIMITS.householdSizeMin,
    PROFILE_LIMITS.householdSizeMax,
    1,
  );
  if (raw.householdSize !== undefined && Number(raw.householdSize) !== householdSize) {
    errors.householdSize = `Household size must be between ${PROFILE_LIMITS.householdSizeMin} and ${PROFILE_LIMITS.householdSizeMax}.`;
  }

  const childrenCount = clamp(raw.childrenCount, 0, PROFILE_LIMITS.childrenMax, 0);
  if (raw.childrenCount !== undefined && Number(raw.childrenCount) !== childrenCount) {
    errors.childrenCount = `Children count must be between 0 and ${PROFILE_LIMITS.childrenMax}.`;
  }

  const elderlyCount = clamp(raw.elderlyCount, 0, PROFILE_LIMITS.elderlyMax, 0);
  if (raw.elderlyCount !== undefined && Number(raw.elderlyCount) !== elderlyCount) {
    errors.elderlyCount = `Elderly member count must be between 0 and ${PROFILE_LIMITS.elderlyMax}.`;
  }

  const respiratoryRisk = clamp(
    raw.membersWithRespiratoryRisk,
    0,
    PROFILE_LIMITS.respiratoryRiskMax,
    0,
  );
  if (
    raw.membersWithRespiratoryRisk !== undefined &&
    Number(raw.membersWithRespiratoryRisk) !== respiratoryRisk
  ) {
    errors.membersWithRespiratoryRisk = `At most ${PROFILE_LIMITS.respiratoryRiskMax} members can be flagged.`;
  }

  if (childrenCount + elderlyCount > householdSize) {
    errors.householdSize = 'Household size must include all children and elderly members.';
  }

  const transportMode = raw.transportMode as TransportMode;
  if (!TRANSPORT_MODES.includes(transportMode)) {
    errors.transportMode = 'Select a supported transport mode.';
  }

  const cookingMethod = raw.cookingMethod as CookingMethod;
  if (!COOKING_METHODS.includes(cookingMethod)) {
    errors.cookingMethod = 'Select a supported cooking method.';
  }

  const preferredTime = raw.outdoorExercisePreferredTime;
  if (preferredTime !== 'morning' && preferredTime !== 'evening' && preferredTime !== 'both') {
    errors.outdoorExercisePreferredTime = 'Choose morning, evening or both.';
  }

  if (Object.keys(errors).length > 0) {
    return { valid: false, errors };
  }

  return {
    valid: true,
    errors: {},
    value: {
      displayName,
      location,
      householdSize,
      childrenCount,
      elderlyCount,
      membersWithRespiratoryRisk: respiratoryRisk,
      transportMode,
      cookingMethod,
      hasAirPurifier: Boolean(raw.hasAirPurifier),
      hasVentilationSchedule: Boolean(raw.hasVentilationSchedule),
      outdoorExercisePreferredTime: preferredTime as HouseholdProfile['outdoorExercisePreferredTime'],
      receiveSmogAlerts: raw.receiveSmogAlerts !== false,
    },
  };
}

/** Guards chat input before it reaches the local assistant engine. */
export function validateAssistantQuery(input: unknown): {
  ok: boolean;
  value: string;
  error?: string;
} {
  const value = sanitizeText(input, PROFILE_LIMITS.messageMax + 1);
  if (!value) return { ok: false, value: '', error: 'Type a question before sending.' };
  if (value.length > PROFILE_LIMITS.messageMax) {
    return {
      ok: false,
      value: '',
      error: `Questions are limited to ${PROFILE_LIMITS.messageMax} characters.`,
    };
  }
  return { ok: true, value };
}
