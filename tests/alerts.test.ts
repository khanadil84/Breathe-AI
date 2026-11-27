import { describe, expect, it } from 'vitest';
import { BASE_ALERTS } from '../src/data/mock/alerts';
import { DEFAULT_PROFILE } from '../src/data/mock/profileDefaults';
import {
  ALERT_TYPE_LABELS,
  buildAlerts,
  filterAlerts,
  unreadCount,
} from '../src/services/alertService';

describe('buildAlerts', () => {
  it('always includes the static catalogue plus contextual entries', () => {
    const alerts = buildAlerts(DEFAULT_PROFILE, 285);
    expect(alerts.length).toBeGreaterThanOrEqual(BASE_ALERTS.length);
    for (const base of BASE_ALERTS) {
      expect(alerts.some((alert) => alert.id === base.id)).toBe(true);
    }
  });

  it('adds a warning-level smog alert for the demo reading of 285', () => {
    const alerts = buildAlerts(DEFAULT_PROFILE, 285);
    const smog = alerts.find((alert) => alert.id === 'ctx-poor-smog');
    expect(smog).toBeDefined();
    expect(smog?.severity).toBe('warning');
    expect(smog?.type).toBe('smog');
  });

  it('escalates to a critical alert above 300', () => {
    const alerts = buildAlerts(DEFAULT_PROFILE, 450);
    const severe = alerts.find((alert) => alert.id === 'ctx-severe-smog');
    expect(severe?.severity).toBe('critical');
    expect(alerts.some((alert) => alert.id === 'ctx-poor-smog')).toBe(false);
  });

  it('adds the no-purifier indoor alert for larger households', () => {
    const alerts = buildAlerts({ ...DEFAULT_PROFILE, hasAirPurifier: false }, 120);
    expect(alerts.some((alert) => alert.id === 'ctx-no-purifier')).toBe(true);

    const clean = buildAlerts(DEFAULT_PROFILE, 120);
    expect(clean.some((alert) => alert.id === 'ctx-no-purifier')).toBe(false);
  });

  it('sorts the feed by severity then recency', () => {
    const alerts = buildAlerts(DEFAULT_PROFILE, 450);
    const rank = { critical: 0, warning: 1, info: 2 } as const;
    for (let index = 1; index < alerts.length; index += 1) {
      const previous = rank[alerts[index - 1].severity];
      const current = rank[alerts[index].severity];
      expect(current).toBeGreaterThanOrEqual(previous);
    }
  });

  it('appends caller-supplied extras', () => {
    const extra = BASE_ALERTS[0];
    const alerts = buildAlerts(DEFAULT_PROFILE, 285, [extra]);
    expect(alerts.filter((alert) => alert.id === extra.id)).toHaveLength(1);
  });
});

describe('filterAlerts', () => {
  const alerts = buildAlerts(DEFAULT_PROFILE, 285);

  it('filters by type', () => {
    const smogOnly = filterAlerts(alerts, { type: 'smog', unreadOnly: false }, []);
    expect(smogOnly.length).toBeGreaterThan(0);
    expect(smogOnly.every((alert) => alert.type === 'smog')).toBe(true);
  });

  it('excludes read alerts when unreadOnly is set', () => {
    const first = alerts[0];
    const unread = filterAlerts(alerts, { type: 'all', unreadOnly: true }, [first.id]);
    expect(unread.some((alert) => alert.id === first.id)).toBe(false);
    expect(unread.length).toBe(alerts.length - 1);
  });

  it('returns everything for the open filter', () => {
    expect(filterAlerts(alerts, { type: 'all', unreadOnly: false }, [])).toHaveLength(
      alerts.length,
    );
  });
});

describe('unreadCount', () => {
  it('counts alerts whose ids are not in the read set', () => {
    const alerts = buildAlerts(DEFAULT_PROFILE, 285);
    expect(unreadCount(alerts, [])).toBe(alerts.length);
    expect(unreadCount(alerts, alerts.map((alert) => alert.id))).toBe(0);
    expect(unreadCount(alerts, [alerts[0].id])).toBe(alerts.length - 1);
  });
});

describe('ALERT_TYPE_LABELS', () => {
  it('labels every alert type plus the all-filter', () => {
    expect(ALERT_TYPE_LABELS.all).toBe('All');
    expect(ALERT_TYPE_LABELS.smog).toBe('Smog');
    expect(ALERT_TYPE_LABELS.indoor).toBe('Indoor');
    expect(Object.keys(ALERT_TYPE_LABELS)).toEqual(
      expect.arrayContaining(['all', 'smog', 'ventilation', 'indoor', 'community', 'routine']),
    );
  });
});
