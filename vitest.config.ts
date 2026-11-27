import { defineConfig } from 'vitest/config';

/**
 * Vitest configuration.
 * The environment is intentionally "node": only deterministic service and
 * utility logic is covered, with a localStorage stub injected by the setup file.
 */
export default defineConfig({
  test: {
    environment: 'node',
    include: ['tests/**/*.test.ts'],
    setupFiles: ['tests/setup.ts'],
    coverage: {
      provider: 'v8',
      reportsDirectory: 'coverage',
      include: ['src/services/**/*.ts', 'src/utils/**/*.ts'],
    },
  },
});
