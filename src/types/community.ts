export interface CommunityMember {
  id: string;
  name: string;
  locality: string;
  points: number;
  streakDays: number;
  isCurrentUser?: boolean;
}

export interface CommunityChallenge {
  id: string;
  title: string;
  description: string;
  /** Target for the whole challenge window (units are challenge specific). */
  target: number;
  current: number;
  unit: string;
  participants: number;
  participantsLabel: string;
  daysRemaining: number;
  reward: string;
  joined: boolean;
}

export interface AchievementBadge {
  id: string;
  name: string;
  description: string;
  tier: 'seedling' | 'sapling' | 'guardian';
  /** Progress toward unlocking, 0-100. */
  progressPercent: number;
  earned: boolean;
}

export interface CommunityStats {
  householdsJoined: number;
  challengesActive: number;
  collectiveKgCo2Avoided: number;
  cleanAirHoursReported: number;
}

export interface ParticipationPoint {
  day: string;
  participants: number;
  actionsLogged: number;
}
