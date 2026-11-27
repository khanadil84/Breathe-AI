import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { BellOff, CheckCheck, Inbox, Mail, MessageSquare, Smartphone } from 'lucide-react';
import type { AlertType } from '../types/alerts';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useAlerts } from '../app/providers/AppProviders';
import { ALERT_TYPE_LABELS, filterAlerts } from '../services/alertService';
import { relativeTime } from '../utils/date';
import { PageHeader } from '../components/common/PageHeader';
import { Card } from '../components/common/Card';
import { Button } from '../components/common/Button';
import { Tabs, type TabOption } from '../components/common/Tabs';
import { Badge, DemoBadge } from '../components/common/Badge';
import { EmptyState } from '../components/common/States';
import { Switch } from '../components/common/Controls';
import { cn } from '../utils/cn';

const SEVERITY_STYLES = {
  critical: { ring: 'border-red-200 bg-red-50/70', badge: 'danger' as const, dot: 'bg-red-500' },
  warning: { ring: 'border-amber-200 bg-amber-50/60', badge: 'warning' as const, dot: 'bg-amber-500' },
  info: { ring: 'border-sky-100 bg-sky-50/50', badge: 'info' as const, dot: 'bg-sky-500' },
};

const CHANNEL_ICONS = {
  push: Smartphone,
  email: Mail,
  'in-app': MessageSquare,
};

const TYPE_OPTIONS: TabOption<AlertType | 'all'>[] = (
  Object.keys(ALERT_TYPE_LABELS) as Array<AlertType | 'all'>
).map((value) => ({ value, label: ALERT_TYPE_LABELS[value] }));

/**
 * Module 9 — Alert Center.
 * Simulated alert feed with filters, read state and deep links.
 */
export default function AlertCenterPage() {
  useDocumentTitle('Alert Center');
  const { alerts, readIds, unread, markRead, markUnread, markAllRead } = useAlerts();
  const [typeFilter, setTypeFilter] = useState<AlertType | 'all'>('all');
  const [unreadOnly, setUnreadOnly] = useState(false);

  const visible = useMemo(
    () => filterAlerts(alerts, { type: typeFilter, unreadOnly }, readIds),
    [alerts, typeFilter, unreadOnly, readIds],
  );

  return (
    <div className="animate-fade-up space-y-6">
      <PageHeader
        eyebrow="Module 09 · Alert Center"
        title="Everything that needs your attention"
        description={`${unread} unread of ${alerts.length} simulated alerts, ordered by severity. Alerts are generated from your profile and the demo AQI.`}
        actions={
          <>
            <DemoBadge label="SIMULATED ALERTS" />
            <Button
              variant="secondary"
              icon={<CheckCheck className="size-4" />}
              onClick={markAllRead}
              disabled={unread === 0}
            >
              Mark all read
            </Button>
          </>
        }
      />

      <div className="flex flex-wrap items-center justify-between gap-4">
        <Tabs ariaLabel="Filter alerts by type" value={typeFilter} onChange={setTypeFilter} options={TYPE_OPTIONS} />
        <div className="rounded-2xl border border-charcoal-100 bg-white px-4 py-2 shadow-sm">
          <Switch label="Unread only" checked={unreadOnly} onChange={setUnreadOnly} />
        </div>
      </div>

      {visible.length === 0 ? (
        <EmptyState
          title={unreadOnly ? 'No unread alerts' : 'No alerts match this filter'}
          message={
            unreadOnly
              ? 'You are all caught up. Switch off the unread filter to review the full simulated feed.'
              : 'Try a different category — the feed always contains smog, routine and community notifications.'
          }
          action={
            <Button variant="secondary" onClick={() => setTypeFilter('all')}>
              Show all alerts
            </Button>
          }
        />
      ) : (
        <ul className="space-y-4">
          {visible.map((alert) => {
            const read = readIds.includes(alert.id);
            const styles = SEVERITY_STYLES[alert.severity];
            const ChannelIcon = CHANNEL_ICONS[alert.channel];

            return (
              <li key={alert.id}>
                <Card
                  className={cn(
                    'relative overflow-hidden border p-5 transition-all duration-200',
                    styles.ring,
                    read && 'opacity-70',
                  )}
                >
                  <span className={cn('absolute inset-y-0 left-0 w-1', styles.dot)} aria-hidden="true" />
                  <div className="flex flex-wrap items-start justify-between gap-4 pl-3">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge tone={styles.badge}>{alert.severity}</Badge>
                        <Badge tone="brand">{ALERT_TYPE_LABELS[alert.type]}</Badge>
                        <span className="inline-flex items-center gap-1 text-[11px] text-charcoal-400">
                          <ChannelIcon className="size-3" aria-hidden="true" />
                          {alert.channel}
                        </span>
                        <span className="text-[11px] text-charcoal-400">· {relativeTime(alert.createdAt)}</span>
                        {!read ? (
                          <span className="size-1.5 rounded-full bg-red-500" title="Unread" aria-label="Unread" />
                        ) : null}
                      </div>
                      <p className="mt-2 text-sm font-semibold text-charcoal-800">{alert.title}</p>
                      <p className="mt-1 max-w-3xl text-xs leading-relaxed text-charcoal-500">{alert.body}</p>
                    </div>

                    <div className="flex shrink-0 flex-wrap items-center gap-2">
                      <Link
                        to={alert.actionTo}
                        onClick={() => markRead(alert.id)}
                        className="focus-ring inline-flex items-center rounded-2xl bg-white px-3.5 py-2 text-xs font-semibold text-forest-700 ring-1 ring-forest-200 transition-colors hover:bg-mint-50"
                      >
                        {alert.actionLabel}
                      </Link>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => (read ? markUnread(alert.id) : markRead(alert.id))}
                      >
                        {read ? 'Mark unread' : 'Mark read'}
                      </Button>
                    </div>
                  </div>
                </Card>
              </li>
            );
          })}
        </ul>
      )}

      <Card className="flex flex-wrap items-center gap-4 border-dashed p-5">
        <BellOff className="size-5 text-charcoal-400" aria-hidden="true" />
        <p className="flex-1 text-xs leading-relaxed text-charcoal-500">
          Alerts are generated locally from the demo AQI and your household profile — no push
          service, email gateway or third-party notification provider is contacted. Channel labels
          are illustrative only.
        </p>
        <Link
          to="/settings"
          className="focus-ring rounded-2xl bg-charcoal-50 px-4 py-2.5 text-xs font-semibold text-charcoal-600 hover:bg-charcoal-100"
        >
          Notification settings
        </Link>
      </Card>

      {unread === 0 ? (
        <p className="flex items-center justify-center gap-2 text-xs text-charcoal-400">
          <Inbox className="size-4" aria-hidden="true" /> Inbox zero — nice work.
        </p>
      ) : null}
    </div>
  );
}
