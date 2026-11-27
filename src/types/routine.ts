export type RoutinePeriod = 'morning' | 'afternoon' | 'evening' | 'night';

export type RoutineCategory =
  | 'protection'
  | 'ventilation'
  | 'exercise'
  | 'commuting'
  | 'energy'
  | 'hydration';

export interface RoutineTask {
  id: string;
  period: RoutinePeriod;
  title: string;
  detail: string;
  category: RoutineCategory;
  /** Approximate time required to complete, in minutes. */
  minutes: number;
  /** Environmental value attributed to completing the task (demo metric). */
  ecoPoints: number;
  /** Optional predicate key so tasks can adapt to the household profile. */
  appliesWhen?: 'has-purifier' | 'no-purifier' | 'has-children' | 'has-elderly';
}

export interface RoutinePeriodMeta {
  key: RoutinePeriod;
  label: string;
  window: string;
  summary: string;
}

export interface RoutineProgress {
  /** ISO date (YYYY-MM-DD) the completion set belongs to. */
  dateKey: string;
  completedTaskIds: string[];
}

export interface RoutineDayPlan {
  dateKey: string;
  tasks: RoutineTask[];
  completedTaskIds: string[];
  progressPercent: number;
  completedEcoPoints: number;
  totalEcoPoints: number;
}
