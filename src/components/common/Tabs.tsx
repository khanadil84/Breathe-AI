import { cn } from '../../utils/cn';

export interface TabOption<T extends string> {
  value: T;
  label: string;
  icon?: React.ReactNode;
}

export interface TabsProps<T extends string> {
  options: TabOption<T>[];
  value: T;
  onChange: (value: T) => void;
  ariaLabel: string;
  className?: string;
}

/** Segmented control used for module-level view switching. */
export function Tabs<T extends string>({ options, value, onChange, ariaLabel, className }: TabsProps<T>) {
  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className={cn(
        'inline-flex max-w-full flex-wrap items-center gap-1 rounded-2xl border border-charcoal-100 bg-white/80 p-1 shadow-card',
        className,
      )}
    >
      {options.map((option) => {
        const active = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(option.value)}
            className={cn(
              'focus-ring inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition-all duration-200',
              active
                ? 'gradient-forest text-white shadow-sm'
                : 'text-charcoal-500 hover:bg-charcoal-50 hover:text-charcoal-700',
            )}
          >
            {option.icon}
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
