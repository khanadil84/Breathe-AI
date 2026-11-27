import { useEffect } from 'react';

const BASE_TITLE = 'BREATHE AI';

/** Keeps the document title in sync with the active module. */
export function useDocumentTitle(title?: string): void {
  useEffect(() => {
    document.title = title ? `${title} · ${BASE_TITLE}` : `${BASE_TITLE} — Breathe Smarter. Live Healthier.`;
  }, [title]);
}
