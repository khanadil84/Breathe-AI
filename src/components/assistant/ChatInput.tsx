import { useRef, useState, type FormEvent, type KeyboardEvent } from 'react';
import { Send, Trash2 } from 'lucide-react';
import { Button } from '../common/Button';
import { PROFILE_LIMITS, validateAssistantQuery } from '../../utils/validation';
import { cn } from '../../utils/cn';

export interface ChatInputProps {
  onSend: (text: string) => void;
  disabled?: boolean;
}

/**
 * Composer with client-side validation, character budget and
 * Enter-to-send / Shift+Enter-to-newline behaviour.
 */
export function ChatInput({ onSend, disabled = false }: ChatInputProps) {
  const [value, setValue] = useState('');
  const [error, setError] = useState<string | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const result = validateAssistantQuery(value);
    if (!result.ok) {
      setError(result.error ?? 'Invalid question.');
      return;
    }
    setError(null);
    setValue('');
    onSend(result.value);
    textareaRef.current?.focus();
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      handleSubmit(event as unknown as FormEvent);
    }
  };

  const remaining = PROFILE_LIMITS.messageMax - value.length;

  return (
    <form onSubmit={handleSubmit} className="space-y-2">
      <div
        className={cn(
          'flex items-end gap-2 rounded-3xl border bg-white p-2 shadow-card transition-colors',
          error ? 'border-red-300' : 'border-charcoal-200 focus-within:border-forest-400',
        )}
      >
        <label htmlFor="assistant-prompt" className="sr-only">
          Ask Breathe AI
        </label>
        <textarea
          id="assistant-prompt"
          ref={textareaRef}
          rows={2}
          value={value}
          disabled={disabled}
          maxLength={PROFILE_LIMITS.messageMax + 1}
          onChange={(event) => {
            setValue(event.target.value);
            if (error) setError(null);
          }}
          onKeyDown={handleKeyDown}
          placeholder="Ask about smog, masks, ventilation, commuting, CO₂…"
          className="max-h-40 min-h-[3rem] flex-1 resize-none bg-transparent px-3 py-2 text-sm text-charcoal-700 placeholder:text-charcoal-400 focus:outline-none disabled:cursor-not-allowed"
        />
        <Button
          type="submit"
          size="sm"
          disabled={disabled || value.trim().length === 0}
          icon={<Send className="size-4" />}
          aria-label="Send message"
        >
          Send
        </Button>
      </div>

      <div className="flex items-center justify-between gap-3 px-2 text-[11px]">
        <p className={cn('font-medium', error ? 'text-red-600' : 'text-charcoal-400')} role={error ? 'alert' : undefined}>
          {error ?? 'Enter to send · Shift+Enter for a new line'}
        </p>
        <span className={cn(remaining < 40 ? 'font-semibold text-amber-600' : 'text-charcoal-400')}>
          {remaining} left
        </span>
      </div>
    </form>
  );
}

export interface ChatToolbarProps {
  onClear: () => void;
  messageCount: number;
  disabled?: boolean;
}

/** Above-the-chat utilities: message count and clear action. */
export function ChatToolbar({ onClear, messageCount, disabled = false }: ChatToolbarProps) {
  return (
    <div className="flex items-center justify-between gap-3">
      <p className="text-xs text-charcoal-400">
        {messageCount} message{messageCount === 1 ? '' : 's'} · stored on this device only
      </p>
      <Button
        variant="ghost"
        size="sm"
        icon={<Trash2 className="size-3.5" />}
        onClick={onClear}
        disabled={disabled || messageCount === 0}
      >
        Clear chat
      </Button>
    </div>
  );
}
