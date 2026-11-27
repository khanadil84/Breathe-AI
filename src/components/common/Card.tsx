import type { ReactNode } from 'react';
import { cn } from '../../utils/cn';

export interface CardProps {
  children: ReactNode;
  className?: string;
  /** Adds hover lift styling for interactive cards. */
  interactive?: boolean;
  as?: 'div' | 'section' | 'article';
}

/** Rounded elevated surface used by every module. */
export function Card({ children, className, interactive = false, as = 'section' }: CardProps) {
  const Tag = as;
  return <Tag className={cn('card', interactive && 'card-hover', className)}>{children}</Tag>;
}

export interface CardHeaderProps {
  title: string;
  description?: string;
  action?: ReactNode;
  icon?: ReactNode;
  className?: string;
}

export function CardHeader({ title, description, action, icon, className }: CardHeaderProps) {
  return (
    <div className={cn('flex items-start justify-between gap-4', className)}>
      <div className="flex items-start gap-3">
        {icon ? (
          <span className="grid size-10 shrink-0 place-items-center rounded-2xl bg-mint-100 text-forest-600">
            {icon}
          </span>
        ) : null}
        <div>
          <h2 className="card-title">{title}</h2>
          {description ? (
            <p className="mt-1 text-sm leading-relaxed text-charcoal-500">{description}</p>
          ) : null}
        </div>
      </div>
      {action}
    </div>
  );
}
