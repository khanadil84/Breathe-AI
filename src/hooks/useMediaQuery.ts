import { useEffect, useState } from 'react';

/**
 * Subscribes to a CSS media query (used for responsive sidebar behaviour).
 * Falls back to `false` when `matchMedia` is unavailable.
 */
export function useMediaQuery(query: string): boolean {
  const [matches, setMatches] = useState(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia(query).matches;
  });

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const list = window.matchMedia(query);
    const handler = (event: MediaQueryListEvent) => setMatches(event.matches);
    list.addEventListener('change', handler);
    return () => list.removeEventListener('change', handler);
  }, [query]);

  return matches;
}

/** Convenience wrapper for the desktop sidebar breakpoint. */
export function useIsDesktop(): boolean {
  return useMediaQuery('(min-width: 1024px)');
}
