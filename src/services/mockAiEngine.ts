import type {
  AssistantContext,
  AssistantEngineError,
  AssistantEngineResult,
} from '../types/assistant';
import { FALLBACK_ENTRY, KNOWLEDGE_BASE, type KnowledgeEntry } from '../data/mock/aiKnowledge';

export type { AssistantEngineError };

/** Result of scoring a query against the local knowledge index. */
interface ScoredEntry {
  entry: KnowledgeEntry;
  score: number;
}

const PHRASE_WEIGHT = 2.5;
const KEYWORD_WEIGHT = 1;

function normalise(query: string): string {
  return query.toLowerCase().replace(/[^\w\s]/g, ' ').replace(/\s+/g, ' ').trim();
}

/**
 * Scores every knowledge entry against the query.
 * Phrases weigh more than single keywords so multi-word intent wins ties.
 */
export function scoreKnowledge(query: string, base: readonly KnowledgeEntry[] = KNOWLEDGE_BASE): ScoredEntry[] {
  const haystack = normalise(query);
  if (!haystack) return [];

  return base
    .map((entry) => {
      let score = 0;
      for (const phrase of entry.phrases) {
        if (haystack.includes(phrase)) score += PHRASE_WEIGHT;
      }
      for (const keyword of entry.keywords) {
        if (new RegExp(`\\b${keyword}\\b`).test(haystack)) score += KEYWORD_WEIGHT;
      }
      return { entry, score };
    })
    .filter((scored) => scored.score > 0)
    .sort((a, b) => b.score - a.score);
}

/**
 * Produces a deterministic, contextual answer from the local knowledge base.
 *
 * @param query - raw user question (already sanitised upstream)
 * @param ctx   - household profile + live demo readings used for personalisation
 * @throws {AssistantEngineError} EMPTY_QUERY | QUERY_TOO_LONG | ENGINE_FAILURE
 */
export function answer(query: string, ctx: AssistantContext): AssistantEngineResult {
  const trimmed = query.trim();
  if (!trimmed) {
    throw Object.assign(new Error('Ask a question first.'), { code: 'EMPTY_QUERY' } satisfies Partial<AssistantEngineError>);
  }
  if (trimmed.length > 400) {
    throw Object.assign(new Error('Question exceeds the 400 character limit.'), {
      code: 'QUERY_TOO_LONG',
    } satisfies Partial<AssistantEngineError>);
  }

  try {
    const scored = scoreKnowledge(trimmed);
    const winner = scored[0];
    const entry = winner?.entry ?? FALLBACK_ENTRY;
    const result = entry.build(ctx);
    const confidence = winner
      ? Math.min(0.98, 0.55 + winner.score * 0.11)
      : result.confidence;
    return { ...result, confidence: Math.round(confidence * 100) / 100 };
  } catch (error) {
    const message =
      error instanceof Error ? error.message : 'The local assistant engine failed to respond.';
    throw Object.assign(new Error(message), { code: 'ENGINE_FAILURE' } satisfies Partial<AssistantEngineError>);
  }
}

/** Quick greeting check used to short-circuit obvious small talk. */
export function isSmallTalk(query: string): boolean {
  const normalised = normalise(query);
  return ['hello', 'hi', 'hey', 'thanks', 'thank you', 'good morning', 'good evening'].some(
    (greeting) => normalised === greeting || normalised.startsWith(`${greeting} `),
  );
}
