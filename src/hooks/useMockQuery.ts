import { useCallback, useEffect, useRef, useState } from 'react';
import { MockQueryError } from '../services/mockQuery';

export type QueryStatus = 'loading' | 'success' | 'error';

export interface QueryResult<T> {
  status: QueryStatus;
  data: T | undefined;
  error: Error | undefined;
  isLoading: boolean;
  refetch: () => void;
}

interface QueryState<T> {
  /** Identifies the request these results belong to. */
  key: string;
  status: Exclude<QueryStatus, 'loading'>;
  data?: T;
  error?: Error;
}

/**
 * Runs a mock data loader with automatic loading / error / retry handling.
 *
 * The loader lives in a ref so callers may pass an inline function without
 * re-triggering the query on every render; `deps` controls when to reload.
 * Loading is derived by comparing the current request key with the key the
 * last settled result belongs to, which keeps the effect free of setState.
 */
export function useMockQuery<T>(
  loader: () => Promise<T>,
  deps: readonly unknown[] = [],
): QueryResult<T> {
  const loaderRef = useRef(loader);
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState<QueryState<T>>({ key: '', status: 'success' });

  // Track the latest loader without re-running the query on every render.
  useEffect(() => {
    loaderRef.current = loader;
  });

  const requestKey = `${attempt}::${JSON.stringify(deps)}`;
  const isLoading = state.key !== requestKey;

  useEffect(() => {
    let cancelled = false;
    const key = requestKey;

    loaderRef
      .current()
      .then((data) => {
        if (!cancelled) setState({ key, status: 'success', data });
      })
      .catch((error: unknown) => {
        if (cancelled) return;
        const normalised =
          error instanceof MockQueryError || error instanceof Error
            ? error
            : new Error('Unexpected error while loading demo data.');
        setState({ key, status: 'error', error: normalised });
      });

    return () => {
      cancelled = true;
    };
  }, [requestKey]);

  const refetch = useCallback(() => setAttempt((value) => value + 1), []);

  return {
    status: isLoading ? 'loading' : state.status,
    data: isLoading ? undefined : state.data,
    error: isLoading ? undefined : state.error,
    isLoading,
    refetch,
  };
}
