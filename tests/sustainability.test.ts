import { describe, expect, it } from 'vitest';
import { COMPARISON_CASES } from '../src/data/mock/comparisons';
import { annualise, computeComparison } from '../src/services/sustainabilityService';

describe('computeComparison', () => {
  const commuteCase = COMPARISON_CASES[0];

  it('produces one entry per option with totals scaled by quantity', () => {
    const result = computeComparison(commuteCase, 100);
    expect(result.entries).toHaveLength(commuteCase.options.length);
    expect(result.quantity).toBe(100);
    expect(result.unit).toBe(commuteCase.unit);

    result.entries.forEach((entry, index) => {
      const option = commuteCase.options[index];
      expect(entry.totalKgCo2).toBeCloseTo(option.kgCo2PerUnit * 100, 6);
      expect(entry.totalCost).toBeCloseTo(option.costPerUnit * 100, 6);
    });
  });

  it('measures every option against the baseline entry', () => {
    const result = computeComparison(commuteCase, 100);
    const baseline = result.entries.find((entry) => entry.option.isBaseline);
    expect(baseline).toBeDefined();
    expect(baseline?.savingVsBaselineKg).toBe(0);
    expect(baseline?.savingVsBaselinePercent).toBe(0);

    for (const entry of result.entries) {
      expect(entry.savingVsBaselineKg).toBeGreaterThanOrEqual(
        (baseline as (typeof result.entries)[number]).savingVsBaselineKg - 1e-9,
      );
    }
  });

  it('flags the lowest-emitting option as the best choice', () => {
    const result = computeComparison(commuteCase, 50);
    const best = result.entries.find((entry) => entry.option.id === result.bestOptionId);
    const lowest = result.entries.reduce((min, entry) =>
      entry.totalKgCo2 < min.totalKgCo2 ? entry : min,
    );
    expect(best?.option.id).toBe(lowest.option.id);
  });

  it('falls back to the default quantity for invalid input', () => {
    const result = computeComparison(commuteCase, Number.NaN);
    expect(result.quantity).toBe(commuteCase.defaultQuantity);

    const negative = computeComparison(commuteCase, -10);
    expect(negative.quantity).toBe(0);
  });

  it('handles zero quantity without dividing by zero', () => {
    const result = computeComparison(commuteCase, 0);
    expect(result.entries.every((entry) => entry.totalKgCo2 === 0)).toBe(true);
    expect(result.entries.every((entry) => entry.savingVsBaselinePercent === 0)).toBe(true);
  });

  it('computes results for every demo comparison case', () => {
    for (const comparisonCase of COMPARISON_CASES) {
      const result = computeComparison(comparisonCase, comparisonCase.defaultQuantity);
      expect(result.caseId).toBe(comparisonCase.id);
      expect(result.entries).toHaveLength(comparisonCase.options.length);
      expect(result.assumptions.length).toBeGreaterThan(0);
    }
  });
});

describe('annualise', () => {
  it('returns the input unchanged when the multiplier is 1 or less', () => {
    expect(annualise(42, 1)).toBe(42);
    expect(annualise(42, 0.5)).toBe(42);
  });

  it('scales by the multiplier and rounds to one decimal', () => {
    expect(annualise(10, 12)).toBe(120);
    expect(annualise(1.2345, 12)).toBe(14.8);
  });
});
