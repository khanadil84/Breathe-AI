import type { TransportMode } from '../../types/profile';

/** Emission and cost factors are illustrative DEMO values for India. */
export const TRANSPORT_FACTORS: Record<
  TransportMode,
  { kgCo2PerKm: number; costPerKm: number; label: string; note: string }
> = {
  'private-car': {
    kgCo2PerKm: 0.171,
    costPerKm: 8.4,
    label: 'Private car (petrol)',
    note: 'Assumes 14 km/l, single occupant, 12 km one-way commute.',
  },
  'two-wheeler': {
    kgCo2PerKm: 0.062,
    costPerKm: 2.6,
    label: 'Two-wheeler',
    note: 'Assumes 45 km/l and a solo rider.',
  },
  'public-transport': {
    kgCo2PerKm: 0.041,
    costPerKm: 1.1,
    label: 'Metro + bus mix',
    note: 'Per-passenger km, occupancy-weighted across DMRC and DTC.',
  },
  carpool: {
    kgCo2PerKm: 0.0855,
    costPerKm: 4.2,
    label: 'Carpool (2 people)',
    note: 'Private car emissions split across two occupants.',
  },
  'cycling-walking': {
    kgCo2PerKm: 0,
    costPerKm: 0,
    label: 'Cycling / walking',
    note: 'Zero tailpipe emissions; only embodied shoe and bike wear.',
  },
  'work-from-home': {
    kgCo2PerKm: 0,
    costPerKm: 0,
    label: 'Work from home',
    note: 'No commute emissions; minor home energy uplift not modelled.',
  },
};

export const EMISSION_COMPARISONS = [
  {
    id: 'commute-mode',
    title: 'Daily commute to work or school',
    subtitle: 'Per person, round trip, compared against your current mode',
  },
  {
    id: 'school-run',
    title: 'School drop-off run',
    subtitle: 'One-way private car trip compared against shared alternatives',
  },
] as const;

/** CO2e savings when a household swaps a private car trip for a shared mode. */
export const CARPOOL_SAVING_PER_TRIP_KG = 8.2;
export const METRO_SAVING_PER_TRIP_KG = 12.6;
export const EV_COMPARISON_KG_PER_KM = 0.093;
