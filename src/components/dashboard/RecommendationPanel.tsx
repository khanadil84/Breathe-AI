import { Link } from 'react-router-dom';
import { ArrowRight, Home, Leaf, ShieldCheck, Users, Zap } from 'lucide-react';
import type { Recommendation } from '../../data/mock/recommendationsTypes';
import type { FamilyPriority } from '../../services/recommendationService';
import { Card, CardHeader } from '../common/Card';
import { Badge } from '../common/Badge';
import { cn } from '../../utils/cn';

const CATEGORY_ICONS = {
  indoor: Home,
  outdoor: Leaf,
  commuting: ArrowRight,
  family: Users,
  energy: Zap,
} as const;

const PRIORITY_TONES = {
  high: 'bg-red-50 text-red-600',
  medium: 'bg-amber-50 text-amber-600',
  low: 'bg-sky-50 text-sky-600',
} as const;

export interface RecommendationListProps {
  recommendations: Recommendation[];
}

/** Today's clean-air recommendations, personalised by the household profile. */
export function RecommendationList({ recommendations }: RecommendationListProps) {
  return (
    <Card className="p-6">
      <CardHeader
        title="Daily clean-air recommendations"
        description="Ordered by priority and filtered for your household"
        action={
          <Link
            to="/routine"
            className="focus-ring hidden items-center gap-1 rounded-full bg-mint-100 px-3 py-1.5 text-xs font-semibold text-forest-700 transition-colors hover:bg-mint-200 sm:inline-flex"
          >
            Open routine <ArrowRight className="size-3.5" />
          </Link>
        }
        className="mb-5"
      />
      <ul className="space-y-3">
        {recommendations.map((recommendation) => {
          const Icon = CATEGORY_ICONS[recommendation.category];
          return (
            <li
              key={recommendation.id}
              className="group rounded-2xl border border-charcoal-100 bg-white p-4 transition-all duration-200 hover:border-forest-200 hover:bg-mint-50/50"
            >
              <div className="flex items-start gap-3">
                <span
                  className={cn(
                    'grid size-9 shrink-0 place-items-center rounded-xl',
                    PRIORITY_TONES[recommendation.priority],
                  )}
                >
                  <Icon className="size-4" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-sm font-semibold text-charcoal-800">{recommendation.title}</p>
                    <Badge tone={recommendation.priority === 'high' ? 'danger' : 'neutral'}>
                      {recommendation.priority}
                    </Badge>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-charcoal-500">{recommendation.detail}</p>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </Card>
  );
}

export interface FamilyPrioritiesProps {
  priorities: FamilyPriority[];
}

/** Household protection priorities derived from the family profile. */
export function FamilyPriorities({ priorities }: FamilyPrioritiesProps) {
  const toneClass = (tone: FamilyPriority['tone']) =>
    tone === 'high'
      ? 'border-red-100 bg-red-50/60'
      : tone === 'medium'
        ? 'border-amber-100 bg-amber-50/50'
        : 'border-charcoal-100 bg-white';

  return (
    <Card className="p-6">
      <CardHeader
        title="Family protection priorities"
        description="Generated from your saved household profile"
        icon={<ShieldCheck className="size-5" />}
        className="mb-5"
      />
      <ul className="space-y-3">
        {priorities.map((priority) => (
          <li key={priority.id} className={cn('rounded-2xl border p-4', toneClass(priority.tone))}>
            <div className="flex items-center justify-between gap-3">
              <p className="text-sm font-semibold text-charcoal-800">{priority.title}</p>
              <Badge tone={priority.tone === 'high' ? 'danger' : priority.tone === 'medium' ? 'warning' : 'neutral'}>
                {priority.tone}
              </Badge>
            </div>
            <p className="mt-1 text-xs leading-relaxed text-charcoal-500">{priority.detail}</p>
          </li>
        ))}
      </ul>
      <Link
        to="/profile"
        className="focus-ring mt-5 inline-flex items-center gap-2 rounded-2xl bg-charcoal-50 px-4 py-2.5 text-xs font-semibold text-charcoal-600 transition-colors hover:bg-charcoal-100"
      >
        Update household profile <ArrowRight className="size-3.5" />
      </Link>
    </Card>
  );
}
