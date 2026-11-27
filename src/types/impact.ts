export interface ImpactActionDefinition {
  id: string;
  label: string;
  category: 'transport' | 'energy' | 'cooking' | 'waste' | 'routine';
  /** Estimated CO2e avoided per single completed action (kg). */
  kgCo2PerEvent: number;
  /** Secondary metric (kWh, trips or meals) attributed per event. */
  secondaryMetric: { type: 'kwh' | 'trips' | 'meals'; value: number };
}

export interface ImpactLogEntry {
  /** ISO date (YYYY-MM-DD). */
  dateKey: string;
  actionsCompleted: number;
  kgCo2Avoided: number;
  kwhSaved: number;
  tripsAvoided: number;
}

export interface ImpactTotals {
  kgCo2Avoided: number;
  kwhSaved: number;
  tripsAvoided: number;
  actionsCompleted: number;
  treeEquivalent: number;
  estimatedSavingInr: number;
}

export interface ImpactCalculatorInput {
  weeklyKmAvoided: number;
  monthlyKwhSaved: number;
  publicTripsPerWeek: number;
  cookingSwitchesPerWeek: number;
}
