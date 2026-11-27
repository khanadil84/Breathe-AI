import { describe, expect, it } from 'vitest';
import { DEFAULT_PROFILE } from '../src/data/mock/profileDefaults';
import {
  PROFILE_LIMITS,
  clamp,
  sanitizeText,
  validateAssistantQuery,
  validateHouseholdProfile,
} from '../src/utils/validation';

describe('clamp', () => {
  it('bounds numeric input', () => {
    expect(clamp(5, 0, 10, 0)).toBe(5);
    expect(clamp(-3, 0, 10, 0)).toBe(0);
    expect(clamp(99, 0, 10, 0)).toBe(10);
  });

  it('coerces numeric strings and falls back on garbage', () => {
    expect(clamp('7', 0, 10, 0)).toBe(7);
    expect(clamp('abc', 0, 10, 4)).toBe(4);
    expect(clamp(Number.NaN, 0, 10, 4)).toBe(4);
  });
});

describe('sanitizeText', () => {
  it('strips markup so output is safe to render as text', () => {
    expect(sanitizeText('<script>alert(1)</script>hello')).toBe('alert(1)hello');
    expect(sanitizeText('<b>bold</b>')).toBe('bold');
  });

  it('removes control characters and collapses whitespace', () => {
    const raw = `a${String.fromCharCode(1)}b${String.fromCharCode(7)}  c`;
    expect(sanitizeText(raw)).toBe('ab c');
  });

  it('truncates to the requested length', () => {
    expect(sanitizeText('x'.repeat(500), 10)).toHaveLength(10);
  });

  it('returns an empty string for non-string input', () => {
    expect(sanitizeText(null)).toBe('');
    expect(sanitizeText(undefined)).toBe('');
    expect(sanitizeText(42)).toBe('');
  });
});

describe('validateAssistantQuery', () => {
  it('accepts a normal question', () => {
    const result = validateAssistantQuery('How bad is the smog today?');
    expect(result.ok).toBe(true);
    expect(result.value).toBe('How bad is the smog today?');
  });

  it('rejects empty or whitespace-only questions', () => {
    expect(validateAssistantQuery('').ok).toBe(false);
    expect(validateAssistantQuery('   ').ok).toBe(false);
    expect(validateAssistantQuery(null).error).toContain('before sending');
  });

  it('rejects questions above the character limit', () => {
    const long = 'a'.repeat(PROFILE_LIMITS.messageMax + 1);
    const result = validateAssistantQuery(long);
    expect(result.ok).toBe(false);
    expect(result.error).toContain(String(PROFILE_LIMITS.messageMax));
  });
});

describe('validateHouseholdProfile', () => {
  it('accepts the demo default profile unchanged', () => {
    const result = validateHouseholdProfile(DEFAULT_PROFILE);
    expect(result.valid).toBe(true);
    expect(result.errors).toEqual({});
    expect(result.value).toEqual(DEFAULT_PROFILE);
  });

  it('rejects non-object payloads', () => {
    expect(validateHouseholdProfile(null).valid).toBe(false);
    expect(validateHouseholdProfile('profile').valid).toBe(false);
    expect(validateHouseholdProfile(undefined).errors.profile).toBeTruthy();
  });

  it('requires a display name and location', () => {
    const result = validateHouseholdProfile({ ...DEFAULT_PROFILE, displayName: '   ' });
    expect(result.valid).toBe(false);
    expect(result.errors.displayName).toBeTruthy();
  });

  it('rejects household sizes that cannot hold children and elderly members', () => {
    const result = validateHouseholdProfile({
      ...DEFAULT_PROFILE,
      householdSize: 2,
      childrenCount: 2,
      elderlyCount: 1,
    });
    expect(result.valid).toBe(false);
    expect(result.errors.householdSize).toContain('include all children');
  });

  it('rejects out-of-range numeric fields', () => {
    const result = validateHouseholdProfile({ ...DEFAULT_PROFILE, householdSize: 99 });
    expect(result.valid).toBe(false);
    expect(result.errors.householdSize).toBeTruthy();
  });

  it('rejects unsupported transport and cooking values', () => {
    const result = validateHouseholdProfile({
      ...DEFAULT_PROFILE,
      transportMode: 'teleport',
      cookingMethod: 'microwave-only',
    });
    expect(result.valid).toBe(false);
    expect(result.errors.transportMode).toBeTruthy();
    expect(result.errors.cookingMethod).toBeTruthy();
  });

  it('rejects an invalid exercise preference', () => {
    const result = validateHouseholdProfile({
      ...DEFAULT_PROFILE,
      outdoorExercisePreferredTime: 'midnight',
    });
    expect(result.valid).toBe(false);
    expect(result.errors.outdoorExercisePreferredTime).toBeTruthy();
  });

  it('normalises flags and defaults receiveSmogAlerts to true', () => {
    const result = validateHouseholdProfile({
      ...DEFAULT_PROFILE,
      hasAirPurifier: 0,
      receiveSmogAlerts: undefined,
    });
    expect(result.valid).toBe(true);
    expect(result.value?.hasAirPurifier).toBe(false);
    expect(result.value?.receiveSmogAlerts).toBe(true);
  });
});
