import { useId, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes } from 'react';
import { cn } from '../../utils/cn';

const CONTROL_CLASSES =
  'focus-ring w-full rounded-2xl border border-charcoal-200 bg-white px-4 text-sm text-charcoal-800 ' +
  'placeholder:text-charcoal-400 transition-colors hover:border-charcoal-300 focus:border-forest-400 ' +
  'disabled:cursor-not-allowed disabled:bg-charcoal-50 disabled:text-charcoal-400';

export interface FieldProps {
  label: string;
  error?: string;
  hint?: string;
  htmlFor?: string;
  children: ReactNode;
  className?: string;
}

/** Label + control + validation message wrapper. */
export function Field({ label, error, hint, htmlFor, children, className }: FieldProps) {
  return (
    <div className={cn('space-y-1.5', className)}>
      <label htmlFor={htmlFor} className="text-xs font-semibold uppercase tracking-wide text-charcoal-500">
        {label}
      </label>
      {children}
      {error ? (
        <p role="alert" className="text-xs font-medium text-red-600">
          {error}
        </p>
      ) : hint ? (
        <p className="text-xs text-charcoal-400">{hint}</p>
      ) : null}
    </div>
  );
}

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  hint?: string;
}

export function Input({ label, error, hint, className, id, ...rest }: InputProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const control = <input id={inputId} aria-invalid={Boolean(error)} className={cn(CONTROL_CLASSES, 'h-11', className)} {...rest} />;

  if (!label) return control;

  return (
    <Field label={label} error={error} hint={hint} htmlFor={inputId}>
      {control}
    </Field>
  );
}

export interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
  hint?: string;
  options: Array<{ value: string; label: string }>;
}

export function Select({ label, error, hint, className, id, options, ...rest }: SelectProps) {
  const generatedId = useId();
  const selectId = id ?? generatedId;
  const control = (
    <select id={selectId} aria-invalid={Boolean(error)} className={cn(CONTROL_CLASSES, 'h-11 appearance-none', className)} {...rest}>
      {options.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
  );

  if (!label) return control;

  return (
    <Field label={label} error={error} hint={hint} htmlFor={selectId}>
      {control}
    </Field>
  );
}
