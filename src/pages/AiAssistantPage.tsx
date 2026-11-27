import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, Bot, Cpu, MapPin, ShieldCheck, Trash2, Zap } from 'lucide-react';
import type { AssistantContext, AssistantMessage } from '../types/assistant';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useProfile } from '../app/providers/AppProviders';
import { answer } from '../services/mockAiEngine';
import { SUGGESTED_PROMPTS } from '../data/mock/aiKnowledge';
import { CURRENT_CONDITIONS } from '../data/mock/aqi';
import { readJson, writeJson, STORAGE_KEYS } from '../utils/storage';
import { sanitizeText } from '../utils/validation';
import { relativeTime } from '../utils/date';
import { PageHeader } from '../components/common/PageHeader';
import { Card, CardHeader } from '../components/common/Card';
import { Badge, DemoBadge } from '../components/common/Badge';
import { Button } from '../components/common/Button';
import { ConfirmDialog } from '../components/common/ConfirmDialog';
import { EmptyState } from '../components/common/States';
import { ChatInput, ChatToolbar } from '../components/assistant/ChatInput';
import { SuggestionChips } from '../components/assistant/SuggestionChips';
import {
  ConversationStarter,
  MessageBubble,
  TypingIndicator,
} from '../components/assistant/MessageBubble';

const MAX_STORED_MESSAGES = 30;

/** Restores a persisted conversation, validating every stored record. */
function loadMessages(): AssistantMessage[] {
  const stored = readJson<unknown>(STORAGE_KEYS.chat, []);
  if (!Array.isArray(stored)) return [];
  return stored
    .filter((entry): entry is AssistantMessage => {
      if (typeof entry !== 'object' || entry === null) return false;
      const record = entry as Record<string, unknown>;
      return (
        (record.role === 'user' || record.role === 'assistant') &&
        typeof record.text === 'string' &&
        typeof record.createdAt === 'number'
      );
    })
    .slice(-MAX_STORED_MESSAGES)
    .map((message) => ({ ...message, text: sanitizeText(message.text, 2000) }));
}

