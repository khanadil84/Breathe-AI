import type { ReactNode } from 'react';
import { Card, CardHeader } from './Card';
import { ErrorState, LoadingState } from './States';
import { cn } from '../../utils/cn';

export interface ChartCardProps {
  title: string;
  description?: string;
  action?: ReactNode;
  isLoading?: boolean;
  error?: string | null;
  onRetry?: () => void;
  children: ReactNode;
  className?: string;
  /** Height passed to Recharts ResponsiveContainer wrappers. */
  height?: number;
}

/**
 * Standardised chart surface: header + loading + error + retry + content.
 * Every chart in the app renders through this wrapper.
 */
export function ChartCard({
  title,
  description,
  action,
  isLoading = false,
  error = null,
  onRetry,
  children,
  className,
  height = 260,
}: ChartCardProps) {
  return (
    <Card className={cn('p-6', className)}>
      <CardHeader title={title} description={description} action={action} className="mb-5" />
      {isLoading ? (
        <LoadingState label={`Loading ${title.toLowerCase()}…`} rows={3} className="border-0 shadow-none" />
      ) : error ? (
        <ErrorState message={error} onRetry={onRetry} className="border-0 shadow-none" />
      ) : (
        <div style={{ height }} className="w-full">
          {children}
        </div>
      )}
    </Card>
  );
}
