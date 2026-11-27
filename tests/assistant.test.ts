import { describe, expect, it } from 'vitest';
import { KNOWLEDGE_BASE, SUGGESTED_PROMPTS } from '../src/data/mock/aiKnowledge';
import { answer, isSmallTalk, scoreKnowledge } from '../src/services/mockAiEngine';
import type { AssistantContext } from '../src/types/assistant';

const CONTEXT: AssistantContext = {
  location: 'New Delhi, India',
  aqi: 285,
  pm25: 114,
  childrenCount: 2,
  elderlyCount: 1,
  transportMode: 'private-car',
  cookingMethod: 'conventional-lpg',
  hasAirPurifier: true,
};

describe('scoreKnowledge', () => {
  it('returns no matches for an empty query', () => {
    expect(scoreKnowledge('')).toEqual([]);
    expect(scoreKnowledge('   ')).toEqual([]);
  });

  it('ranks the most relevant knowledge entry first', () => {
    const scored = scoreKnowledge('how bad is the winter smog right now');
    expect(scored.length).toBeGreaterThan(0);
    expect(scored[0].score).toBeGreaterThanOrEqual(scored[1]?.score ?? 0);
    expect(scored[0].entry.keywords.length).toBeGreaterThan(0);
  });

  it('scores only entries with at least one match', () => {
    const scored = scoreKnowledge('zzz qqq unrelated gibberish');
    expect(scored).toHaveLength(0);
  });
});

describe('answer', () => {
  it('returns a four-part insight with a confidence score', () => {
    const result = answer('How bad is the winter smog right now?', CONTEXT);
    expect(result.text.length).toBeGreaterThan(0);
    expect(result.insight.action.length).toBeGreaterThan(0);
    expect(result.insight.reasoning.length).toBeGreaterThan(0);
    expect(result.insight.benefit.length).toBeGreaterThan(0);
    expect(result.insight.limitation.length).toBeGreaterThan(0);
    expect(result.confidence).toBeGreaterThan(0);
    expect(result.confidence).toBeLessThanOrEqual(1);
    expect(result.followUps.length).toBeGreaterThan(0);
  });

  it('is deterministic for the same query', () => {
    const first = answer('when should I ventilate my home', CONTEXT);
    const second = answer('when should I ventilate my home', CONTEXT);
    expect(first).toEqual(second);
  });

  it('falls back to a general answer for unknown questions', () => {
    const result = answer('what is the air like on Mars today', CONTEXT);
    expect(result.text.length).toBeGreaterThan(0);
    expect(result.topic).toBeTruthy();
  });

  it('throws a coded error for an empty query', () => {
    expect(() => answer('   ', CONTEXT)).toThrowError(/Ask a question/);
    try {
      answer('', CONTEXT);
    } catch (error) {
      expect((error as { code?: string }).code).toBe('EMPTY_QUERY');
    }
  });

  it('throws a coded error when the query exceeds 400 characters', () => {
    try {
      answer('a'.repeat(401), CONTEXT);
      throw new Error('expected answer() to throw');
    } catch (error) {
      expect((error as { code?: string }).code).toBe('QUERY_TOO_LONG');
    }
  });
});

describe('isSmallTalk', () => {
  it('detects greetings and thanks', () => {
    expect(isSmallTalk('hello')).toBe(true);
    expect(isSmallTalk('hi there')).toBe(true);
    expect(isSmallTalk('thank you')).toBe(true);
    expect(isSmallTalk('good morning team')).toBe(true);
  });

  it('does not treat real questions as small talk', () => {
    expect(isSmallTalk('how bad is the smog')).toBe(false);
    expect(isSmallTalk('')).toBe(false);
  });
});

describe('knowledge base integrity', () => {
  it('exposes suggested prompts for the empty chat state', () => {
    expect(SUGGESTED_PROMPTS.length).toBeGreaterThan(0);
    for (const prompt of SUGGESTED_PROMPTS) {
      expect(prompt.length).toBeGreaterThan(0);
    }
  });

  it('has no duplicate entry ids', () => {
    const ids = KNOWLEDGE_BASE.map((entry) => entry.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
});
