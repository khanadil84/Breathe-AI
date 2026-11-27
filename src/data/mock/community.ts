import type {
  AchievementBadge,
  CommunityChallenge,
  CommunityMember,
  CommunityStats,
  ParticipationPoint,
} from '../../types/community';

/** DEMO DATA — synthetic community dataset for the clean-air programme. */
export const COMMUNITY_STATS: CommunityStats = {
  householdsJoined: 1284,
  challengesActive: 4,
  collectiveKgCo2Avoided: 48620,
  cleanAirHoursReported: 12840,
};

export const COMMUNITY_MEMBERS: CommunityMember[] = [
  { id: 'm1', name: 'Verma Household', locality: 'Lajpat Nagar', points: 4820, streakDays: 31 },
  { id: 'm2', name: 'Green Lane Co-op', locality: 'Vasant Kunj', points: 4465, streakDays: 27 },
  { id: 'm3', name: 'Anand Block 12', locality: 'Mayur Vihar', points: 4110, streakDays: 24 },
  { id: 'm4', name: 'Riverbank Society', locality: 'Dwarka Sec 12', points: 3875, streakDays: 22 },
  { id: 'm5', name: 'Sharma Household', locality: 'New Delhi', points: 3540, streakDays: 19, isCurrentUser: true },
  { id: 'm6', name: 'Corner Park Group', locality: 'Karol Bagh', points: 3320, streakDays: 18 },
  { id: 'm7', name: 'Sunrise Apartments', locality: 'Rohini', points: 3055, streakDays: 15 },
  { id: 'm8', name: 'Banyan Lane Home', locality: 'Saket', points: 2780, streakDays: 14 },
  { id: 'm9', name: 'Metro View Block', locality: 'Rajouri Garden', points: 2495, streakDays: 11 },
  { id: 'm10', name: 'Meadow Park', locality: 'Greater Kailash', points: 2210, streakDays: 9 },
];

export const COMMUNITY_CHALLENGES: CommunityChallenge[] = [
  {
    id: 'ch-ventilation-week',
    title: 'Afternoon Ventilation Week',
    description:
      'Log a 20-minute afternoon cross-burst in at least five of the next seven days. Every household that logs all five days unlocks the Fresh Air badge.',
    target: 5,
    current: 3,
    unit: 'days logged',
    participants: 412,
    participantsLabel: 'households taking part',
    daysRemaining: 4,
    reward: 'Fresh Air badge + 120 points',
    joined: false,
  },
  {
    id: 'ch-carfree-friday',
    title: 'Car-Free Friday',
    description:
      'Replace the Friday commute with metro, bus, carpool, cycling or walking. Collective goal is 2,000 car trips removed this month.',
    target: 2000,
    current: 1364,
    unit: 'car trips removed',
    participants: 638,
    participantsLabel: 'commuters committed',
    daysRemaining: 11,
    reward: 'Green Commuter badge + 200 points',
    joined: false,
  },
  {
    id: 'ch-kitchen-clear',
    title: 'Clear Kitchen Challenge',
    description:
      'Run the extractor before every cooking session for seven days and report the change you notice in the kitchen window.',
    target: 7,
    current: 4,
    unit: 'days completed',
    participants: 287,
    participantsLabel: 'kitchens enrolled',
    daysRemaining: 3,
    reward: 'Clean Kitchen badge + 150 points',
    joined: false,
  },
  {
    id: 'ch-peak-shifter',
    title: 'Peak Hour Shifters',
    description:
      'Move at least 10 kWh of appliance load out of the 19:00-23:00 grid peak this month across the whole community.',
    target: 10000,
    current: 6820,
    unit: 'kWh shifted',
    participants: 519,
    participantsLabel: 'households shifting load',
    daysRemaining: 16,
    reward: 'Grid Guardian badge + 180 points',
    joined: false,
  },
];

export const COMMUNITY_BADGES: AchievementBadge[] = [
  {
    id: 'badge-first-log',
    name: 'First Breath',
    description: 'Log your first clean-air action.',
    tier: 'seedling',
    progressPercent: 100,
    earned: true,
  },
  {
    id: 'badge-week-streak',
    name: 'Seven Day Streak',
    description: 'Complete the daily routine seven days in a row.',
    tier: 'seedling',
    progressPercent: 71,
    earned: false,
  },
  {
    id: 'badge-ventilator',
    name: 'Fresh Air',
    description: 'Complete the Afternoon Ventilation Week challenge.',
    tier: 'sapling',
    progressPercent: 60,
    earned: false,
  },
  {
    id: 'badge-commuter',
    name: 'Green Commuter',
    description: 'Remove 20 car trips through shared or public transport.',
    tier: 'sapling',
    progressPercent: 85,
    earned: false,
  },
  {
    id: 'badge-kitchen',
    name: 'Clean Kitchen',
    description: 'Run pre-ignition extraction for seven straight days.',
    tier: 'sapling',
    progressPercent: 57,
    earned: false,
  },
  {
    id: 'badge-co2-tonne',
    name: 'Tonne Saver',
    description: 'Log one full tonne of avoided CO₂e.',
    tier: 'guardian',
    progressPercent: 42,
    earned: false,
  },
  {
    id: 'badge-household-teacher',
    name: 'Household Teacher',
    description: 'Bring three neighbouring households onto the programme.',
    tier: 'guardian',
    progressPercent: 33,
    earned: false,
  },
  {
    id: 'badge-grid-guardian',
    name: 'Grid Guardian',
    description: 'Shift 1,000 kWh out of the evening peak.',
    tier: 'guardian',
    progressPercent: 68,
    earned: false,
  },
];

/** Weekly participation series used by the community progress chart. */
export const PARTICIPATION_SERIES: ParticipationPoint[] = [
  { day: 'Mon', participants: 842, actionsLogged: 1620 },
  { day: 'Tue', participants: 906, actionsLogged: 1748 },
  { day: 'Wed', participants: 968, actionsLogged: 1832 },
  { day: 'Thu', participants: 1024, actionsLogged: 1955 },
  { day: 'Fri', participants: 1148, actionsLogged: 2310 },
  { day: 'Sat', participants: 1096, actionsLogged: 2104 },
  { day: 'Sun', participants: 1284, actionsLogged: 2488 },
];

/** Points awarded per unit of community contribution (demo gamification). */
export const CHALLENGE_POINTS_PER_UNIT: Record<string, number> = {
  'ch-ventilation-week': 40,
  'ch-carfree-friday': 1,
  'ch-kitchen-clear': 30,
  'ch-peak-shifter': 2,
};
