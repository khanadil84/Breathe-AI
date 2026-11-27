import { Link, useLocation } from 'react-router-dom';
import { Bell, MapPin, Menu } from 'lucide-react';
import { NAV_ITEMS } from '../../app/navigation';
import { useProfile } from '../../app/providers/AppProviders';
import { CURRENT_CONDITIONS } from '../../data/mock/aqi';
import { getAqiCategory } from '../../utils/aqi';
import { DemoBadge } from './Badge';
import { cn } from '../../utils/cn';

export interface TopbarProps {
  onMenuClick: () => void;
  unreadCount: number;
}

/** Sticky application header: context, AQI chip and alert shortcut. */
export function Topbar({ onMenuClick, unreadCount }: TopbarProps) {
  const { profile } = useProfile();
  const { pathname } = useLocation();
  const current = NAV_ITEMS.find((item) => item.to === pathname);
  const category = getAqiCategory(CURRENT_CONDITIONS.aqi);

  return (
    <header className="sticky top-0 z-30 border-b border-charcoal-100/80 bg-white/85 backdrop-blur-lg">
      <div className="flex h-16 items-center gap-3 px-4 sm:px-6">
        <button
          type="button"
          onClick={onMenuClick}
          aria-label="Open navigation menu"
          className="focus-ring grid size-10 shrink-0 place-items-center rounded-xl text-charcoal-600 hover:bg-charcoal-100 lg:hidden"
        >
          <Menu className="size-5" />
        </button>

        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-charcoal-800">
            {current?.label ?? 'BREATHE AI'}
          </p>
          <p className="hidden truncate text-xs text-charcoal-400 sm:block">
            {current?.description ?? 'Breathe Smarter. Live Healthier.'}
          </p>
        </div>

        <DemoBadge className="hidden sm:inline-flex" />

        <span
          className="hidden items-center gap-1.5 rounded-full bg-mint-50 px-3 py-1.5 text-xs font-semibold text-forest-700 ring-1 ring-forest-100 md:inline-flex"
          title="Demonstration location"
        >
          <MapPin className="size-3.5" aria-hidden="true" />
          {profile.location.split(',')[0]}
        </span>

        <span
          className="inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-bold text-white shadow-sm"
          style={{ backgroundColor: category.color }}
          title={`Simulated AQI — ${category.label}`}
        >
          <span className="text-[10px] font-semibold uppercase tracking-wider opacity-80">AQI</span>
          {CURRENT_CONDITIONS.aqi}
          <span className="hidden font-medium opacity-90 sm:inline">{category.label}</span>
        </span>

        <Link
          to="/alerts"
          aria-label={`Alert Center, ${unreadCount} unread`}
          className={cn(
            'focus-ring relative grid size-10 shrink-0 place-items-center rounded-xl text-charcoal-600 transition-colors hover:bg-charcoal-100',
            unreadCount > 0 && 'text-forest-700',
          )}
        >
          <Bell className="size-5" />
          {unreadCount > 0 ? (
            <span className="absolute -right-0.5 -top-0.5 grid min-w-4 place-items-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white">
              {unreadCount > 9 ? '9+' : unreadCount}
            </span>
          ) : null}
        </Link>

        <span
          className="grid size-10 shrink-0 place-items-center rounded-full bg-gradient-to-br from-forest-600 to-forest-400 text-xs font-bold text-white ring-2 ring-white shadow-sm"
          title={profile.displayName}
        >
          {profile.displayName.trim().charAt(0).toUpperCase() || 'H'}
        </span>
      </div>
    </header>
  );
}
