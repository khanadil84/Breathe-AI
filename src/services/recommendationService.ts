import type { Recommendation } from '../data/mock/recommendationsTypes';
import type { HouseholdProfile } from '../types/profile';
import { DAILY_RECOMMENDATIONS } from '../data/mock/recommendations';

/**
 * Selects and ranks the recommendations that apply to a household profile.
 * Ordering: high → medium → low priority, then original catalogue order.
 */
export function selectRecommendations(
  profile: HouseholdProfile,
  limit = 6,
  catalogue: readonly Recommendation[] = DAILY_RECOMMENDATIONS,
): Recommendation[] {
  const priorityRank: Record<Recommendation['priority'], number> = {
    high: 0,
    medium: 1,
    low: 2,
  };

  const hasRespiratoryRisk = profile.membersWithRespiratoryRisk > 0;

  return catalogue
    .filter((recommendation) => {
      if (recommendation.requiresAirPurifier && !profile.hasAirPurifier) return false;
      return recommendation.audience.some((audience) => {
        if (audience === 'everyone') return true;
        if (audience === 'children') return profile.childrenCount > 0;
        if (audience === 'elderly') return profile.elderlyCount > 0;
        if (audience === 'respiratory') return hasRespiratoryRisk;
        return false;
      });
    })
    .slice()
    .sort((a, b) => priorityRank[a.priority] - priorityRank[b.priority])
    .slice(0, limit);
}

/** High-level family protection priorities rendered as dashboard cards. */
export interface FamilyPriority {
  id: string;
  title: string;
  detail: string;
  tone: 'high' | 'medium' | 'low';
}

export function buildFamilyPriorities(profile: HouseholdProfile): FamilyPriority[] {
  const priorities: FamilyPriority[] = [];

  if (profile.childrenCount > 0) {
    priorities.push({
      id: 'children',
      title: `${profile.childrenCount} ${profile.childrenCount === 1 ? 'child' : 'children'} in school hours`,
      detail: 'Mask the school run and keep outdoor play indoors until AQI drops below 200.',
      tone: 'high',
    });
  }

  if (profile.elderlyCount > 0) {
    priorities.push({
      id: 'elderly',
      title: `${profile.elderlyCount} elderly ${profile.elderlyCount === 1 ? 'member' : 'members'} need a midday check-in`,
      detail: 'Cardiac and respiratory symptoms often surface 6-10 hours after exposure.',
      tone: 'high',
    });
  }

  if (profile.membersWithRespiratoryRisk > 0) {
    priorities.push({
      id: 'respiratory',
      title: `${profile.membersWithRespiratoryRisk} member${profile.membersWithRespiratoryRisk > 1 ? 's' : ''} with respiratory risk`,
      detail: 'Keep reliever medication within reach and avoid all dawn exercise windows.',
      tone: 'high',
    });
  }

  priorities.push(
    profile.hasAirPurifier
      ? {
          id: 'purifier',
          title: 'Purifier scheduled for the overnight window',
          detail: 'Run the bedroom unit 30 minutes before sleep to clear overnight accumulation.',
          tone: 'medium',
        }
      : {
          id: 'no-purifier',
          title: 'No purifier on record',
          detail: 'Source control first: extraction, damp-wiping and one sealed clean-air room.',
          tone: 'medium',
        },
  );

  priorities.push({
    id: 'commute',
    title: 'Commute exposure is the largest outdoor dose',
    detail: 'Keep cabin air on recirculation and avoid arterial roads during stop-and-go hours.',
    tone: profile.transportMode === 'private-car' ? 'high' : 'low',
  });

  priorities.push({
    id: 'household-size',
    title: `Household of ${profile.householdSize} sharing one ventilation schedule`,
    detail: 'Agree a single afternoon flush window so doors and windows do not fight each other.',
    tone: 'low',
  });

  return priorities;
}
