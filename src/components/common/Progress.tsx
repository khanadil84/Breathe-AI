import { cn } from '../../utils/cn';

export interface ProgressBarProps {
  value: number;
  label?: string;
  tone?: 'brand' | 'success' | 'warning' | 'danger';
  className?: string;
  showValue?: boolean;
}

const TONE_CLASSES: Record<NonNullable<ProgressBarProps['tone']>, string> = {
  brand: 'bg-forest-500',
  success: 'bg-emerald-500',
  warning: 'bg-amber-500',
  danger: 'bg-red-500',
};

/** Determinate progress bar with an optional percentage readout. */
export function ProgressBar({ value, label, tone = 'brand', className, showValue = true }: ProgressBarProps) {
  const clamped = Math.min(100, Math.max(0, Number.isFinite(value) ? value : 0));

  return (
    <div className={cn('space-y-1.5', className)}>
      {label || showValue ? (
        <div className="flex items-center justify-between text-xs font-medium text-charcoal-500">
          <span>{label}</span>
          {showValue ? <span className="text-forest-600">{Math.round(clamped)}%</span> : null}
        </div>
      ) : null}
      <div
        role="progressbar"
        aria-valuenow={Math.round(clamped)}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={label ?? 'Progress'}
        className="h-2 w-full overflow-hidden rounded-full bg-charcoal-100"
      >
        <div
          className={cn('h-full rounded-full transition-all duration-500 ease-out', TONE_CLASSES[tone])}
          style={{ width: `${clamped}%` }}
        />
      </div>
    </div>
  );
}

export interface ProgressRingProps {
  value: number;
  size?: number;
  stroke?: number;
  label?: string;
  className?: string;
}

/** SVG ring used by the daily routine dashboard. */
export function ProgressRing({ value, size = 120, stroke = 10, label, className }: ProgressRingProps) {
  const clamped = Math.min(100, Math.max(0, Number.isFinite(value) ? value : 0));
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (clamped / 100) * circumference;

  return (
    <div className={cn('relative inline-grid place-items-center', className)} style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90" aria-hidden="true">
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="#eceef2" strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="#2d6a4f"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className="transition-all duration-700 ease-out"
        />
      </svg>
      <div className="absolute inset-0 grid place-items-center text-center">
        <div>
          <p className="text-2xl font-semibold tracking-tight text-charcoal-800">{Math.round(clamped)}%</p>
          {label ? <p className="text-[11px] font-medium uppercase tracking-wide text-charcoal-400">{label}</p> : null}
        </div>
      </div>
    </div>
  );
}
