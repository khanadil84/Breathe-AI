import { useEffect, useState } from 'react';
import { Outlet } from 'react-router-dom';
import { SidebarNav, MobileDrawer } from '../../components/common/SidebarNav';
import { Topbar } from '../../components/common/Topbar';
import { useAlerts } from '../providers/AppProviders';

/**
 * Application shell: fixed desktop sidebar, drawer navigation on small
 * screens, sticky topbar and the routed module outlet.
 * The drawer closes itself on navigation (SidebarNav `onNavigate`) and is
 * hidden by CSS at desktop widths, so no route-change effect is needed.
 */
export function AppLayout() {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const { unread } = useAlerts();

  // Lock background scroll while the mobile drawer is open.
  useEffect(() => {
    document.body.style.overflow = drawerOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [drawerOpen]);

  return (
    <div className="min-h-screen lg:pl-64">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 bg-forest-900 lg:block">
        <SidebarNav unreadCount={unread} />
      </aside>

      <MobileDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} unreadCount={unread} />

      <div className="flex min-h-screen flex-col">
        <Topbar onMenuClick={() => setDrawerOpen(true)} unreadCount={unread} />
        <main className="mx-auto w-full max-w-[1500px] flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <Outlet />
        </main>
        <footer className="border-t border-charcoal-100 bg-white/60 px-4 py-5 text-center text-xs text-charcoal-400 sm:px-6">
          BREATHE AI · Simulated demonstration data only · No live sensors, AI APIs or paid services
        </footer>
      </div>
    </div>
  );
}
