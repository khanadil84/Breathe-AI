import { CheckCheck, Moon, RotateCcw, Sun, Sunrise, Sunset } from 'lucide-react';
import type { RoutineDayPlan, RoutinePeriod, RoutinePeriodMeta } from '../../types/routine';
import { Card, CardHeader } from '../common/Card';
import { Button } from '../common/Button';
import { ProgressRing } from '../common/Progress';
import { Badge, DemoBadge } from '../common/Badge';
import { nextOpenTask } from '../../services/routineService';
import { cn } from '../../utils/cn';

const PERIOD_ICONS: Record<RoutinePeriod, typeof Sun> = {
  morning: Sunrise,
  afternoon: Sun,
  evening: Sunset,
  night: Moon,
};

export interface RoutineProgressCardProps {
  plan: RoutineDayPlan;
  streak: number;
  onReset: () => void;
}

/** Daily progress ring, streak and "next up" guidance. */
export function RoutineProgressCard({ plan, streak, onReset }: RoutineProgressCardProps) {
  const next = nextOpenTask(plan);

  return (
    <Card className="p-6">
      <CardHeader
        title="Daily progress"
        description={`${plan.completedTaskIds.length} of ${plan.tasks.length} tasks complete`}
        action={<DemoBadge />}
        className="mb-5"
      />
      <div className="flex flex-col items-center gap-6 sm:flex-row">
        <ProgressRing value={plan.progressPercent} label="complete" />
        <div className="w-full flex-1 space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-2xl bg-mint-50 p-3 text-center ring-1 ring-forest-100">
              <p className="text-xl font-semibold text-forest-700">{plan.completedEcoPoints}</p>
              <p className="text-[10px] font-semibold uppercase tracking-wide text-forest-500">
                of {plan.totalEcoPoints} eco points
              </p>
            </div>
            <div className="rounded-2xl bg-charcoal-50 p-3 text-center">
              <p className="text-xl font-semibold text-charcoal-700">{streak}</p>
              <p className="text-[10px] font-semibold uppercase tracking-wide text-charcoal-400">
                day streak
              </p>
            </div>
          </div>

          {next ? (
            <div className="rounded-2xl border border-forest-100 bg-white p-3">
              <p className="text-[10px] font-bold uppercase tracking-wide text-forest-600">Up next</p>
              <p className="mt-1 text-sm font-semibold text-charcoal-800">{next.title}</p>
              <p className="mt-0.5 text-xs text-charcoal-500">{next.detail}</p>
            </div>
          ) : (
            <div className="rounded-2xl border border-emerald-100 bg-emerald-50 p-3">
              <p className="text-sm font-semibold text-emerald-700">All clear for today</p>
              <p className="mt-0.5 text-xs text-emerald-600">
                Every task in today’s plan is complete. Reset anytime to re-run the checklist.
              </p>
            </div>
          )}

          <Button variant="secondary" size="sm" icon={<RotateCcw className="size-3.5" />} onClick={onReset}>
            Reset today
          </Button>
        </div>
      </div>
    </Card>
  );
}

export interface RoutinePeriodSectionProps {
  period: RoutinePeriodMeta;
  plan: RoutineDayPlan;
  onToggle: (taskId: string) => void;
}

/** Single period block with its interactive task list. */
export function RoutinePeriodSection({ period, plan, onToggle }: RoutinePeriodSectionProps) {
  const Icon = PERIOD_ICONS[period.key];
  const tasks = plan.tasks.filter((task) => task.period === period.key);
  const completed = tasks.filter((task) => plan.completedTaskIds.includes(task.id));
  const percent = tasks.length === 0 ? 0 : Math.round((completed.length / tasks.length) * 100);

  return (
    <Card className="overflow-hidden p-0">
      <div className="flex flex-wrap items-center justify-between gap-3 bg-gradient-to-r from-forest-700/95 to-forest-500/90 px-6 py-4 text-white">
        <div className="flex items-center gap-3">
          <span className="grid size-9 place-items-center rounded-xl bg-white/15">
            <Icon className="size-5" aria-hidden="true" />
          </span>
          <div>
            <p className="text-sm font-semibold">{period.label}</p>
            <p className="text-[11px] text-mint-200">{period.window}</p>
          </div>
        </div>
        <div className="text-right">
          <p className="text-xs font-semibold">{percent}% done</p>
          <p className="text-[11px] text-mint-200/80">{period.summary}</p>
        </div>
      </div>

      <ul className="divide-y divide-charcoal-100">
        {tasks.map((task) => {
          const checked = plan.completedTaskIds.includes(task.id);
          return (
            <li key={task.id}>
              <label
                className={cn(
                  'flex cursor-pointer items-start gap-4 px-6 py-4 transition-colors',
                  checked ? 'bg-mint-50/70' : 'hover:bg-charcoal-50/70',
                )}
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => onToggle(task.id)}
                  className="peer sr-only"
                  aria-label={`Mark "${task.title}" as complete`}
                />
                <span
                  aria-hidden="true"
                  className={cn(
                    'mt-0.5 grid size-6 shrink-0 place-items-center rounded-lg border-2 transition-all duration-200',
                    checked
                      ? 'border-forest-500 bg-forest-500 text-white'
                      : 'border-charcoal-200 bg-white peer-focus-visible:ring-2 peer-focus-visible:ring-forest-500',
                  )}
                >
                  {checked ? <CheckCheck className="size-3.5" /> : null}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex flex-wrap items-center gap-2">
                    <span
                      className={cn(
                        'text-sm font-semibold',
                        checked ? 'text-charcoal-400 line-through' : 'text-charcoal-800',
                      )}
                    >
                      {task.title}
                    </span>
                    <Badge tone="neutral">{task.category}</Badge>
                    {checked ? <Badge tone="success">done</Badge> : null}
                  </span>
                  <span className="mt-1 block text-xs leading-relaxed text-charcoal-500">
                    {task.detail}
                  </span>
                </span>
                <span className="shrink-0 text-right">
                  <span className="block text-xs font-semibold text-charcoal-500">{task.minutes} min</span>
                  <span className="block text-[11px] font-medium text-forest-600">
                    +{task.ecoPoints} pts
                  </span>
                </span>
              </label>
            </li>
          );
        })}
        {tasks.length === 0 ? (
          <li className="px-6 py-6 text-center text-xs text-charcoal-400">
            No tasks apply to your household profile in this period.
          </li>
        ) : null}
      </ul>
    </Card>
  );
}
