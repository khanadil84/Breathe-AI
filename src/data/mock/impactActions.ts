import type { ImpactActionDefinition } from '../../types/impact';

/**
 * DEMO DATA — action catalogue powering the impact calculator.
 * Values are illustrative estimates for an urban Indian household.
 */
export const IMPACT_ACTIONS: ImpactActionDefinition[] = [
  {
    id: 'carpool-trip',
    label: 'Carpooled a commute instead of driving alone',
    category: 'transport',
    kgCo2PerEvent: 8.2,
    secondaryMetric: { type: 'trips', value: 1 },
  },
  {
    id: 'metro-trip',
    label: 'Took the metro for a city trip',
    category: 'transport',
    kgCo2PerEvent: 6.4,
    secondaryMetric: { type: 'trips', value: 1 },
  },
  {
    id: 'walked-trip',
    label: 'Walked or cycled a short trip',
    category: 'transport',
    kgCo2PerEvent: 3.1,
    secondaryMetric: { type: 'trips', value: 1 },
  },
  {
    id: 'chained-errands',
    label: 'Chained errands into a single car run',
    category: 'transport',
    kgCo2PerEvent: 6.8,
    secondaryMetric: { type: 'trips', value: 1 },
  },
  {
    id: 'peak-load-shift',
    label: 'Shifted an appliance off the peak grid window',
    category: 'energy',
    kgCo2PerEvent: 2.6,
    secondaryMetric: { type: 'kwh', value: 3.7 },
  },
  {
    id: 'ac-setpoint-up',
    label: 'Raised the AC set point by 1°C',
    category: 'energy',
    kgCo2PerEvent: 1.9,
    secondaryMetric: { type: 'kwh', value: 2.7 },
  },
  {
    id: 'standby-off',
    label: 'Switched standby devices off at the wall',
    category: 'energy',
    kgCo2PerEvent: 0.25,
    secondaryMetric: { type: 'kwh', value: 0.35 },
  },
  {
    id: 'induction-cooking',
    label: 'Cooked on induction instead of open flame',
    category: 'cooking',
    kgCo2PerEvent: 0.5,
    secondaryMetric: { type: 'meals', value: 1 },
  },
  {
    id: 'extractor-cooking',
    label: 'Ran the extractor through a cooking session',
    category: 'cooking',
    kgCo2PerEvent: 0.1,
    secondaryMetric: { type: 'meals', value: 1 },
  },
  {
    id: 'routine-complete',
    label: 'Completed the full clean-air routine',
    category: 'routine',
    kgCo2PerEvent: 1.4,
    secondaryMetric: { type: 'kwh', value: 1.2 },
  },
  {
    id: 'dry-wipe-clean',
    label: 'Damp-wiped instead of dry dusting',
    category: 'waste',
    kgCo2PerEvent: 0.08,
    secondaryMetric: { type: 'meals', value: 0 },
  },
];

/** Fallback seed used when no impact log exists yet (DEMO history). */
export const DEMO_IMPACT_SEED: Array<{ daysAgo: number; actions: number; kg: number; kwh: number; trips: number }> = [
  { daysAgo: 29, actions: 3, kg: 9.4, kwh: 2.1, trips: 1 },
  { daysAgo: 28, actions: 4, kg: 12.6, kwh: 3.4, trips: 2 },
  { daysAgo: 27, actions: 2, kg: 6.2, kwh: 1.2, trips: 1 },
  { daysAgo: 26, actions: 5, kg: 16.8, kwh: 4.6, trips: 2 },
  { daysAgo: 25, actions: 3, kg: 8.9, kwh: 2.4, trips: 1 },
  { daysAgo: 24, actions: 4, kg: 13.1, kwh: 3.1, trips: 2 },
  { daysAgo: 23, actions: 6, kg: 19.4, kwh: 5.2, trips: 3 },
  { daysAgo: 22, actions: 3, kg: 9.8, kwh: 2.6, trips: 1 },
  { daysAgo: 21, actions: 4, kg: 12.2, kwh: 3.8, trips: 2 },
  { daysAgo: 20, actions: 2, kg: 5.9, kwh: 1.4, trips: 1 },
  { daysAgo: 19, actions: 5, kg: 15.7, kwh: 4.2, trips: 2 },
  { daysAgo: 18, actions: 4, kg: 11.9, kwh: 3.3, trips: 2 },
  { daysAgo: 17, actions: 3, kg: 8.4, kwh: 2.2, trips: 1 },
  { daysAgo: 16, actions: 6, kg: 20.1, kwh: 5.6, trips: 3 },
  { daysAgo: 15, actions: 4, kg: 12.8, kwh: 3.5, trips: 2 },
  { daysAgo: 14, actions: 5, kg: 15.2, kwh: 4.4, trips: 2 },
  { daysAgo: 13, actions: 3, kg: 9.1, kwh: 2.5, trips: 1 },
  { daysAgo: 12, actions: 4, kg: 13.6, kwh: 3.2, trips: 2 },
  { daysAgo: 11, actions: 2, kg: 6.4, kwh: 1.6, trips: 1 },
  { daysAgo: 10, actions: 5, kg: 17.2, kwh: 4.8, trips: 2 },
  { daysAgo: 9, actions: 4, kg: 12.4, kwh: 3.6, trips: 2 },
  { daysAgo: 8, actions: 6, kg: 19.8, kwh: 5.1, trips: 3 },
  { daysAgo: 7, actions: 3, kg: 8.7, kwh: 2.3, trips: 1 },
  { daysAgo: 6, actions: 5, kg: 16.1, kwh: 4.5, trips: 2 },
  { daysAgo: 5, actions: 4, kg: 11.7, kwh: 3.4, trips: 2 },
  { daysAgo: 4, actions: 3, kg: 9.6, kwh: 2.7, trips: 1 },
  { daysAgo: 3, actions: 6, kg: 21.3, kwh: 5.4, trips: 3 },
  { daysAgo: 2, actions: 4, kg: 13.2, kwh: 3.9, trips: 2 },
  { daysAgo: 1, actions: 5, kg: 15.9, kwh: 4.1, trips: 2 },
  { daysAgo: 0, actions: 2, kg: 7.3, kwh: 1.8, trips: 1 },
];

/** Conversion constants used across the impact module. */
export const IMPACT_CONSTANTS = {
  /** Average Indian urban tree sequesters roughly 21 kg CO2e per year. */
  treeKgCo2PerYear: 21,
  /** Average grid electricity tariff (₹/kWh). */
  electricityTariffInr: 7.55,
  /** Average petrol price used for commute savings (₹/litre). */
  petrolPriceInr: 104,
  /** Average car fuel economy assumed for savings (km/litre). */
  carKmPerLitre: 14,
} as const;