function buildId(): string {
  return `msg-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

/**
 * Module 2 — Breathe AI Assistant.
 * Conversational interface over the local mock intelligence engine.
 */
export default function AiAssistantPage() {
  useDocumentTitle('AI Assistant');
  const { profile } = useProfile();

  const [messages, setMessages] = useState<AssistantMessage[]>(loadMessages);
  const [isTyping, setIsTyping] = useState(false);
  const [engineError, setEngineError] = useState<string | null>(null);
  const [confirmClear, setConfirmClear] = useState(false);
  const scrollRef = useRef<HTMLUListElement>(null);
  const lastQueryRef = useRef<string>('');

  const context: AssistantContext = {
    location: profile.location,
    aqi: CURRENT_CONDITIONS.aqi,
    pm25: CURRENT_CONDITIONS.pm25,
    childrenCount: profile.childrenCount,
    elderlyCount: profile.elderlyCount,
    transportMode: profile.transportMode,
    cookingMethod: profile.cookingMethod,
    hasAirPurifier: profile.hasAirPurifier,
  };

  // Persist the conversation whenever it changes.
  useEffect(() => {
    writeJson(STORAGE_KEYS.chat, messages.slice(-MAX_STORED_MESSAGES));
  }, [messages]);

  // Keep the latest message in view.
  useEffect(() => {
    const node = scrollRef.current;
    if (node) node.scrollTop = node.scrollHeight;
  }, [messages, isTyping]);

  const send = useCallback(
    async (text: string) => {
      lastQueryRef.current = text;
      setEngineError(null);
      setMessages((current) => [
        ...current,
        { id: buildId(), role: 'user', text, createdAt: Date.now() },
      ]);
      setIsTyping(true);

      try {
        // Simulated local latency — no network request is made.
        await new Promise((resolve) => setTimeout(resolve, 480 + Math.random() * 420));
        const result = answer(text, context);
        setMessages((current) => [
          ...current,
          {
            id: buildId(),
            role: 'assistant',
            text: result.text,
            createdAt: Date.now(),
            insight: result.insight,
            topic: result.topic,
            isSimulated: true,
          },
        ]);
      } catch (error) {
        const message =
          error instanceof Error ? error.message : 'The local assistant engine failed to respond.';
        setEngineError(message);
      } finally {
        setIsTyping(false);
      }
    },
    // `context` is derived from the profile on each render by design.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [profile],
  );

  const handleRetry = useCallback(() => {
    if (lastQueryRef.current) void send(lastQueryRef.current);
  }, [send]);

  const clearChat = useCallback(() => {
    setMessages([]);
    setEngineError(null);
    setConfirmClear(false);
  }, []);

  const askedQuestions = messages
    .filter((message) => message.role === 'user')
    .map((message) => message.text);

  return (
    <div className="animate-fade-up">
      <PageHeader
        eyebrow="Module 02 · Breathe AI Assistant"
        title="Ask the air, get a plan"
        description="A conversational assistant running entirely on-device against a local knowledge base — no external AI service is called."
        actions={
          <>
            <DemoBadge label="MOCK ENGINE" />
            <Badge tone="brand" icon={<Cpu className="size-3" />}>
              Deterministic
            </Badge>
          </>
        }
      />

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">
        <Card className="flex min-h-[640px] flex-col p-0 overflow-hidden">
          <div className="flex items-center justify-between gap-3 border-b border-charcoal-100 bg-white/70 px-5 py-4">
            <div className="flex items-center gap-3">
              <span className="grid size-9 place-items-center rounded-2xl gradient-forest text-white">
                <Bot className="size-5" aria-hidden="true" />
              </span>
              <div>
                <p className="text-sm font-semibold text-charcoal-800">Breathe AI</p>
                <p className="text-[11px] text-charcoal-400">Contextual mock responses · demo data</p>
              </div>
            </div>
            <ChatToolbar
              messageCount={messages.length}
              onClear={() => setConfirmClear(true)}
              disabled={isTyping}
            />
          </div>

          <ul
            ref={scrollRef}
            className="flex-1 space-y-5 overflow-y-auto px-4 py-5 sm:px-6"
            aria-live="polite"
          >
            {messages.length === 0 ? <ConversationStarter onStart={(q) => void send(q)} /> : null}
            {messages.map((message) => (
              <MessageBubble key={message.id} message={message} />
            ))}
            <TypingIndicator visible={isTyping} />
          </ul>

          {engineError ? (
            <div className="mx-4 mb-3 rounded-2xl border border-red-100 bg-red-50 p-4 sm:mx-6">
              <p className="flex items-center gap-2 text-sm font-semibold text-red-700">
                <AlertTriangle className="size-4" aria-hidden="true" />
                The assistant could not answer
              </p>
              <p className="mt-1 text-xs text-red-600/90">{engineError}</p>
              <div className="mt-3 flex gap-2">
                <Button size="sm" variant="secondary" onClick={handleRetry}>
                  Retry last question
                </Button>
                <Button size="sm" variant="ghost" onClick={() => setEngineError(null)}>
                  Dismiss
                </Button>
              </div>
            </div>
          ) : null}

          <div className="border-t border-charcoal-100 bg-white/70 px-4 py-4 sm:px-6">
            {messages.length === 0 ? (
              <div className="mb-3">
                <SuggestionChips onPick={(q) => void send(q)} disabled={isTyping} />
              </div>
            ) : null}
            <ChatInput onSend={(text) => void send(text)} disabled={isTyping} />
          </div>
        </Card>

        <div className="space-y-6">
          <Card className="p-6">
            <CardHeader title="Engine context" description="Values personalising every reply" className="mb-4" />
            <ul className="space-y-3 text-sm">
              {[
                { icon: MapPin, label: 'Location', value: profile.location },
                { icon: Zap, label: 'Demo AQI', value: `${CURRENT_CONDITIONS.aqi} · PM2.5 ${CURRENT_CONDITIONS.pm25} µg/m³` },
                { icon: ShieldCheck, label: 'Household', value: `${profile.householdSize} members · ${profile.childrenCount} children · ${profile.elderlyCount} elderly` },
                { icon: Cpu, label: 'Transport', value: profile.transportMode.replace(/-/g, ' ') },
              ].map((row) => (
                <li key={row.label} className="flex items-start gap-3">
                  <span className="grid size-8 shrink-0 place-items-center rounded-xl bg-mint-100 text-forest-600">
                    <row.icon className="size-4" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[10px] font-bold uppercase tracking-wide text-charcoal-400">{row.label}</p>
                    <p className="truncate font-medium text-charcoal-700" title={row.value}>
                      {row.value}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
            <Link
              to="/profile"
              className="focus-ring mt-5 inline-flex rounded-2xl bg-charcoal-50 px-4 py-2.5 text-xs font-semibold text-charcoal-600 transition-colors hover:bg-charcoal-100"
            >
              Change household context
            </Link>
          </Card>

          <Card className="p-6">
            <CardHeader
              title="Suggested questions"
              description="Prompts you have not asked yet"
              className="mb-4"
            />
            <SuggestionChips onPick={(q) => void send(q)} disabled={isTyping} exclude={askedQuestions} />
          </Card>

          <Card className="border-amber-100 bg-amber-50/60 p-6">
            <p className="flex items-center gap-2 text-sm font-semibold text-amber-800">
              <AlertTriangle className="size-4" aria-hidden="true" />
              Simulated intelligence
            </p>
            <p className="mt-2 text-xs leading-relaxed text-amber-700">
              Replies are generated by a local keyword-and-template engine using your saved profile
              and the demonstration AQI reading. Nothing is sent over the network, no external model
              is used, and the advice is not medical guidance.
            </p>
            <p className="mt-3 text-[11px] text-amber-600">
              Last engine response:{' '}
              {messages.length > 0 ? relativeTime(messages[messages.length - 1].createdAt) : '—'}
            </p>
          </Card>
        </div>
      </div>

      {messages.length === 0 && !isTyping ? (
        <EmptyState
          className="mt-6"
          title="No conversation yet"
          message="Start with a suggested prompt above — the engine answers instantly with a structured action plan."
          action={
            <Button onClick={() => void send(SUGGESTED_PROMPTS[0])}>
              <Zap className="mr-2 size-4" /> Ask about today’s smog
            </Button>
          }
        />
      ) : null}

      <ConfirmDialog
        open={confirmClear}
        title="Clear this conversation?"
        message="The stored chat history on this device will be removed. Your household profile and other demo progress are unaffected."
        confirmLabel="Clear chat"
        destructive
        onConfirm={clearChat}
        onCancel={() => setConfirmClear(false)}
      >
        <p className="mt-3 flex items-center gap-2 rounded-2xl bg-charcoal-50 p-3 text-xs text-charcoal-500">
          <Trash2 className="size-3.5" aria-hidden="true" />
          {messages.length} message{messages.length === 1 ? '' : 's'} will be deleted.
        </p>
      </ConfirmDialog>
    </div>
  );
}
