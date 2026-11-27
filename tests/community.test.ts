import { describe, expect, it } from 'vitest';
import {
  COMMUNITY_CHALLENGES,
  COMMUNITY_MEMBERS,
} from '../src/data/mock/community';
import {
  EMPTY_COMMUNITY_STATE,
  buildBadges,
  buildChallenges,
  buildLeaderboard,
  buildStats,
  challengeProgress,
  communityPoints,
  contribute,
  isJoined,
  toggleChallenge,
  type CommunityState,
} from '../src/services/communityService';

const firstChallenge = COMMUNITY_CHALLENGES[0];

describe('toggleChallenge', () => {
  it('joins a challenge once and leaves it on the second toggle', () => {
    const joined = toggleChallenge(EMPTY_COMMUNITY_STATE, firstChallenge.id);
    expect(joined.joinedChallengeIds).toEqual([firstChallenge.id]);
    expect(isJoined(joined, firstChallenge.id)).toBe(true);

    const left = toggleChallenge(joined, firstChallenge.id);
    expect(left.joinedChallengeIds).toEqual([]);
    expect(isJoined(left, firstChallenge.id)).toBe(false);
  });

  it('does not mutate the input state', () => {
    const frozen: CommunityState = { ...EMPTY_COMMUNITY_STATE };
    toggleChallenge(frozen, firstChallenge.id);
    expect(frozen.joinedChallengeIds).toEqual([]);
  });
});

describe('contribute', () => {
  it('ignores contributions to challenges that were not joined', () => {
    const state = contribute(EMPTY_COMMUNITY_STATE, firstChallenge, 5);
    expect(state.contributions).toEqual({});
  });

  it('adds contributions for joined challenges and clamps at the target', () => {
    const joined = toggleChallenge(EMPTY_COMMUNITY_STATE, firstChallenge.id);
    const once = contribute(joined, firstChallenge, 2);
    expect(once.contributions[firstChallenge.id]).toBe(2);

    const clamped = contribute(once, firstChallenge, firstChallenge.target + 100);
    expect(clamped.contributions[firstChallenge.id]).toBe(firstChallenge.target);
  });

  it('clamps negative contributions to zero', () => {
    const joined = toggleChallenge(EMPTY_COMMUNITY_STATE, firstChallenge.id);
    const state = contribute(joined, firstChallenge, -10);
    expect(state.contributions[firstChallenge.id]).toBe(0);
  });
});

describe('challengeProgress', () => {
  it('merges the household contribution into the community baseline', () => {
    const joined = toggleChallenge(EMPTY_COMMUNITY_STATE, firstChallenge.id);
    const contributed = contribute(joined, firstChallenge, 3);

    const progress = challengeProgress(firstChallenge, contributed);
    expect(progress.current).toBe(Math.min(firstChallenge.target, firstChallenge.current + 3));
    expect(progress.percent).toBeGreaterThanOrEqual(0);
    expect(progress.percent).toBeLessThanOrEqual(100);
  });

  it('never exceeds 100 percent', () => {
    const joined = toggleChallenge(EMPTY_COMMUNITY_STATE, firstChallenge.id);
    const contributed = contribute(joined, firstChallenge, firstChallenge.target);
    const progress = challengeProgress(
      { ...firstChallenge, current: firstChallenge.target },
      contributed,
    );
    expect(progress.percent).toBe(100);
  });
});

describe('communityPoints', () => {
  it('scales contributions by each challenge rate', () => {
    const joined = toggleChallenge(EMPTY_COMMUNITY_STATE, firstChallenge.id);
    const state = contribute(joined, firstChallenge, 4);
    expect(communityPoints(state)).toBeGreaterThan(0);
    expect(communityPoints(EMPTY_COMMUNITY_STATE)).toBe(0);
  });
});

describe('buildLeaderboard', () => {
  it('merges household points and ranks descending', () => {
    const board = buildLeaderboard(1500);
    expect(board).toHaveLength(COMMUNITY_MEMBERS.length);

    const household = board.find((member) => member.isCurrentUser);
    expect(household?.name).toBe('Your household');
    expect(household?.points).toBe(
      COMMUNITY_MEMBERS.find((member) => member.isCurrentUser)!.points + 1500,
    );

    for (let index = 1; index < board.length; index += 1) {
      expect(board[index - 1].points).toBeGreaterThanOrEqual(board[index].points);
    }
  });

  it('promotes the household to first place with a large point haul', () => {
    const board = buildLeaderboard(100_000);
    expect(board[0].isCurrentUser).toBe(true);
  });
});

describe('buildChallenges / buildBadges / buildStats', () => {
  it('returns the full challenge set with live progress merged', () => {
    const challenges = buildChallenges(EMPTY_COMMUNITY_STATE);
    expect(challenges).toHaveLength(COMMUNITY_CHALLENGES.length);
    for (const challenge of challenges) {
      expect(challenge.current).toBeGreaterThanOrEqual(0);
      expect(challenge.joined).toBe(false);
    }
  });

  it('recomputes badge progress from live activity', () => {
    const badges = buildBadges(EMPTY_COMMUNITY_STATE, {
      actionsCompleted: 0,
      streakDays: 0,
      kgCo2Avoided: 0,
    });
    expect(badges.length).toBeGreaterThan(0);
    expect(badges.every((badge) => typeof badge.progressPercent === 'number')).toBe(true);
  });

  it('summarises participation stats', () => {
    const stats = buildStats(EMPTY_COMMUNITY_STATE);
    expect(stats.householdsJoined).toBeGreaterThan(0);
    expect(stats.challengesActive).toBe(COMMUNITY_CHALLENGES.length);
    expect(stats.collectiveKgCo2Avoided).toBeGreaterThan(0);
    expect(stats.cleanAirHoursReported).toBeGreaterThan(0);

    const boosted = buildStats(
      contribute(toggleChallenge(EMPTY_COMMUNITY_STATE, firstChallenge.id), firstChallenge, 3),
    );
    expect(boosted.householdsJoined).toBe(stats.householdsJoined + 1);
    expect(boosted.collectiveKgCo2Avoided).toBeGreaterThan(stats.collectiveKgCo2Avoided);
  });
});
