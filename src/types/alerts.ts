export type AlertType = 'smog' | 'ventilation' | 'indoor' | 'community' | 'routine';

export type AlertSeverity = 'critical' | 'warning' | 'info';

export interface AlertMessage {
  id: string;
  type: AlertType;
  severity: AlertSeverity;
  title: string;
  body: string;
  /** ISO timestamp used for relative-time rendering. */
  createdAt: string;
  actionLabel: string;
  /** In-app route the alert deep-links to. */
  actionTo: string;
  channel: 'push' | 'email' | 'in-app';
}
