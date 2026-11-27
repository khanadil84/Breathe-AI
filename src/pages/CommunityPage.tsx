import { useState } from 'react';
import { Users } from 'lucide-react';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useCommunity, useImpact, useProfile, useRoutine } from '../app/providers/AppProviders';
import {
  buildBadges,
  buildChallenges,
  buildLeaderboard,
  buildStats,
} from '../services/communityService';
import { computeStreak } from '../services/routineService';
import { CURRENT_CONDITIONS } from '../data/mock/aqi';
import { toDateKey } from '../utils/date';
import { PageHeader } from '../components/common/PageHeader';
import { Card } from '../components/common/Card';
import { Button } from '../components/common/Button';
import { DemoBadge } from '../components/common/Badge';
import {
  BadgeGrid,
  ChallengeList,
  CommunityCTA,
  CommunityStatsStrip,
  Leaderboard,
  ParticipationChart,
} from '../components/community/CommunityPanels';

/** Points multiplier applied to completed impact actions. */
const IMPACT_POINT_RATE = 12;

/**
 * Module 7 — Community Clean-Air.
 * Challenges, leaderboard, badges and collective progress for the demo city.
 */
export default function CommunityPage() {
  useDocumentTitle('Community');
  const { profile } = useProfile();
  const { state, earnedPoints, toggleChallenge, contribute } = useCommunity();
  const { totals } = useImpact();
  const { records } = useRoutine();
  const [flash, setFlash] = useState<string | null>(null);

  const streak = computeStreak(records, profile, toDateKey());
  const householdPoints = earnedPoints + totals.actionsCompleted * IMPACT_POINT_RATE + streak * 25;

  const members = buildLeaderboard(householdPoints);
  const challenges = buildChallenges(state);
  const badges = buildBadges(state, {
    actionsCompleted: totals.actionsCompleted,
    streakDays: streak,
    kgCo2Avoided: totals.kgCo2Avoided,
  });
  const stats = buildStats(state);

  const handleContribute = (challengeId: string, target: number) => {
    contribute(challengeId, 1, target);
    setFlash(challengeId);
    window.setTimeout(() => setFlash(null), 1200);
  };

  return (
    <div className="animate-fade-up space-y-6">
      <PageHeader
        eyebrow="Module 07 · Community Clean-Air"
        title="Cleaner air is a neighbourhood project"
        description="Join shared challenges, climb the leaderboard and watch the collective impact of the whole community grow."
        actions={
          <>
            <DemoBadge />
            <span className="inline-flex items-center gap-2 rounded-full bg-white px-3.5 py-2 text-xs font-semibold text-forest-700 ring-1 ring-forest-200">
              <Users className="size-3.5" aria-hidden="true" />
              {householdPoints.toLocaleString('en-IN')} points
            </span>
          </>
        }
      />

      <CommunityStatsStrip stats={stats} />

      <ParticipationChart />

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_380px]">
        <ChallengeList
          challenges={challenges}
          onToggleJoin={toggleChallenge}
          onContribute={(challenge) => handleContribute(challenge.id, challenge.target)}
        />
        <div className="space-y-6">
          <Leaderboard members={members} />
          <Card>
            <div className="flex items-center justify-between gap-3 p-5">
              <div>
                <p className="text-sm font-semibold text-charcoal-800">Your contribution today</p>
                <p className="mt-1 text-xs text-charcoal-500">
                  {challenges.filter((challenge) => challenge.joined).length} challenge
                  {challenges.filter((challenge) => challenge.joined).length === 1 ? '' : 's'} joined ·{' '}
                  {flash ? 'contribution logged ✓' : 'log one to move the bar'}
                </p>
              </div>
              <span className="text-lg font-semibold text-forest-700">
                {Object.values(state.contributions).reduce((total, value) => total + value, 0)}
              </span>
            </div>
          </Card>
        </div>
      </div>

      <BadgeGrid badges={badges} />

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="p-6">
          <p className="eyebrow">How points work</p>
          <ul className="mt-4 space-y-2.5 text-xs leading-relaxed text-charcoal-500">
            <li className="flex gap-2">
              <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-forest-500" />
              {IMPACT_POINT_RATE} points per sustainable action logged in Module 06.
            </li>
            <li className="flex gap-2">
              <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-forest-500" />
              25 points for each full day your routine streak is maintained.
            </li>
            <li className="flex gap-2">
              <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-forest-500" />
              Challenge-specific rates: 40 points per ventilation day, 30 per kitchen day, 2 per kWh shifted.
            </li>
            <li className="flex gap-2">
              <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-forest-500" />
              Baseline of 3,540 points is carried by the demo household row so the leaderboard is never empty.
            </li>
          </ul>
          <p className="mt-4 rounded-2xl bg-amber-50 p-3 text-[11px] leading-relaxed text-amber-700">
            Other households, participation counts and collective totals are synthetic demo figures.
          </p>
        </Card>

        <Card className="p-6">
          <p className="eyebrow">Current demo conditions</p>
          <p className="mt-3 text-sm leading-relaxed text-charcoal-600">
            Community activity is modelled around an AQI of{' '}
            <strong className="font-semibold text-charcoal-800">{CURRENT_CONDITIONS.aqi}</strong> in{' '}
            {profile.location}. When conditions worsen, participation and challenge targets in this
            demo scale up accordingly — the underlying data files stay fixed.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Button variant="secondary" size="sm" onClick={() => toggleChallenge('ch-ventilation-week')}>
              Quick join ventilation week
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                const target = challenges[0]?.target ?? 5;
                handleContribute('ch-ventilation-week', target);
              }}
            >
              Log a ventilation day
            </Button>
          </div>
        </Card>
      </div>

      <CommunityCTA />
    </div>
  );
}
