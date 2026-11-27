import type { AqiCategory, AqiReading, AqiSeverity } from '../types/aqi';

/**
 * CPCB (Central Pollution Control Board, India) AQI bands.
 * The demo reading of 285 falls inside the "Poor" band (201-300).
 */
const CATEGORIES: AqiCategory[] = [
  {
    key: 'good',
    label: 'Good',
    range: [0, 50],
    color: '#10b981',
    healthGuidance: 'Air quality is satisfactory — enjoy normal outdoor activity.',
    outdoorAdvice: 'Ideal window for outdoor exercise, open windows and outdoor play.',
  },
  {
    key: 'satisfactory',
    label: 'Satisfactory',
    range: [51, 100],
    color: '#34d399',
    healthGuidance: 'Minor breathing discomfort is possible for very sensitive groups.',
    outdoorAdvice: 'Good conditions for ventilation and outdoor activity for most people.',
  },
  {
    key: 'moderate',
    label: 'Moderate',
    range: [101, 200],
    color: '#f59e0b',
    healthGuidance: 'Breathing discomfort for people with lung and heart conditions.',
    outdoorAdvice: 'Sensitive groups should limit prolonged outdoor exertion.',
  },
  {
    key: 'poor',
    label: 'Poor',
    range: [201, 300],
    color: '#f97316',
    healthGuidance:
      'Breathing discomfort on prolonged exposure; children and elderly should avoid outdoor exertion.',
    outdoorAdvice:
      'Avoid morning and evening outdoor exercise. Keep windows shut during traffic peaks.',
  },
  {
    key: 'very-poor',
    label: 'Very Poor',
    range: [301, 400],
    color: '#ef4444',
    healthGuidance:
      'Respiratory illness on prolonged exposure. Existing conditions may worsen quickly.',
    outdoorAdvice: 'Stay indoors where possible. Run purifiers and avoid all outdoor exercise.',
  },
  {
    key: 'severe',
    label: 'Severe',
    range: [401, 500],
    color: '#991b1b',
    healthGuidance: 'Affects healthy people. Serious impact on those with existing diseases.',
    outdoorAdvice: 'Health emergency conditions. Remain indoors with filtered air.',
  },
];

export const AQI_MAX = 500;

/** Rounds and bounds an AQI value to the 0-500 reporting range. */
export function clampAqi(aqi: number): number {
  if (!Number.isFinite(aqi)) return 0;
  return Math.min(AQI_MAX, Math.max(0, Math.round(aqi)));
}

export function getAqiCategory(aqi: number): AqiCategory {
  const safeAqi = clampAqi(aqi);
  return (
    CATEGORIES.find(
      (category) => safeAqi >= category.range[0] && safeAqi <= category.range[1],
    ) ?? CATEGORIES[CATEGORIES.length - 1]
  );
}

export function getAqiColor(aqi: number): string {
  return getAqiCategory(aqi).color;
}

export function getSeverityKey(aqi: number): AqiSeverity {
  return getAqiCategory(aqi).key;
}

/** True when the reading crosses the CPCB "Very Poor" threshold. */
export function isSevereSmog(aqi: number): boolean {
  return clampAqi(aqi) > 300;
}

/** True when the reading is unhealthy enough to trigger household alerts. */
export function warrantsProtectionAlert(aqi: number): boolean {
  return clampAqi(aqi) >= 200;
}

export type TrendDirection = 'rising' | 'falling' | 'stable';

export interface AqiTrend {
  direction: TrendDirection;
  delta: number;
  label: string;
  from: number;
  to: number;
}

/** Derives a trend from the tail of a chronological reading series. */
export function describeAqiTrend(readings: readonly AqiReading[], windowSize = 6): AqiTrend {
  if (readings.length < 2) {
    return { direction: 'stable', delta: 0, label: 'Not enough history', from: 0, to: 0 };
  }
  const window = readings.slice(-windowSize);
  const from = window[0].aqi;
  const to = window[window.length - 1].aqi;
  const delta = to - from;
  const threshold = Math.max(4, from * 0.03);
  const direction: TrendDirection =
    delta > threshold ? 'rising' : delta < -threshold ? 'falling' : 'stable';
  const label =
    direction === 'rising'
      ? `Rising ${Math.abs(delta)} pts`
      : direction === 'falling'
        ? `Falling ${Math.abs(delta)} pts`
        : 'Holding steady';
  return { direction, delta, label, from, to };
}

/** Renders an AQI value with its category for compact UI chips. */
export function formatAqiSummary(aqi: number): string {
  return `${clampAqi(aqi)} · ${getAqiCategory(aqi).label}`;
}
