import { describe, expect, it } from 'vitest';
import { IMPACT_ACTIONS } from '../src/data/mock/impactActions';
import {
  appendAction,
  appendCustom,
  buildDailySeries,
  buildSeedLog,
  computeTotals,
  estimateFromInput,
  getImpactAction,
  weeklyDelta,
} from '../src/services/impactService';

const firstAction = IMPACT_ACTIONS[0];

describe('getImpactAction', () => {
  it('finds known actions and rejects unknown ids', () => {
    expect(getImpactAction(firstAction.id)).toBe(firstAction);
    expect(getImpactAction('does-not-exist')).toBeUndefined();
  });
});

describe('buildSeedLog', () => {
  it('produces 30 ordered daily entries', () => {
    const log = buildSeedLog(new Date(2026, 2, 15, 12));
    expect(log).toHaveLength(30);
    const keys = log.map((entry) => entry.dateKey);
    expect([...keys].sort()).toEqual(keys);
    expect(keys[29]).toBe('2026-03-15');
  });
});

describe('appendAction', () => {
  it('merges repeated actions into the same day', () => {
    const dateKey = '2026-03-15';
    const once = appendAction([], firstAction, dateKey);
    const twice = appendAction(once, firstAction, dateKey);

    expect(once).toHaveLength(1);
    expect(twice).toHaveLength(1);
    expect(twice[0].actionsCompleted).toBe(2);
    expect(twice[0].kgCo2Avoided).toBeCloseTo(firstAction.kgCo2PerEvent * 2, 2);
  });

  it('keeps days sorted chronologically', () => {
    const log = appendAction([], firstAction, '2026-03-15');
    const earlier = appendAction(log, firstAction, '2026-03-10');
    expect(earlier.map((entry) => entry.dateKey)).toEqual(['2026-03-10', '2026-03-15']);
  });

  it('counts trips only for trip-based actions', () => {
    const tripAction = IMPACT_ACTIONS.find((action) => action.secondaryMetric.type === 'trips');
    const kwhAction = IMPACT_ACTIONS.find((action) => action.secondaryMetric.type === 'kwh');

    if (tripAction) {
      const log = appendAction([], tripAction, '2026-03-15');
      expect(log[0].tripsAvoided).toBe(1);
    }
    if (kwhAction) {
      const log = appendAction([], kwhAction, '2026-03-15');
      expect(log[0].tripsAvoided).toBe(0);
    }
  });
});

describe('appendCustom', () => {
  it('accumulates what-if estimates and clamps negatives to zero', () => {
    const dateKey = '2026-03-15';
    const first = appendCustom([], { kgCo2Avoided: 12.5, kwhSaved: 3, tripsAvoided: 2 }, dateKey);
    const second = appendCustom(
      first,
      { kgCo2Avoided: -5, kwhSaved: 1.5, tripsAvoided: -4 },
      dateKey,
    );

    expect(second).toHaveLength(1);
    expect(second[0].actionsCompleted).toBe(2);
    expect(second[0].kgCo2Avoided).toBe(12.5);
    expect(second[0].kwhSaved).toBe(4.5);
    expect(second[0].tripsAvoided).toBe(2);
  });
});

describe('computeTotals', () => {
  it('sums the log and derives equivalents', () => {
    const totals = computeTotals(buildSeedLog(new Date(2026, 2, 15, 12)));
    expect(totals.actionsCompleted).toBeGreaterThan(0);
    expect(totals.kgCo2Avoided).toBeGreaterThan(0);
    expect(totals.treeEquivalent).toBeGreaterThan(0);
    expect(totals.estimatedSavingInr).toBeGreaterThanOrEqual(0);
  });

  it('returns zeroes for an empty log', () => {
    expect(computeTotals([])).toEqual({
      kgCo2Avoided: 0,
      kwhSaved: 0,
      tripsAvoided: 0,
      actionsCompleted: 0,
      treeEquivalent: 0,
      estimatedSavingInr: 0,
    });
  });
});

describe('buildDailySeries', () => {
  it('back-fills missing dates with zero entries', () => {
    const now = new Date(2026, 2, 15, 12);
    const series = buildDailySeries(
      [
        {
          dateKey: '2026-03-14',
          actionsCompleted: 2,
          kgCo2Avoided: 4,
          kwhSaved: 1,
          tripsAvoided: 1,
        },
      ],
      7,
      now,
    );

    expect(series).toHaveLength(7);
    expect(series[6].dateKey).toBe('2026-03-15');
    expect(series[6].actionsCompleted).toBe(0);
    expect(series[5].actionsCompleted).toBe(2);
  });
});

describe('estimateFromInput', () => {
  it('produces non-negative totals from calculator input', () => {
    const totals = estimateFromInput({
      weeklyKmAvoided: 60,
      monthlyKwhSaved: 40,
      publicTripsPerWeek: 4,
      cookingSwitchesPerWeek: 2,
    });

    expect(totals.kgCo2Avoided).toBeGreaterThan(0);
    expect(totals.kwhSaved).toBeGreaterThan(0);
    expect(totals.tripsAvoided).toBeGreaterThan(0);
  });

  it('returns zeroes for an empty calculator input', () => {
    const totals = estimateFromInput({
      weeklyKmAvoided: 0,
      monthlyKwhSaved: 0,
      publicTripsPerWeek: 0,
      cookingSwitchesPerWeek: 0,
    });
    expect(totals.kgCo2Avoided).toBe(0);
    expect(totals.estimatedSavingInr).toBe(0);
  });
});

describe('weeklyDelta', () => {
  it('returns 0 when the previous week has no data', () => {
    expect(weeklyDelta([], new Date(2026, 2, 15, 12))).toBe(0);
  });

  it('computes a percentage change between the two most recent weeks', () => {
    const now = new Date(2026, 2, 15, 12);
    const log = [
      { dateKey: '2026-03-05', actionsCompleted: 1, kgCo2Avoided: 10, kwhSaved: 2, tripsAvoided: 1 },
      { dateKey: '2026-03-14', actionsCompleted: 1, kgCo2Avoided: 30, kwhSaved: 2, tripsAvoided: 1 },
    ];
    expect(weeklyDelta(log, now)).toBeGreaterThan(0);
  });
});
