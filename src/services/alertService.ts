import type { AlertMessage, AlertSeverity, AlertType } from '../types/alerts';
import type { HouseholdProfile } from '../types/profile';
import { BASE_ALERTS } from '../data/mock/alerts';
import { isSevereSmog, warrantsProtectionAlert } from '../utils/aqi';

const SEVERITY_RANK: Record<AlertSeverity, number> = { critical: 0, warning: 1, info: 2 };

function minutesAgo(minutes: number): string {
  return new Date(Date.now() - minutes * 60 * 1000).toISOString();
}

/**
 * Builds the live alert feed: the mock catalogue plus contextual entries
 * derived from the current AQI and the household profile.
 */
export function buildAlerts(
  profile: HouseholdProfile,
  aqi: number,
  extras: readonly AlertMessage[] = [],
): AlertMessage[] {
  const contextual: AlertMessage[] = [];

  if (isSevereSmog(aqi)) {
    contextual.push({
      id: 'ctx-severe-smog',
      type: 'smog',
      severity: 'critical',
      title: `AQI ${aqi} — very poor conditions`,
      body: `Conditions have crossed the Very Poor threshold in ${profile.location}. Suspend all outdoor exercise and keep the home envelope sealed with filtration running.`,
      createdAt: minutesAgo(4),
      actionLabel: 'See protection plan',
      actionTo: '/routine',
      channel: 'push',
    });
  } else if (warrantsProtectionAlert(aqi)) {
    contextual.push({
      id: 'ctx-poor-smog',
      type: 'smog',
      severity: 'warning',
      title: `AQI ${aqi} — poor air quality`,
      body: 'Prolonged outdoor exposure is not advisable for children, elderly members or anyone with respiratory risk in the household.',
      createdAt: minutesAgo(6),
      actionLabel: 'Open Command Center',
      actionTo: '/',
      channel: 'push',
    });
  }

  if (!profile.hasAirPurifier && profile.householdSize > 3) {
    contextual.push({
      id: 'ctx-no-purifier',
      type: 'indoor',
      severity: 'warning',
      title: 'No air purifier on record',
      body: `A ${profile.householdSize}-person household without filtration is relying on source control alone. Prioritise one sealed clean-air room for the bedroom.`,
      createdAt: minutesAgo(22),
      actionLabel: 'Review indoor guardian',
      actionTo: '/indoor-air',
      channel: 'in-app',
    });
  }

  if (profile.childrenCount > 0) {
    contextual.push({
      id: 'ctx-children',
      type: 'smog',
      severity: 'warning',
      title: 'School-run exposure window',
      body: 'The 07:00-09:00 window is the worst of the day in the demo series. Fit masks for the children and consider the metro for the school leg.',
      createdAt: minutesAgo(36),
      actionLabel: 'Adjust family profile',
      actionTo: '/profile',
      channel: 'in-app',
    });
  }

  if (profile.elderlyCount > 0) {
    contextual.push({
      id: 'ctx-elderly',
      type: 'routine',
      severity: 'info',
      title: 'Midday check-in recommended',
      body: 'Air-related cardiac and respiratory symptoms often surface 6-10 hours after exposure. Schedule a midday check with elderly members.',
      createdAt: minutesAgo(64),
      actionLabel: 'Add to routine',
      actionTo: '/routine',
      channel: 'in-app',
    });
  }

  if (profile.cookingMethod === 'firewood' || profile.cookingMethod === 'conventional-lpg') {
    contextual.push({
      id: 'ctx-cooking',
      type: 'indoor',
      severity: 'warning',
      title: 'Cooking ventilation reminder',
      body: `Your ${profile.cookingMethod.replace(/-/g, ' ')} setup is a leading indoor source. Start the extractor 60 seconds before ignition every time.`,
      createdAt: minutesAgo(95),
      actionLabel: 'See kitchen guidance',
      actionTo: '/indoor-air',
      channel: 'in-app',
    });
  }

  if (profile.receiveSmogAlerts && profile.transportMode === 'private-car') {
    contextual.push({
      id: 'ctx-commute',
      type: 'ventilation',
      severity: 'info',
      title: 'Recirculate cabin air in traffic',
      body: 'Stop-and-go corridors push in-cabin PM2.5 30-45% above ambient. Switch to recirculation when queued.',
      createdAt: minutesAgo(140),
      actionLabel: 'Compare commute options',
      actionTo: '/sustainability',
      channel: 'in-app',
    });
  }

  const merged = [...BASE_ALERTS, ...contextual, ...extras];
  const seen = new Set<string>();
  return merged
    .filter((alert) => {
      if (seen.has(alert.id)) return false;
      seen.add(alert.id);
      return true;
    })
    .sort(
      (a, b) =>
        SEVERITY_RANK[a.severity] - SEVERITY_RANK[b.severity] ||
        Date.parse(b.createdAt) - Date.parse(a.createdAt),
    );
}

export interface AlertFilters {
  type: AlertType | 'all';
  unreadOnly: boolean;
}

/** Applies channel filters plus the unread set. */
export function filterAlerts(
  alerts: readonly AlertMessage[],
  filters: AlertFilters,
  readIds: readonly string[],
): AlertMessage[] {
  const read = new Set(readIds);
  return alerts.filter((alert) => {
    if (filters.type !== 'all' && alert.type !== filters.type) return false;
    if (filters.unreadOnly && read.has(alert.id)) return false;
    return true;
  });
}

export function unreadCount(alerts: readonly AlertMessage[], readIds: readonly string[]): number {
  const read = new Set(readIds);
  return alerts.filter((alert) => !read.has(alert.id)).length;
}

export const ALERT_TYPE_LABELS: Record<AlertType | 'all', string> = {
  all: 'All',
  smog: 'Smog',
  ventilation: 'Ventilation',
  indoor: 'Indoor',
  community: 'Community',
  routine: 'Routine',
};
