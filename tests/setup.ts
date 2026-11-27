import { beforeEach } from 'vitest';

/**
 * Vitest setup for the node environment.
 *
 * Provides an in-memory `localStorage` implementation so the safe-storage
 * utilities (and anything reading persisted demo state) behave the same way
 * they do in the browser, without pulling in a DOM emulator.
 */
class MemoryStorage implements Storage {
  private store = new Map<string, string>();

  get length(): number {
    return this.store.size;
  }

  clear(): void {
    this.store.clear();
  }

  getItem(key: string): string | null {
    return this.store.has(key) ? (this.store.get(key) as string) : null;
  }

  key(index: number): string | null {
    return Array.from(this.store.keys())[index] ?? null;
  }

  removeItem(key: string): void {
    this.store.delete(key);
  }

  setItem(key: string, value: string): void {
    this.store.set(key, String(value));
  }
}

const memoryStorage = new MemoryStorage();

Object.defineProperty(globalThis, 'localStorage', {
  value: memoryStorage,
  configurable: true,
  writable: true,
});

// The storage utilities address `window.localStorage`; expose the global
// object as `window` so they behave exactly as they do in the browser.
Object.defineProperty(globalThis, 'window', {
  value: globalThis,
  configurable: true,
  writable: true,
});

beforeEach(() => {
  memoryStorage.clear();
});
