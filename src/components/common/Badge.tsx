import type { ReactNode } from 'react';
import { cn } from '../../utils/cn';
import { usePreferences } from '../../app/providers/AppProviders';

export type BadgeTone = 'neutral' | 'demo' | 'success' | 'warning' | 'danger' | 'info' | 'brand';

const TONE_CLASSES: Record<BadgeTone, string> = {
  neutral: 'bg-charcoal-100 text-charcoal-600',
  demo: 'bg-amber-50 text-amber-700 ring-1 ring-amber-200',
  success: 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200',
  warning: 'bg-orange-50 text-orange-700 ring-1 ring-orange-200',
  danger: 'bg-red-50 text-red-700 ring-1 ring-red-200',
  info: 'bg-sky-50 text-sky-700 ring-1 ring-sky-200',
  brand: 'bg-mint-100 text-forest-700 ring-1 ring-forest-200',
};

export interface BadgeProps {
  children: ReactNode;
  tone?: BadgeTone;
  className?: string;
  icon?: ReactNode;
}

export function Badge({ children, tone = 'neutral', className, icon }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold leading-none',
        TONE_CLASSES[tone],
        className,
      )}
    >
      {icon}
      {children}
    </span>
  );
}

/**
 * The persistent "DEMO DATA" marker.
 * Hidden when the user disables demo labels in Settings.
 */
export function DemoBadge({ className, label = 'DEMO DATA' }: { className?: string; label?: string }) {
  const { preferences } = usePreferences();
  if (!preferences.showDemoLabels) return null;
  return (
    <Badge tone="demo" className={className} icon={<span className="size-1.5 rounded-full bg-amber-500" />}>
      {label}
    </Badge>
  );
}
