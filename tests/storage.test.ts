import { describe, expect, it } from 'vitest';
import {
  STORAGE_KEYS,
  clearAllAppKeys,
  readJson,
  removeKey,
  writeJson,
} from '../src/utils/storage';

describe('writeJson / readJson', () => {
  it('round-trips a JSON value', () => {
    const payload = { name: 'Sharma Household', size: 5 };
    expect(writeJson(STORAGE_KEYS.profile, payload)).toBe(true);
    expect(readJson(STORAGE_KEYS.profile, null)).toEqual(payload);
  });

  it('returns the fallback for missing keys', () => {
    expect(readJson(STORAGE_KEYS.chat, [])).toEqual([]);
    expect(readJson(STORAGE_KEYS.profile, null)).toBeNull();
  });

  it('returns the fallback for corrupt JSON instead of throwing', () => {
    localStorage.setItem(STORAGE_KEYS.impact, '{not valid json');
    expect(readJson(STORAGE_KEYS.impact, [])).toEqual([]);
  });

  it('returns parsed values as-is; callers are responsible for shape checks', () => {
    localStorage.setItem(STORAGE_KEYS.routine, '"a string, not an object"');
    expect(readJson(STORAGE_KEYS.routine, null)).toBe('a string, not an object');
  });

  it('stores JSON-serialisable undefined as a parse failure that falls back safely', () => {
    expect(writeJson(STORAGE_KEYS.chat, undefined)).toBe(true);
    expect(readJson<unknown>(STORAGE_KEYS.chat, 'fallback')).toBe('fallback');
  });
});

describe('removeKey', () => {
  it('removes a single key and reports success', () => {
    writeJson(STORAGE_KEYS.alerts, ['a']);
    expect(removeKey(STORAGE_KEYS.alerts)).toBe(true);
    expect(readJson(STORAGE_KEYS.alerts, null)).toBeNull();
  });

  it('succeeds silently for keys that were never present', () => {
    expect(removeKey(STORAGE_KEYS.indoor)).toBe(true);
  });
});

describe('clearAllAppKeys', () => {
  it('clears every BREATHE AI key and leaves foreign keys untouched', () => {
    writeJson(STORAGE_KEYS.profile, { a: 1 });
    writeJson(STORAGE_KEYS.chat, []);
    localStorage.setItem('some.other.app.key', 'keep me');

    const { cleared, failed } = clearAllAppKeys();

    expect(failed).toEqual([]);
    expect(cleared).toContain(STORAGE_KEYS.profile);
    expect(cleared).toContain(STORAGE_KEYS.chat);
    expect(readJson(STORAGE_KEYS.profile, null)).toBeNull();
    expect(localStorage.getItem('some.other.app.key')).toBe('keep me');
  });

  it('reports keys that could not be cleared without throwing', () => {
    const { cleared, failed } = clearAllAppKeys();
    expect(cleared.length + failed.length).toBe(Object.keys(STORAGE_KEYS).length);
  });
});
