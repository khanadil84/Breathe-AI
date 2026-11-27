import { NavLink } from 'react-router-dom';
import { X, Wind } from 'lucide-react';
import { NAV_ITEMS } from '../../app/navigation';
import { DemoBadge } from '../common/Badge';
import { cn } from '../../utils/cn';

export interface SidebarNavProps {
  collapsed?: boolean;
  onNavigate?: () => void;
  unreadCount?: number;
  className?: string;
}

function NavItemLink({
  item,
  unread,
  onNavigate,
  compact,
}: {
  item: (typeof NAV_ITEMS)[number];
  unread: number;
  onNavigate?: () => void;
  compact?: boolean;
}) {
  return (
    <NavLink
      to={item.to}
      end={item.to === '/'}
      onClick={onNavigate}
      title={compact ? item.label : undefined}
      className={({ isActive }) =>
        cn(
          'focus-ring group relative flex items-center gap-3 rounded-2xl px-3 py-2.5 text-sm font-medium transition-all duration-200',
          isActive
            ? 'gradient-forest text-white shadow-md shadow-forest-900/30'
            : 'text-mint-100/75 hover:bg-white/10 hover:text-white',
        )
      }
    >
      <item.icon className="size-[18px] shrink-0" aria-hidden="true" />
      <span className="truncate">{compact ? item.shortLabel : item.label}</span>
      {unread > 0 && item.to === '/alerts' ? (
        <span className="ml-auto grid min-w-5 place-items-center rounded-full bg-red-500 px-1.5 py-0.5 text-[10px] font-bold text-white">
          {unread > 99 ? '99+' : unread}
        </span>
      ) : null}
    </NavLink>
  );
}

/** Desktop sidebar rail. */
export function SidebarNav({ collapsed = false, unreadCount = 0, className }: SidebarNavProps) {
  return (
    <div className={cn('flex h-full flex-col', className)}>
      <div className="flex items-center gap-3 px-5 py-6">
        <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-mint-300 to-forest-500 shadow-inner">
          <Wind className="size-6 text-forest-900" aria-hidden="true" />
        </span>
        {!collapsed && (
          <div className="min-w-0">
            <p className="truncate text-base font-semibold tracking-tight text-white">BREATHE AI</p>
            <p className="truncate text-[11px] font-medium tracking-wide text-mint-300/80">
              Breathe Smarter. Live Healthier.
            </p>
          </div>
        )}
      </div>

      <nav aria-label="Primary" className="flex-1 space-y-1 overflow-y-auto px-3 pb-4 no-scrollbar">
        {NAV_ITEMS.map((item) => (
          <NavItemLink key={item.to} item={item} unread={unreadCount} compact={collapsed} />
        ))}
      </nav>

      <div className="border-t border-white/10 px-4 py-4">
        {!collapsed && <DemoBadge className="mb-2" />}
        <p className="text-[10px] leading-relaxed text-mint-200/50">
          Simulated readings only. No live sensors or external APIs are connected.
        </p>
      </div>
    </div>
  );
}

export interface MobileDrawerProps {
  open: boolean;
  onClose: () => void;
  unreadCount: number;
}

/** Off-canvas navigation for tablet and mobile viewports. */
export function MobileDrawer({ open, onClose, unreadCount }: MobileDrawerProps) {
  return (
    <div className={cn('fixed inset-0 z-40 lg:hidden', open ? '' : 'pointer-events-none')}>
      <div
        className={cn(
          'absolute inset-0 bg-charcoal-900/50 backdrop-blur-sm transition-opacity duration-300',
          open ? 'opacity-100' : 'opacity-0',
        )}
        onClick={onClose}
        aria-hidden="true"
      />
      <aside
        aria-hidden={!open}
        className={cn(
          'absolute inset-y-0 left-0 w-[17rem] max-w-[85vw] overflow-y-auto bg-forest-900 shadow-2xl transition-transform duration-300 ease-out',
          open ? 'translate-x-0' : '-translate-x-full',
        )}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close navigation"
          className="focus-ring absolute right-3 top-5 rounded-full p-2 text-mint-200 hover:bg-white/10"
        >
          <X className="size-5" />
        </button>
        <SidebarNav unreadCount={unreadCount} onNavigate={onClose} />
      </aside>
    </div>
  );
}
