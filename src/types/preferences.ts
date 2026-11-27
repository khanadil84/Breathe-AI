export interface DisplayPreferences {
  showDemoLabels: boolean;
  enableAnimations: boolean;
  /** Forces every mock query into its error branch so error UI is verifiable. */
  simulateDataErrors: boolean;
}

export interface NotificationPreferences {
  severeSmogAlerts: boolean;
  routineReminders: boolean;
  communityUpdates: boolean;
  weeklyDigest: boolean;
}

export interface AppPreferences extends DisplayPreferences, NotificationPreferences {
  version: number;
}

export interface NavigationItem {
  to: string;
  label: string;
  shortLabel: string;
  badgeCount?: number;
}
