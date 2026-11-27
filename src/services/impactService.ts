import type {
  ImpactActionDefinition,
  ImpactCalculatorInput,
  ImpactLogEntry,
  ImpactTotals,
} from '../types/impact';
import { DEMO_IMPACT_SEED, IMPACT_ACTIONS, IMPACT_CONSTANTS } from '../data/mock/impactActions';
import { lastNDaysKeys, toDateKey } from '../utils/date';
import { roundTo } from '../utils/math';

/** Returns a single action definition by id, or undefined when unknown. */
export function getImpactAction(id: string): ImpactActionDefinition | undefined {
  return IMPACT_ACTIONS.find((action) => action.id === id);
}

/** Builds the 30-day DEMO history the first time the module is opened. */
export function buildSeedLog(now: Date = new Date()): ImpactLogEntry[] {
  return DEMO_IMPACT_SEED.map((sample) => ({
    dateKey: lastNDaysKeys(30, now)[30 - 1 - sample.daysAgo],
    actionsCompleted: sample.actions,
    kgCo2Avoided: sample.kg,
    kwhSaved: sample.kwh,
    tripsAvoided: sample.trips,
  }));
}

/** Merges one completed action into the log for the given date. */
export function appendAction(
  log: readonly ImpactLogEntry[],
  action: ImpactActionDefinition,
  dateKey: string = toDateKey(),
): ImpactLogEntry[] {
  const existing = log.find((entry) => entry.dateKey === dateKey);
  const base: ImpactLogEntry = existing ?? {
    dateKey,
    actionsCompleted: 0,
    kgCo2Avoided: 0,
    kwhSaved: 0,
    tripsAvoided: 0,
  };

  const next: ImpactLogEntry = {
    ...base,
    actionsCompleted: base.actionsCompleted + 1,
    kgCo2Avoided: roundTo(base.kgCo2Avoided + action.kgCo2PerEvent, 2),
    kwhSaved: roundTo(base.kwhSaved + action.secondaryMetric.value, 2),
    tripsAvoided: base.tripsAvoided + (action.secondaryMetric.type === 'trips' ? 1 : 0),
  };

  return [...log.filter((entry) => entry.dateKey !== dateKey), next].sort((a, b) =>
    a.dateKey.localeCompare(b.dateKey),
  );
}

/** Applies a free-form what-if estimate to the log for the given date. */
export function appendCustom(
  log: readonly ImpactLogEntry[],
  payload: { kgCo2Avoided: number; kwhSaved: number; tripsAvoided: number },
  dateKey: string = toDateKey(),
): ImpactLogEntry[] {
  const existing = log.find((entry) => entry.dateKey === dateKey);
  const base: ImpactLogEntry = existing ?? {
    dateKey,
    actionsCompleted: 0,
    kgCo2Avoided: 0,
    kwhSaved: 0,
    tripsAvoided: 0,
  };

  const next: ImpactLogEntry = {
    ...base,
    actionsCompleted: base.actionsCompleted + 1,
    kgCo2Avoided: roundTo(base.kgCo2Avoided + Math.max(0, payload.kgCo2Avoided), 2),
    kwhSaved: roundTo(base.kwhSaved + Math.max(0, payload.kwhSaved), 2),
    tripsAvoided: base.tripsAvoided + Math.max(0, Math.round(payload.tripsAvoided)),
  };

  return [...log.filter((entry) => entry.dateKey !== dateKey), next].sort((a, b) =>
    a.dateKey.localeCompare(b.dateKey),
  );
}

/** Sums the whole log into headline totals plus derived equivalents. */
export function computeTotals(log: readonly ImpactLogEntry[]): ImpactTotals {
  const kgCo2Avoided = roundTo(
    log.reduce((total, entry) => total + entry.kgCo2Avoided, 0),
    2,
  );
  const kwhSaved = roundTo(log.reduce((total, entry) => total + entry.kwhSaved, 0), 2);
  const tripsAvoided = log.reduce((total, entry) => total + entry.tripsAvoided, 0);
  const actionsCompleted = log.reduce((total, entry) => total + entry.actionsCompleted, 0);

  const treeEquivalent = roundTo(kgCo2Avoided / IMPACT_CONSTANTS.treeKgCo2PerYear, 1);
  const petrolSavedLitres = (tripsAvoided * 12) / IMPACT_CONSTANTS.carKmPerLitre;
  const estimatedSavingInr = Math.round(
    kwhSaved * IMPACT_CONSTANTS.electricityTariffInr +
      petrolSavedLitres * IMPACT_CONSTANTS.petrolPriceInr,
  );

  return {
    kgCo2Avoided,
    kwhSaved,
    tripsAvoided,
    actionsCompleted,
    treeEquivalent,
    estimatedSavingInr,
  };
}

/** Returns the last `days` entries, back-filled with zeros for missing dates. */
export function buildDailySeries(
  log: readonly ImpactLogEntry[],
  days: number,
  now: Date = new Date(),
): ImpactLogEntry[] {
  const keys = lastNDaysKeys(days, now);
  const byDate = new Map(log.map((entry) => [entry.dateKey, entry]));
  return keys.map(
    (dateKey) =>
      byDate.get(dateKey) ?? {
        dateKey,
        actionsCompleted: 0,
        kgCo2Avoided: 0,
        kwhSaved: 0,
        tripsAvoided: 0,
      },
  );
}

/**
 * Interactive what-if estimator.
 * Mirrors the same factors used by the sustainability comparison module so
 * the two screens never disagree.
 */
export function estimateFromInput(input: ImpactCalculatorInput): ImpactTotals {
  const weeksPerMonth = 4.33;
  const commuteKmPerWeek = input.weeklyKmAvoided;
  const tripKm = 12;

  const transportKg =
    commuteKmPerWeek * weeksPerMonth * 0.171 +
    input.publicTripsPerWeek * weeksPerMonth * tripKm * (0.171 - 0.041);
  const energyKg = input.monthlyKwhSaved * 0.71;
  const cookingKg =
    (input.cookingSwitchesPerWeek * weeksPerMonth * (348 - 168)) / 730;

  const kgCo2Avoided = roundTo(transportKg + energyKg + cookingKg, 2);
  const kwhSaved = roundTo(input.monthlyKwhSaved + commuteKmPerWeek * 0.06 * weeksPerMonth, 2);
  const tripsAvoided = Math.round(input.publicTripsPerWeek * weeksPerMonth);

  const treeEquivalent = roundTo(kgCo2Avoided / IMPACT_CONSTANTS.treeKgCo2PerYear, 1);
  const estimatedSavingInr = Math.round(
    kwhSaved * IMPACT_CONSTANTS.electricityTariffInr +
      (commuteKmPerWeek * weeksPerMonth * 8.4) / 2,
  );

  return {
    kgCo2Avoided,
    kwhSaved,
    tripsAvoided,
    actionsCompleted: 0,
    treeEquivalent,
    estimatedSavingInr,
  };
}

/** Weekly vs previous-week percentage delta for the impact trend headline. */
export function weeklyDelta(log: readonly ImpactLogEntry[], now: Date = new Date()): number {
  const series = buildDailySeries(log, 14, now);
  const thisWeek = series.slice(7).reduce((total, entry) => total + entry.kgCo2Avoided, 0);
  const lastWeek = series.slice(0, 7).reduce((total, entry) => total + entry.kgCo2Avoided, 0);
  if (lastWeek === 0) return 0;
  return roundTo(((thisWeek - lastWeek) / lastWeek) * 100, 1);
}
