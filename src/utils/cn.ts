/** Minimal class-name joiner — avoids an extra runtime dependency. */
export function cn(...segments: Array<string | false | null | undefined>): string {
  return segments.filter(Boolean).join(' ');
}
