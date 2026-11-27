/**
 * Simulated async data layer.
 *
 * Every module loads through this helper so the UI exercises genuine
 * loading / error / retry paths without ever touching the network.
 */
export const MOCK_NETWORK_DELAY_MS = 480;

export type MockQueryErrorCode = 'SIMULATED_FAILURE' | 'SOURCE_FAILURE';

export class MockQueryError extends Error {
  readonly code: MockQueryErrorCode;

  constructor(message: string, code: MockQueryErrorCode = 'SOURCE_FAILURE') {
    super(message);
    this.name = 'MockQueryError';
    this.code = code;
  }
}

export interface MockQueryOptions {
  /** Overrides the standard simulated latency. */
  delayMs?: number;
  /** Forces the query into its failure branch (Settings → demo controls). */
  simulateError?: boolean;
}

function wait(ms: number): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

/**
 * Runs a local data loader with realistic latency.
 *
 * @throws {MockQueryError} when simulation is forced or the loader throws.
 */
export async function simulateQuery<T>(
  loader: () => T | Promise<T>,
  options: MockQueryOptions = {},
): Promise<T> {
  const delay = Math.max(0, options.delayMs ?? MOCK_NETWORK_DELAY_MS);
  await wait(delay);

  if (options.simulateError) {
    throw new MockQueryError(
      'Simulated data-source failure. Toggle off "Simulate data errors" in Settings to restore demo data.',
      'SIMULATED_FAILURE',
    );
  }

  try {
    return await loader();
  } catch (error) {
    const message =
      error instanceof Error ? error.message : 'The demo dataset could not be read.';
    throw new MockQueryError(message, 'SOURCE_FAILURE');
  }
}
