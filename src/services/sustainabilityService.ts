import type { ComparisonCase, ComparisonResult } from '../types/sustainability';
import { roundTo } from '../utils/math';

/**
 * Computes emissions, cost and savings for a comparison case at a given
 * quantity. The lowest-emitting option is flagged as the best choice.
 */
export function computeComparison(comparisonCase: ComparisonCase, quantity: number): ComparisonResult {
  const safeQuantity = Math.max(0, Number.isFinite(quantity) ? quantity : comparisonCase.defaultQuantity);

  const entries = comparisonCase.options.map((option) => {
    const totalKgCo2 = option.kgCo2PerUnit * safeQuantity;
    const totalCost = option.costPerUnit * safeQuantity;
    return { option, totalKgCo2, totalCost, savingVsBaselineKg: 0, savingVsBaselinePercent: 0, savingVsBaselineCost: 0 };
  });

  const baseline =
    entries.find((entry) => entry.option.isBaseline) ?? entries[0];

  entries.forEach((entry) => {
    entry.savingVsBaselineKg = roundTo(baseline.totalKgCo2 - entry.totalKgCo2, 2);
    entry.savingVsBaselinePercent =
      baseline.totalKgCo2 === 0
        ? 0
        : roundTo(((baseline.totalKgCo2 - entry.totalKgCo2) / baseline.totalKgCo2) * 100, 1);
    entry.savingVsBaselineCost = roundTo(baseline.totalCost - entry.totalCost, 2);
  });

  const best = entries.reduce((a, b) => (b.totalKgCo2 < a.totalKgCo2 ? b : a), entries[0]);

  return {
    caseId: comparisonCase.id,
    quantity: safeQuantity,
    unit: comparisonCase.unit,
    entries,
    bestOptionId: best.option.id,
    assumptions: comparisonCase.assumptions,
  };
}

/** Projects a period total across a year using the case multiplier. */
export function annualise(totalKg: number, annualMultiplier: number): number {
  if (annualMultiplier <= 1) return totalKg;
  return roundTo(totalKg * annualMultiplier, 1);
}
