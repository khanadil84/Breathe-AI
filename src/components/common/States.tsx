import type { ReactNode } from 'react';
import { AlertTriangle, Inbox, RefreshCw } from 'lucide-react';
import { Button } from './Button';
import { cn } from '../../utils/cn';

interface StateBlockProps {
  icon: ReactNode;
  title: string;
  message: string;
  action?: ReactNode;
  className?: string;
}

function StateBlock({ icon, title, message, action, className }: StateBlockProps) {
  return (
    <div className={cn('card grid place-items-center px-6 py-12 text-center', className)}>
      <span className="mb-4 grid size-14 place-items-center rounded-3xl bg-mint-100 text-forest-600">
        {icon}
      </span>
      <h3 className="text-base font-semibold text-charcoal-800">{title}</h3>
      <p className="mt-2 max-w-md text-sm leading-relaxed text-charcoal-500">{message}</p>
      {action ? <div className="mt-5">{action}</div> : null}
    </div>
  );
}

export interface LoadingStateProps {
  label?: string;
  rows?: number;
  className?: string;
}

/** Skeleton loader for data-driven cards. */
export function LoadingState({ label = 'Loading demo data…', rows = 3, className }: LoadingStateProps) {
  return (
    <div className={cn('card space-y-4 p-6', className)} role="status" aria-live="polite">
      <div className="flex items-center gap-3">
        <span className="size-4 animate-spin rounded-full border-2 border-forest-500 border-t-transparent" />
        <span className="text-sm font-medium text-charcoal-500">{label}</span>
      </div>
      <div className="space-y-3" aria-hidden="true">
        {Array.from({ length: rows }, (_, index) => (
          <div
            key={index}
            className="h-12 animate-shimmer rounded-2xl bg-gradient-to-r from-charcoal-100 via-charcoal-50 to-charcoal-100"
          />
        ))}
      </div>
    </div>
  );
}

export interface ErrorStateProps {
  title?: string;
  message: string;
  onRetry?: () => void;
  className?: string;
}

/** Failure surface with a retry affordance — used by every module. */
export function ErrorState({ title = 'Could not load demo data', message, onRetry, className }: ErrorStateProps) {
  return (
    <StateBlock
      className={className}
      icon={<AlertTriangle className="size-6" />}
      title={title}
      message={message}
      action={
        onRetry ? (
          <Button variant="secondary" icon={<RefreshCw className="size-4" />} onClick={onRetry}>
            Retry
          </Button>
        ) : undefined
      }
    />
  );
}

export interface EmptyStateProps {
  title: string;
  message: string;
  action?: ReactNode;
  className?: string;
}

export function EmptyState({ title, message, action, className }: EmptyStateProps) {
  return <StateBlock className={className} icon={<Inbox className="size-6" />} title={title} message={message} action={action} />;
}
