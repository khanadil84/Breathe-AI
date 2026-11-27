import { Bot, Sparkles, User } from 'lucide-react';
import type { AssistantMessage } from '../../types/assistant';
import { Badge } from '../common/Badge';
import { cn } from '../../utils/cn';

interface InsightRowProps {
  value: string;
  tone: 'action' | 'reasoning' | 'benefit' | 'limitation';
}

const INSIGHT_STYLES: Record<InsightRowProps['tone'], { dot: string; label: string }> = {
  action: { dot: 'bg-forest-500', label: 'Recommended action' },
  reasoning: { dot: 'bg-sky-500', label: 'Why this works' },
  benefit: { dot: 'bg-emerald-500', label: 'Potential benefit' },
  limitation: { dot: 'bg-amber-500', label: 'Limitations' },
};

function InsightRow({ value, tone }: InsightRowProps) {
  const style = INSIGHT_STYLES[tone];
  return (
    <div className="rounded-2xl bg-charcoal-50/80 p-3">
      <p className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-wider text-charcoal-500">
        <span className={cn('size-1.5 rounded-full', style.dot)} aria-hidden="true" />
        {style.label}
      </p>
      <p className="mt-1.5 text-xs leading-relaxed text-charcoal-600">{value}</p>
    </div>
  );
}

export interface MessageBubbleProps {
  message: AssistantMessage;
}

/**
 * Renders a single conversation turn.
 * Assistant replies always expose the four-part insight structure.
 */
export function MessageBubble({ message }: MessageBubbleProps) {
  const isUser = message.role === 'user';

  if (isUser) {
    return (
      <li className="flex justify-end">
        <div className="max-w-[85%] rounded-3xl rounded-br-lg bg-forest-700 px-4 py-3 text-sm leading-relaxed text-white shadow-sm sm:max-w-[70%]">
          {message.text}
        </div>
      </li>
    );
  }

  return (
    <li className="flex justify-start">
      <div className="max-w-full sm:max-w-[85%]">
        <div className="flex items-center gap-2 text-[11px] font-semibold text-charcoal-400">
          <span className="grid size-7 place-items-center rounded-full bg-forest-700 text-white">
            <Bot className="size-4" aria-hidden="true" />
          </span>
          Breathe AI
          <Badge tone="demo">Simulated</Badge>
          {message.topic ? <Badge tone="brand">{message.topic.replace('-', ' ')}</Badge> : null}
        </div>

        <div className="card mt-2 p-4">
          <p className="text-sm leading-relaxed text-charcoal-700">{message.text}</p>

          {message.insight ? (
            <div className="mt-3 space-y-2">
              <InsightRow value={message.insight.action} tone="action" />
              <InsightRow value={message.insight.reasoning} tone="reasoning" />
              <InsightRow value={message.insight.benefit} tone="benefit" />
              <InsightRow value={message.insight.limitation} tone="limitation" />
            </div>
          ) : null}
        </div>
      </div>
    </li>
  );
}

export interface TypingIndicatorProps {
  visible: boolean;
}

/** Animated "assistant is composing" row. */
export function TypingIndicator({ visible }: TypingIndicatorProps) {
  if (!visible) return null;
  return (
    <li className="flex items-center gap-2 text-xs font-medium text-charcoal-400" aria-live="polite">
      <span className="grid size-7 place-items-center rounded-full bg-forest-700 text-white">
        <Sparkles className="size-4 animate-pulse-soft" aria-hidden="true" />
      </span>
      <span className="rounded-2xl bg-white px-3 py-2 shadow-sm">
        Local engine is composing a reply…
      </span>
    </li>
  );
}

export interface ConversationStarterProps {
  onStart: (question: string) => void;
}

/** Empty-state prompt that seeds the first exchange. */
export function ConversationStarter({ onStart }: ConversationStarterProps) {
  return (
    <li className="flex justify-start">
      <div className="card max-w-lg p-5">
        <span className="grid size-10 place-items-center rounded-2xl bg-mint-100 text-forest-600">
          <User className="size-5" aria-hidden="true" />
        </span>
        <p className="mt-3 text-sm font-semibold text-charcoal-800">Ask me anything about clean air</p>
        <p className="mt-1 text-xs leading-relaxed text-charcoal-500">
          I answer from a local knowledge base using your saved household profile and the demo AQI
          reading. Every reply explains the action, the reasoning, the benefit and the limitations.
        </p>
        <button
          type="button"
          onClick={() => onStart('How bad is the winter smog right now?')}
          className="focus-ring mt-4 rounded-2xl bg-mint-100 px-4 py-2 text-xs font-semibold text-forest-700 transition-colors hover:bg-mint-200"
        >
          Start with today’s smog
        </button>
      </div>
    </li>
  );
}
