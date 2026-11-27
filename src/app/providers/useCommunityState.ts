import { useCallback, useMemo, useState } from 'react';
import {
  EMPTY_COMMUNITY_STATE,
  contribute as applyContribution,
  communityPoints,
  toggleChallenge as applyToggle,
  type CommunityState,
} from '../../services/communityService';
import { readJson, writeJson, STORAGE_KEYS } from '../../utils/storage';

function sanitizeState(raw: unknown): CommunityState {
  if (typeof raw !== 'object' || raw === null) return EMPTY_COMMUNITY_STATE;
  const record = raw as Record<string, unknown>;

  const joined = Array.isArray(record.joinedChallengeIds)
    ? record.joinedChallengeIds.filter((id): id is string => typeof id === 'string')
    : [];

  const contributions: Record<string, number> = {};
  if (typeof record.contributions === 'object' && record.contributions !== null) {
    for (const [id, value] of Object.entries(record.contributions as Record<string, unknown>)) {
      if (typeof value === 'number' && Number.isFinite(value) && value >= 0) {
        contributions[id] = value;
      }
    }
  }

  return { joinedChallengeIds: joined, contributions };
}

export interface CommunityContextValue {
  state: CommunityState;
  /** Points earned from community participation in this session. */
  earnedPoints: number;
  toggleChallenge: (id: string) => void;
  contribute: (challengeId: string, amount: number, target: number) => void;
  resetCommunity: () => void;
}

export function useCommunityState(): CommunityContextValue {
  const [state, setState] = useState<CommunityState>(() =>
    sanitizeState(readJson<unknown>(STORAGE_KEYS.community, null)),
  );

  const persist = useCallback((next: CommunityState) => {
    setState(next);
    writeJson(STORAGE_KEYS.community, next);
  }, []);

  const toggleChallenge = useCallback(
    (id: string) => persist(applyToggle(state, id)),
    [state, persist],
  );

  const contribute = useCallback(
    (challengeId: string, amount: number, target: number) => {
      const pseudoChallenge = {
        id: challengeId,
        target,
        current: 0,
      } as Parameters<typeof applyContribution>[1];
      persist(applyContribution(state, pseudoChallenge, amount));
    },
    [state, persist],
  );

  const resetCommunity = useCallback(() => persist(EMPTY_COMMUNITY_STATE), [persist]);

  return useMemo(
    () => ({
      state,
      earnedPoints: communityPoints(state),
      toggleChallenge,
      contribute,
      resetCommunity,
    }),
    [state, toggleChallenge, contribute, resetCommunity],
  );
}
