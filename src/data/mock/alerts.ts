import type { AlertMessage } from '../../types/alerts';

/**
 * DEMO DATA — simulated alert feed.
 * `createdAt` offsets are relative to load time so the feed always looks fresh.
 */
const MINUTE = 60 * 1000;
const HOUR = 60 * MINUTE;

function minutesAgo(minutes: number): string {
  return new Date(Date.now() - minutes * MINUTE).toISOString();
}

function hoursAgo(hours: number): string {
  return new Date(Date.now() - hours * HOUR).toISOString();
}

export const BASE_ALERTS: AlertMessage[] = [
  {
    id: 'alert-smog-critical',
    type: 'smog',
    severity: 'critical',
    title: 'Severe smog episode: AQI 285 and climbing',
    body: 'The demo station average has held above 250 for 14 hours. Avoid all outdoor exercise, keep windows shut until the afternoon window, and run bedroom purifiers overnight.',
    createdAt: minutesAgo(12),
    actionLabel: 'Open Command Center',
    actionTo: '/',
    channel: 'push',
  },
  {
    id: 'alert-ventilation-window',
    type: 'ventilation',
    severity: 'warning',
    title: 'Afternoon ventilation window opens in 45 minutes',
    body: 'AQI is forecast to bottom out near 216 between 13:00 and 16:00. Plan a 20-minute cross-burst then rather than opening windows now.',
    createdAt: minutesAgo(48),
    actionLabel: 'View routine',
    actionTo: '/routine',
    channel: 'in-app',
  },
  {
    id: 'alert-indoor-kitchen',
    type: 'indoor',
    severity: 'warning',
    title: 'Kitchen PM2.5 spiked during the last cooking session',
    body: 'Simulated kitchen readings crossed 180 µg/m³ for 34 minutes. Starting the extractor 60 seconds before ignition prevents most of that plume.',
    createdAt: hoursAgo(3),
    actionLabel: 'Open Indoor Guardian',
    actionTo: '/indoor-air',
    channel: 'in-app',
  },
  {
    id: 'alert-community-challenge',
    type: 'community',
    severity: 'info',
    title: 'New challenge: Car-Free Friday',
    body: '638 commuters have committed to removing 2,000 car trips this month. The community is already 68% of the way there.',
    createdAt: hoursAgo(7),
    actionLabel: 'Join the challenge',
    actionTo: '/community',
    channel: 'email',
  },
  {
    id: 'alert-routine-reminder',
    type: 'routine',
    severity: 'info',
    title: 'Three routine tasks left for tonight',
    body: 'Purifier sleep mode, humidity check and standby shutdown are still open. Completing them keeps your streak alive.',
    createdAt: hoursAgo(11),
    actionLabel: 'Finish routine',
    actionTo: '/routine',
    channel: 'push',
  },
  {
    id: 'alert-smog-school',
    type: 'smog',
    severity: 'warning',
    title: 'School run exposure advisory',
    body: 'The 07:00-09:00 window sits at AQI 318 in the demo series. Fit N95 masks and consider the metro for the school leg.',
    createdAt: hoursAgo(19),
    actionLabel: 'Review protection plan',
    actionTo: '/alerts',
    channel: 'push',
  },
];

/** Severity ordering used by the alert filters. */
export const ALERT_SEVERITY_ORDER: Record<AlertMessage['severity'], number> = {
  critical: 0,
  warning: 1,
  info: 2,
};
