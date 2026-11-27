import { useState } from 'react';
import { CheckCheck, RotateCcw } from 'lucide-react';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useProfile, useRoutine } from '../app/providers/AppProviders';
import { buildRoutinePlan, computeStreak } from '../services/routineService';
import { ROUTINE_PERIODS } from '../data/mock/routines';
import { CURRENT_CONDITIONS } from '../data/mock/aqi';
import { toDateKey } from '../utils/date';
import { PageHeader } from '../components/common/PageHeader';
import { Button } from '../components/common/Button';
import { DemoBadge } from '../components/common/Badge';
import { ConfirmDialog } from '../components/common/ConfirmDialog';
import { EmptyState } from '../components/common/States';
import { RoutinePeriodSection, RoutineProgressCard } from '../components/planner/RoutineCards';
import { RoutineGuidance } from '../components/planner/RoutineGuidance';

/**
 * Module 3 — Smart Daily Routine.
 * Interactive morning-to-night checklist with progress, streak and guidance.
 */
export default function DailyRoutinePage() {
  useDocumentTitle('Daily Routine');
  const { profile } = useProfile();
  const { records, completedFor, toggleTask, resetDay, setCompleted } = useRoutine();
  const [confirmReset, setConfirmReset] = useState(false);

  const dateKey = toDateKey();
  const plan = buildRoutinePlan(profile, completedFor(dateKey), dateKey);
  const streak = computeStreak(records, profile, dateKey);
  const allTaskIds = plan.tasks.map((task) => task.id);
  const allComplete = allTaskIds.length > 0 && plan.completedTaskIds.length === allTaskIds.length;

  const handleMarkAll = () => {
    if (allComplete) setConfirmReset(true);
    else setCompleted(allTaskIds, dateKey);
  };

  const handleToggle = (taskId: string) => toggleTask(taskId, dateKey);

  return (
    <div className="animate-fade-up space-y-6">
      <PageHeader
        eyebrow="Module 03 · Smart Daily Routine"
        title="A clean-air plan for every hour"
        description="Four periods, adaptive tasks and a live completion record — saved locally on this device."
        actions={
          <>
            <DemoBadge />
            <Button variant="secondary" icon={<CheckCheck className="size-4" />} onClick={handleMarkAll}>
              {allComplete ? 'Reset all' : 'Mark all done'}
            </Button>
            <Button variant="ghost" icon={<RotateCcw className="size-4" />} onClick={() => setConfirmReset(true)}>
              Reset
            </Button>
          </>
        }
      />

      <div className="grid gap-6 xl:grid-cols-[340px_minmax(0,1fr)]">
        <RoutineProgressCard plan={plan} streak={streak} onReset={() => setConfirmReset(true)} />

        <div className="space-y-6">
          {plan.tasks.length === 0 ? (
            <EmptyState
              title="No routine tasks for this profile"
              message="Your household profile filters out every task. Update the profile in Module 08 to restore the plan."
            />
          ) : (
            ROUTINE_PERIODS.map((period) => (
              <RoutinePeriodSection
                key={period.key}
                period={period}
                plan={plan}
                onToggle={handleToggle}
              />
            ))
          )}
        </div>
      </div>

      <RoutineGuidance profile={profile} aqi={CURRENT_CONDITIONS.aqi} />

      <ConfirmDialog
        open={confirmReset}
        title="Reset today’s routine?"
        message="All task completions recorded for today will be cleared. Your streak history for previous days is kept."
        confirmLabel="Reset day"
        destructive
        onConfirm={() => {
          resetDay(dateKey);
          setConfirmReset(false);
        }}
        onCancel={() => setConfirmReset(false)}
      />
    </div>
  );
}
