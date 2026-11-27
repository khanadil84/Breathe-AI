import {
  Bell,
  Calculator,
  CalendarCheck,
  Gauge,
  Home,
  Leaf,
  MessageSquareText,
  Settings,
  UserRound,
  Users,
  type LucideIcon,
} from 'lucide-react';

export interface NavItem {
  to: string;
  label: string;
  shortLabel: string;
  icon: LucideIcon;
  description: string;
}

/** Single source of truth for sidebar, drawer and routing labels. */
export const NAV_ITEMS: NavItem[] = [
  {
    to: '/',
    label: 'Command Center',
    shortLabel: 'Command',
    icon: Gauge,
    description: 'Live demo AQI, weather, trends and daily priorities',
  },
  {
    to: '/assistant',
    label: 'AI Assistant',
    shortLabel: 'Assistant',
    icon: MessageSquareText,
    description: 'Conversational clean-air guidance from the local mock engine',
  },
  {
    to: '/routine',
    label: 'Daily Routine',
    shortLabel: 'Routine',
    icon: CalendarCheck,
    description: 'Morning-to-night plan with interactive task tracking',
  },
  {
    to: '/indoor-air',
    label: 'Indoor Air Guardian',
    shortLabel: 'Indoor',
    icon: Home,
    description: 'Room-by-room simulated indoor air quality control',
  },
  {
    to: '/sustainability',
    label: 'Sustainable Choices',
    shortLabel: 'Choices',
    icon: Leaf,
    description: 'Compare transport, appliance and cooking emissions',
  },
  {
    to: '/impact',
    label: 'Impact Calculator',
    shortLabel: 'Impact',
    icon: Calculator,
    description: 'CO₂ avoided, energy saved and weekly impact charts',
  },
  {
    to: '/community',
    label: 'Community',
    shortLabel: 'Community',
    icon: Users,
    description: 'Challenges, leaderboard, badges and collective progress',
  },
  {
    to: '/profile',
    label: 'Family Profile',
    shortLabel: 'Profile',
    icon: UserRound,
    description: 'Household preferences that personalise every module',
  },
  {
    to: '/alerts',
    label: 'Alert Center',
    shortLabel: 'Alerts',
    icon: Bell,
    description: 'Simulated smog, ventilation, indoor and community alerts',
  },
  {
    to: '/settings',
    label: 'Settings',
    shortLabel: 'Settings',
    icon: Settings,
    description: 'Notifications, display options and demo data controls',
  },
];
