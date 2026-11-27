import { useId } from 'react';
import { cn } from '../../utils/cn';

export interface SwitchProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
  description?: string;
  disabled?: boolean;
  className?: string;
}

/** Accessible on/off control used by Settings and Indoor Guardian. */
export function Switch({ checked, onChange, label, description, disabled = false, className }: SwitchProps) {
  const id = useId();

  return (
    <div className={cn('flex items-start justify-between gap-4', className)}>
      <div className="min-w-0">
        <label htmlFor={id} className="cursor-pointer text-sm font-semibold text-charcoal-700">
          {label}
        </label>
        {description ? (
          <p className="mt-0.5 text-xs leading-relaxed text-charcoal-500">{description}</p>
        ) : null}
      </div>
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className={cn(
          'focus-ring relative h-6 w-11 shrink-0 rounded-full transition-colors duration-200',
          checked ? 'bg-forest-500' : 'bg-charcoal-200',
          disabled && 'cursor-not-allowed opacity-50',
        )}
      >
        <span
          className={cn(
            'absolute top-0.5 size-5 rounded-full bg-white shadow transition-transform duration-200',
            checked ? 'translate-x-[22px]' : 'translate-x-0.5',
          )}
        />
      </button>
    </div>
  );
}

export interface SliderProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (value: number) => void;
  unit?: string;
  formatValue?: (value: number) => string;
  className?: string;
  disabled?: boolean;
}

/** Range input with a live value readout — powers the impact calculator. */
export function Slider({
  label,
  value,
  min,
  max,
  step,
  onChange,
  unit,
  formatValue,
  className,
  disabled = false,
}: SliderProps) {
  const id = useId();
  const display = formatValue ? formatValue(value) : String(value);

  return (
    <div className={cn('space-y-2', className)}>
      <div className="flex items-baseline justify-between gap-3">
        <label htmlFor={id} className="text-sm font-semibold text-charcoal-700">
          {label}
        </label>
        <span className="rounded-lg bg-mint-100 px-2 py-0.5 text-sm font-semibold text-forest-700">
          {display}
          {unit ? <span className="ml-1 text-xs font-medium text-forest-500">{unit}</span> : null}
        </span>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        disabled={disabled}
        onChange={(event) => onChange(Number(event.target.value))}
        className="h-2 w-full cursor-pointer appearance-none rounded-full bg-charcoal-100 accent-forest-500"
      />
      <div className="flex justify-between text-[11px] text-charcoal-400">
        <span>{min}</span>
        <span>{max}</span>
      </div>
    </div>
  );
}
