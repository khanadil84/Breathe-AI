import { Link } from 'react-router-dom';
import { Award, CheckCircle2, Crown, Plus, Trophy, Users } from 'lucide-react';
import {
  Bar,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { AchievementBadge, CommunityChallenge, CommunityMember } from '../../types/community';
import { PARTICIPATION_SERIES } from '../../data/mock/community';
import { Card, CardHeader } from '../common/Card';
import { Badge, DemoBadge } from '../common/Badge';
import { Button } from '../common/Button';
import { ProgressBar } from '../common/Progress';
import { ChartCard } from '../common/ChartCard';
import { cn } from '../../utils/cn';

export interface LeaderboardProps {
  members: CommunityMember[];
}

/** Ranked household leaderboard with the live user row highlighted. */
export function Leaderboard({ members }: LeaderboardProps) {
  const maxPoints = Math.max(...members.map((member) => member.points), 1);

  return (
    <Card className="p-6">
      <CardHeader
        title="Household leaderboard"
        description="Points combine routine, impact and community activity"
        icon={<Crown className="size-5" />}
        className="mb-4"
      />
      <ol className="space-y-2">
        {members.map((member, index) => (
          <li
            key={member.id}
            className={cn(
              'flex items-center gap-3 rounded-2xl border px-3.5 py-3 transition-colors',
              member.isCurrentUser
                ? 'border-forest-300 bg-mint-50'
                : 'border-charcoal-100 bg-white hover:bg-charcoal-50/70',
            )}
          >
            <span
              className={cn(
                'grid size-8 shrink-0 place-items-center rounded-xl text-xs font-bold',
                index === 0
                  ? 'bg-amber-100 text-amber-700'
                  : index === 1
                    ? 'bg-charcoal-100 text-charcoal-600'
                    : index === 2
                      ? 'bg-orange-50 text-orange-600'
                      : 'bg-charcoal-50 text-charcoal-400',
              )}
            >
              {index + 1}
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <p className="truncate text-sm font-semibold text-charcoal-800">{member.name}</p>
                {member.isCurrentUser ? <Badge tone="brand">you</Badge> : null}
              </div>
              <p className="truncate text-[11px] text-charcoal-400">
                {member.locality} · {member.streakDays}-day streak
              </p>
              <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-charcoal-100">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-forest-500 to-mint-400 transition-all duration-700"
                  style={{ width: `${(member.points / maxPoints) * 100}%` }}
                />
              </div>
            </div>
            <span className="shrink-0 text-sm font-bold text-forest-700">
              {member.points.toLocaleString('en-IN')}
            </span>
          </li>
        ))}
      </ol>
    </Card>
  );
}

export interface ChallengeListProps {
  challenges: CommunityChallenge[];
  onToggleJoin: (id: string) => void;
  onContribute: (challenge: CommunityChallenge) => void;
}

/** Interactive household challenges with join and contribution controls. */
export function ChallengeList({ challenges, onToggleJoin, onContribute }: ChallengeListProps) {
  return (
    <Card className="p-6">
      <CardHeader
        title="Household challenges"
        description="Join a challenge, then log contributions as you complete them"
        icon={<Trophy className="size-5" />}
        action={<DemoBadge />}
        className="mb-5"
      />
      <ul className="space-y-4">
        {challenges.map((challenge) => {
          const percent = Math.round((challenge.current / Math.max(1, challenge.target)) * 100);
          return (
            <li
              key={challenge.id}
              className={cn(
                'rounded-3xl border p-5 transition-all',
                challenge.joined ? 'border-forest-200 bg-mint-50/60' : 'border-charcoal-100 bg-white',
              )}
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-sm font-semibold text-charcoal-800">{challenge.title}</p>
                    {challenge.joined ? <Badge tone="success">joined</Badge> : null}
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-charcoal-500">{challenge.description}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-bold text-forest-700">
                    {challenge.current.toLocaleString('en-IN')} / {challenge.target.toLocaleString('en-IN')}
                  </p>
                  <p className="text-[11px] text-charcoal-400">{challenge.unit}</p>
                </div>
              </div>

              <div className="mt-3">
                <ProgressBar value={percent} label={`${challenge.daysRemaining} days remaining`} tone="brand" />
              </div>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-3 text-[11px] text-charcoal-400">
                <span className="flex items-center gap-1.5">
                  <Users className="size-3.5" aria-hidden="true" />
                  {challenge.participants.toLocaleString('en-IN')} {challenge.participantsLabel}
                </span>
                <span className="font-semibold text-forest-600">{challenge.reward}</span>
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
                <Button
                  size="sm"
                  variant={challenge.joined ? 'secondary' : 'primary'}
                  onClick={() => onToggleJoin(challenge.id)}
                >
                  {challenge.joined ? 'Leave challenge' : 'Join challenge'}
                </Button>
                <Button
                  size="sm"
                  variant="subtle"
                  icon={<Plus className="size-3.5" />}
                  disabled={!challenge.joined || percent >= 100}
                  onClick={() => onContribute(challenge)}
                >
                  Log contribution
                </Button>
              </div>
            </li>
          );
        })}
      </ul>
    </Card>
  );
}

export interface BadgeGridProps {
  badges: AchievementBadge[];
}

/** Achievement badges with unlock progress. */
export function BadgeGrid({ badges }: BadgeGridProps) {
  const tierTone = {
    seedling: 'text-forest-600 bg-mint-100',
    sapling: 'text-emerald-700 bg-emerald-50',
    guardian: 'text-amber-700 bg-amber-50',
  };

  return (
    <Card className="p-6">
      <CardHeader
        title="Achievement badges"
        description="Progress updates as you complete routines and challenges"
        icon={<Award className="size-5" />}
        className="mb-5"
      />
      <ul className="grid gap-3 sm:grid-cols-2">
        {badges.map((badge) => (
          <li
            key={badge.id}
            className={cn(
              'rounded-2xl border p-4',
              badge.earned ? 'border-forest-200 bg-mint-50' : 'border-charcoal-100 bg-white',
            )}
          >
            <div className="flex items-start gap-3">
              <span className={cn('grid size-9 shrink-0 place-items-center rounded-xl', tierTone[badge.tier])}>
                {badge.earned ? <CheckCircle2 className="size-4" /> : <Award className="size-4 opacity-50" />}
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <p className="text-sm font-semibold text-charcoal-800">{badge.name}</p>
                  {badge.earned ? <Badge tone="success">earned</Badge> : null}
                </div>
                <p className="mt-0.5 text-[11px] text-charcoal-500">{badge.description}</p>
                <div className="mt-2">
                  <ProgressBar
                    value={badge.progressPercent}
                    label={badge.earned ? 'Complete' : 'Progress'}
                    tone={badge.earned ? 'success' : 'brand'}
                    showValue
                  />
                </div>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </Card>
  );
}

/** Weekly participation chart for the whole community. */
export function ParticipationChart({ animate = true }: { animate?: boolean }) {
  return (
    <ChartCard
      title="Community participation"
      description="Households active and actions logged this week"
      action={<DemoBadge />}
      height={250}
    >
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={PARTICIPATION_SERIES} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
          <CartesianGrid strokeDasharray="4 4" stroke="#eceef2" vertical={false} />
          <XAxis dataKey="day" tick={{ fontSize: 11, fill: '#8b95a5' }} tickLine={false} axisLine={false} />
          <YAxis tick={{ fontSize: 11, fill: '#8b95a5' }} tickLine={false} axisLine={false} width={44} />
          <Tooltip
            contentStyle={{
              borderRadius: 16,
              border: '1px solid #eceef2',
              fontSize: 12,
              background: '#fff',
            }}
            labelStyle={{ color: '#4a5464', fontWeight: 600 }}
            formatter={(value, name) => [
              Number(value).toLocaleString('en-IN'),
              name === 'participants' ? 'Households' : 'Actions logged',
            ]}
            isAnimationActive={animate}
          />
          <Bar
            dataKey="actionsLogged"
            fill="#8de0bf"
            radius={[8, 8, 0, 0]}
            isAnimationActive={animate}
          />
          <Line
            type="monotone"
            dataKey="participants"
            stroke="#2d6a4f"
            strokeWidth={2.5}
            dot={false}
            isAnimationActive={animate}
          />
        </LineChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}

export interface CommunityStatsStripProps {
  stats: { householdsJoined: number; challengesActive: number; collectiveKgCo2Avoided: number; cleanAirHoursReported: number };
}

/** Collective impact headline numbers. */
export function CommunityStatsStrip({ stats }: CommunityStatsStripProps) {
  const items = [
    { label: 'Households joined', value: stats.householdsJoined.toLocaleString('en-IN'), icon: Users },
    { label: 'Active challenges', value: String(stats.challengesActive), icon: Trophy },
    {
      label: 'Collective CO₂e avoided',
      value: `${(stats.collectiveKgCo2Avoided / 1000).toFixed(1)} t`,
      icon: Award,
    },
    { label: 'Clean-air hours reported', value: stats.cleanAirHoursReported.toLocaleString('en-IN'), icon: CheckCircle2 },
  ];

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {items.map((item) => (
        <Card key={item.label} className="flex items-center gap-4 p-5">
          <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-mint-100 text-forest-600">
            <item.icon className="size-5" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <p className="truncate text-lg font-semibold text-charcoal-800">{item.value}</p>
            <p className="truncate text-[11px] font-medium uppercase tracking-wide text-charcoal-400">
              {item.label}
            </p>
          </div>
        </Card>
      ))}
    </div>
  );
}

export function CommunityCTA() {
  return (
    <Card className="flex flex-wrap items-center justify-between gap-4 p-6">
      <div>
        <p className="text-sm font-semibold text-charcoal-800">Invite another household</p>
        <p className="mt-1 text-xs text-charcoal-500">
          Collective targets move faster with neighbours — three referrals unlock the Household
          Teacher badge.
        </p>
      </div>
      <Link
        to="/profile"
        className="focus-ring inline-flex items-center gap-2 rounded-2xl bg-charcoal-50 px-4 py-2.5 text-xs font-semibold text-charcoal-600 transition-colors hover:bg-charcoal-100"
      >
        Share your household setup
      </Link>
    </Card>
  );
}
