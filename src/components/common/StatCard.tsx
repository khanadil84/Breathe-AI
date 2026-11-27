import type { ReactNode } from 'react';
import { cn } from '../../utils/cn';

export interface StatCardProps {
  label: string;
  value: string;
  unit?: string;
  hint?: string;
  icon?: ReactNode;
  tone?: 'default' | 'good' | 'warn' | 'bad';
  className?: string;
}

const TONE_STYLES: Record<NonNullable<StatCardProps['tone']>, string> = {
  default: 'text-charcoal-800',
  good: 'text-forest-600',
  warn: 'text-amber-600',
  bad: 'text-red-600',
};

/** Compact metric tile used across Command Center, Impact and Community. */
export function StatCard({ label, value, unit, hint, icon, tone = 'default', className }: StatCardProps) {
  return (
    <div className={cn('card flex items-start gap-4 p-5', className)}>
      {icon ? (
        <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-mint-100 text-forest-600">
          {icon}
        </span>
      ) : null}
      <div className="min-w-0">
        <p className="text-xs font-semibold uppercase tracking-wide text-charcoal-400">{label}</p>
        <p className={cn('mt-1 text-2xl font-semibold tracking-tight', TONE_STYLES[tone])}>
          {value}
          {unit ? <span className="ml-1 text-sm font-medium text-charcoal-400">{unit}</span> : null}
        </p>
        {hint ? <p className="mt-1 truncate text-xs text-charcoal-500">{hint}</p> : null}
      </div>
    </div>
  );
}
