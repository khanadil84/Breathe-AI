/** Number and currency formatting helpers shared by every module. */

export function formatNumber(value: number, decimals = 0): string {
  if (!Number.isFinite(value)) return '—';
  return new Intl.NumberFormat('en-IN', {
    maximumFractionDigits: decimals,
    minimumFractionDigits: 0,
  }).format(value);
}

export function formatCompact(value: number): string {
  if (!Number.isFinite(value)) return '—';
  return new Intl.NumberFormat('en-IN', { notation: 'compact', maximumFractionDigits: 1 }).format(value);
}

/** Converts kg of CO2e into a readable value + unit pair. */
export function formatCo2(kg: number): { value: string; unit: string } {
  if (!Number.isFinite(kg)) return { value: '—', unit: 'kg CO₂e' };
  if (kg >= 1000) return { value: formatNumber(kg / 1000, 2), unit: 't CO₂e' };
  if (kg >= 100) return { value: formatNumber(kg, 0), unit: 'kg CO₂e' };
  return { value: formatNumber(kg, 1), unit: 'kg CO₂e' };
}

export function formatInr(value: number): string {
  if (!Number.isFinite(value)) return '—';
  return `₹${formatNumber(Math.round(value))}`;
}

export function formatPercent(value: number, decimals = 0): string {
  if (!Number.isFinite(value)) return '—';
  return `${formatNumber(value, decimals)}%`;
}

export function pluralize(count: number, singular: string, plural?: string): string {
  return count === 1 ? singular : (plural ?? `${singular}s`);
}

/** Guards division-by-zero in chart and comparison maths. */
export function safeRatio(numerator: number, denominator: number): number {
  if (!Number.isFinite(numerator) || !Number.isFinite(denominator) || denominator === 0) return 0;
  return numerator / denominator;
}
