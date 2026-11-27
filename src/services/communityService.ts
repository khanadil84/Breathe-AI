import type {
  AchievementBadge,
  CommunityChallenge,
  CommunityMember,
  CommunityStats,
} from '../types/community';
import {
  CHALLENGE_POINTS_PER_UNIT,
  COMMUNITY_BADGES,
  COMMUNITY_CHALLENGES,
  COMMUNITY_MEMBERS,
  COMMUNITY_STATS,
} from '../data/mock/community';
import { roundTo } from '../utils/math';

export interface CommunityState {
  joinedChallengeIds: string[];
  /** Per-challenge contribution made by this household. */
  contributions: Record<string, number>;
}

export const EMPTY_COMMUNITY_STATE: CommunityState = {
  joinedChallengeIds: [],
  contributions: {},
};

/** Joins or leaves a challenge (idempotent). */
export function toggleChallenge(state: CommunityState, challengeId: string): CommunityState {
  const joined = state.joinedChallengeIds.includes(challengeId);
  return {
    ...state,
    joinedChallengeIds: joined
      ? state.joinedChallengeIds.filter((id) => id !== challengeId)
      : [...state.joinedChallengeIds, challengeId],
  };
}

/** Adds a contribution to a joined challenge, clamped to its target. */
export function contribute(
  state: CommunityState,
  challenge: CommunityChallenge,
  amount: number,
): CommunityState {
  if (!state.joinedChallengeIds.includes(challenge.id)) return state;
  const current = state.contributions[challenge.id] ?? 0;
  const next = Math.min(challenge.target, Math.max(0, current + amount));
  return { ...state, contributions: { ...state.contributions, [challenge.id]: next } };
}

/** Effective progress for a challenge including this household's contribution. */
export function challengeProgress(
  challenge: CommunityChallenge,
  state: CommunityState,
): { current: number; percent: number } {
  const own = state.contributions[challenge.id] ?? 0;
  const current = Math.min(challenge.target, challenge.current + own);
  const percent = Math.round((current / Math.max(1, challenge.target)) * 100);
  return { current, percent };
}

export function isJoined(state: CommunityState, challengeId: string): boolean {
  return state.joinedChallengeIds.includes(challengeId);
}

/** Points earned from community participation (demo gamification). */
export function communityPoints(state: CommunityState): number {
  return state.joinedChallengeIds.reduce((total, id) => {
    const rate = CHALLENGE_POINTS_PER_UNIT[id] ?? 10;
    return total + (state.contributions[id] ?? 0) * rate;
  }, 0);
}

/**
 * Merges the household's live point total into the mock leaderboard so the
 * ranking reacts to actual in-app activity.
 */
export function buildLeaderboard(householdPoints: number): CommunityMember[] {
  return COMMUNITY_MEMBERS.map((member) =>
    member.isCurrentUser
      ? { ...member, points: member.points + householdPoints, name: 'Your household' }
      : member,
  ).sort((a, b) => b.points - a.points);
}

/** Challenges with this household's contribution merged in. */
export function buildChallenges(state: CommunityState): CommunityChallenge[] {
  return COMMUNITY_CHALLENGES.map((challenge) => {
    const { current } = challengeProgress(challenge, state);
    return { ...challenge, current, joined: isJoined(state, challenge.id) };
  });
}

/**
 * Badges whose progress is recomputed from live activity, so unlocking feels
 * connected to what the user actually did in the app.
 */
export function buildBadges(
  state: CommunityState,
  options: { actionsCompleted: number; streakDays: number; kgCo2Avoided: number },
): AchievementBadge[] {
  const joinedCount = state.joinedChallengeIds.length;
  const totalContributions = Object.values(state.contributions).reduce((t, v) => t + v, 0);

  return COMMUNITY_BADGES.map((badge) => {
    switch (badge.id) {
      case 'badge-first-log':
        return { ...badge, progressPercent: 100, earned: true };
      case 'badge-week-streak':
        return { ...badge, progressPercent: Math.min(100, Math.round((options.streakDays / 7) * 100)) };
      case 'badge-ventilator': {
        const ventilation = state.contributions['ch-ventilation-week'] ?? 0;
        return { ...badge, progressPercent: Math.min(100, Math.round((ventilation / 5) * 100)) };
      }
      case 'badge-commuter':
        return {
          ...badge,
          progressPercent: Math.min(100, Math.round(((options.actionsCompleted * 0.6) / 20) * 100)),
        };
      case 'badge-kitchen': {
        const kitchen = state.contributions['ch-kitchen-clear'] ?? 0;
        return { ...badge, progressPercent: Math.min(100, Math.round((kitchen / 7) * 100)) };
      }
      case 'badge-co2-tonne':
        return {
          ...badge,
          progressPercent: Math.min(100, Math.round((options.kgCo2Avoided / 1000) * 100)),
        };
      case 'badge-household-teacher':
        return { ...badge, progressPercent: Math.min(100, Math.round((joinedCount / 3) * 100)) };
      case 'badge-grid-guardian':
        return {
          ...badge,
          progressPercent: Math.min(100, Math.round((totalContributions * 4 / 1000) * 100)),
        };
      default:
        return badge;
    }
  }).map((badge) => ({
    ...badge,
    progressPercent: Math.max(badge.progressPercent, badge.earned ? 100 : 0),
    earned: badge.earned || badge.progressPercent >= 100,
  }));
}

/** Aggregated household + community statistics for the community page. */
export function buildStats(state: CommunityState): CommunityStats {
  const extraActions = Object.values(state.contributions).reduce((t, v) => t + v, 0);
  return {
    ...COMMUNITY_STATS,
    challengesActive: COMMUNITY_CHALLENGES.length,
    collectiveKgCo2Avoided: COMMUNITY_STATS.collectiveKgCo2Avoided + roundTo(extraActions * 2.4, 0),
    householdsJoined: COMMUNITY_STATS.householdsJoined + state.joinedChallengeIds.length,
  };
}
