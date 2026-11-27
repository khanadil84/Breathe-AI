import type { HouseholdProfile } from '../types/profile';
import type { RoutineDayPlan, RoutineTask } from '../types/routine';
import { ROUTINE_TASKS } from '../data/mock/routines';
import { toDateKey } from '../utils/date';

/** Applies profile-specific inclusion rules to a routine task. */
export function taskAppliesTo(task: RoutineTask, profile: HouseholdProfile): boolean {
  switch (task.appliesWhen) {
    case 'has-purifier':
      return profile.hasAirPurifier;
    case 'no-purifier':
      return !profile.hasAirPurifier;
    case 'has-children':
      return profile.childrenCount > 0;
    case 'has-elderly':
      return profile.elderlyCount > 0;
    default:
      return true;
  }
}

/**
 * Builds the current day's plan, filtered by profile and merged with the
 * completion set stored for that date.
 */
export function buildRoutinePlan(
  profile: HouseholdProfile,
  completedTaskIds: readonly string[],
  dateKey: string = toDateKey(),
  catalogue: readonly RoutineTask[] = ROUTINE_TASKS,
): RoutineDayPlan {
  const tasks = catalogue.filter((task) => taskAppliesTo(task, profile));
  const validIds = new Set(tasks.map((task) => task.id));
  const completed = completedTaskIds.filter((id) => validIds.has(id));

  const totalEcoPoints = tasks.reduce((total, task) => total + task.ecoPoints, 0);
  const completedEcoPoints = tasks
    .filter((task) => completed.includes(task.id))
    .reduce((total, task) => total + task.ecoPoints, 0);

  const progressPercent =
    tasks.length === 0 ? 0 : Math.round((completed.length / tasks.length) * 100);

  return {
    dateKey,
    tasks,
    completedTaskIds: completed,
    progressPercent,
    completedEcoPoints,
    totalEcoPoints,
  };
}

/** Number of periods with at least one completed task — drives the streak hint. */
export function countCompletedPeriods(
  plan: RoutineDayPlan,
  catalogue: readonly RoutineTask[] = ROUTINE_TASKS,
): number {
  const periods = new Set(
    catalogue
      .filter((task) => plan.completedTaskIds.includes(task.id))
      .map((task) => task.period),
  );
  return periods.size;
}

/** Suggests the next unfinished task so the planner has a clear "do this now". */
export function nextOpenTask(plan: RoutineDayPlan): RoutineTask | undefined {
  return plan.tasks.find((task) => !plan.completedTaskIds.includes(task.id));
}

/**
 * Counts consecutive days (ending today) where at least half the plan was
 * completed. A day still in progress never breaks the streak.
 */
export function computeStreak(
  records: Record<string, string[]>,
  profile: HouseholdProfile,
  todayKey: string = toDateKey(),
): number {
  const cursor = new Date(`${todayKey}T00:00:00`);
  if (Number.isNaN(cursor.getTime())) return 0;

  let streak = 0;
  for (let checked = 0; checked < 366; checked += 1) {
    const key = toDateKey(cursor);
    const plan = buildRoutinePlan(profile, records[key] ?? [], key);
    const complete = plan.tasks.length > 0 && plan.progressPercent >= 50;

    if (!complete) {
      if (key === todayKey) {
        cursor.setDate(cursor.getDate() - 1);
        continue;
      }
      break;
    }

    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}
