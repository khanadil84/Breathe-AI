import { describe, expect, it } from 'vitest';
import { DEFAULT_PROFILE } from '../src/data/mock/profileDefaults';
import { ROUTINE_TASKS } from '../src/data/mock/routines';
import {
  buildRoutinePlan,
  computeStreak,
  countCompletedPeriods,
  nextOpenTask,
  taskAppliesTo,
} from '../src/services/routineService';
import { toDateKey } from '../src/utils/date';

const ALL_TASK_IDS = ROUTINE_TASKS.map((task) => task.id);

function dayKey(offsetDays: number): string {
  const date = new Date();
  date.setDate(date.getDate() + offsetDays);
  return toDateKey(date);
}

describe('taskAppliesTo', () => {
  const purifierTask = ROUTINE_TASKS.find((task) => task.appliesWhen === 'has-purifier');
  const noPurifierTask = ROUTINE_TASKS.find((task) => task.appliesWhen === 'no-purifier');
  const childrenTask = ROUTINE_TASKS.find((task) => task.appliesWhen === 'has-children');

  it('honours purifier and children gates', () => {
    expect(purifierTask).toBeDefined();
    expect(noPurifierTask).toBeDefined();
    expect(childrenTask).toBeDefined();

    expect(taskAppliesTo(purifierTask!, DEFAULT_PROFILE)).toBe(true);
    expect(taskAppliesTo(noPurifierTask!, DEFAULT_PROFILE)).toBe(false);
    expect(
      taskAppliesTo(purifierTask!, { ...DEFAULT_PROFILE, hasAirPurifier: false }),
    ).toBe(false);
    expect(taskAppliesTo(noPurifierTask!, { ...DEFAULT_PROFILE, hasAirPurifier: false })).toBe(true);
    expect(taskAppliesTo(childrenTask!, { ...DEFAULT_PROFILE, childrenCount: 0 })).toBe(false);
  });

  it('includes tasks without an inclusion rule for everyone', () => {
    const alwaysTask = ROUTINE_TASKS.find((task) => !task.appliesWhen);
    if (alwaysTask) {
      expect(taskAppliesTo(alwaysTask, { ...DEFAULT_PROFILE, childrenCount: 0 })).toBe(true);
    }
  });
});

describe('buildRoutinePlan', () => {
  it('filters the catalogue by profile and computes progress', () => {
    const plan = buildRoutinePlan(DEFAULT_PROFILE, [], '2026-01-15');
    expect(plan.dateKey).toBe('2026-01-15');
    expect(plan.tasks.length).toBeGreaterThan(0);
    expect(plan.completedTaskIds).toEqual([]);
    expect(plan.progressPercent).toBe(0);
    expect(plan.totalEcoPoints).toBeGreaterThan(0);
  });

  it('ignores completed ids that are not part of the filtered plan', () => {
    const plan = buildRoutinePlan(DEFAULT_PROFILE, ['task-that-does-not-exist'], '2026-01-15');
    expect(plan.completedTaskIds).toEqual([]);
  });

  it('computes percentage and points for completed tasks', () => {
    const plan = buildRoutinePlan(DEFAULT_PROFILE, ALL_TASK_IDS, '2026-01-15');
    expect(plan.progressPercent).toBe(100);
    expect(plan.completedEcoPoints).toBe(plan.totalEcoPoints);
  });
});

describe('nextOpenTask / countCompletedPeriods', () => {
  it('returns the first unfinished task', () => {
    const plan = buildRoutinePlan(DEFAULT_PROFILE, [], '2026-01-15');
    expect(nextOpenTask(plan)?.id).toBe(plan.tasks[0]?.id);
  });

  it('returns undefined when everything is done', () => {
    const plan = buildRoutinePlan(DEFAULT_PROFILE, ALL_TASK_IDS, '2026-01-15');
    expect(nextOpenTask(plan)).toBeUndefined();
  });

  it('counts distinct periods with completions', () => {
    const empty = buildRoutinePlan(DEFAULT_PROFILE, [], '2026-01-15');
    expect(countCompletedPeriods(empty)).toBe(0);

    const full = buildRoutinePlan(DEFAULT_PROFILE, ALL_TASK_IDS, '2026-01-15');
    expect(countCompletedPeriods(full)).toBeGreaterThan(0);
  });
});

describe('computeStreak', () => {
  it('returns 0 when there is no history', () => {
    expect(computeStreak({}, DEFAULT_PROFILE)).toBe(0);
  });

  it('counts consecutive days where at least half the plan was completed', () => {
    const records: Record<string, string[]> = {
      [dayKey(0)]: ALL_TASK_IDS,
      [dayKey(-1)]: ALL_TASK_IDS,
      [dayKey(-2)]: ALL_TASK_IDS,
    };
    expect(computeStreak(records, DEFAULT_PROFILE)).toBe(3);
  });

  it('does not let an incomplete today break the streak', () => {
    const records: Record<string, string[]> = {
      [dayKey(0)]: [],
      [dayKey(-1)]: ALL_TASK_IDS,
      [dayKey(-2)]: ALL_TASK_IDS,
    };
    expect(computeStreak(records, DEFAULT_PROFILE)).toBe(2);
  });

  it('stops at a gap in the history', () => {
    const records: Record<string, string[]> = {
      [dayKey(0)]: ALL_TASK_IDS,
      [dayKey(-1)]: ALL_TASK_IDS,
      [dayKey(-3)]: ALL_TASK_IDS,
    };
    expect(computeStreak(records, DEFAULT_PROFILE)).toBe(2);
  });
});
