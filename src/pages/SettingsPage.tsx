import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bell,
  Database,
  Eye,
  Info,
  Monitor,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { usePreferences, useProfile } from '../app/providers/AppProviders';
import { clearAllAppKeys, isStorageAvailable, STORAGE_KEYS } from '../utils/storage';
import { CURRENT_CONDITIONS } from '../data/mock/aqi';
import { PageHeader } from '../components/common/PageHeader';
import { Card, CardHeader } from '../components/common/Card';
import { Button } from '../components/common/Button';
import { Switch } from '../components/common/Controls';
import { Badge, DemoBadge } from '../components/common/Badge';
import { ConfirmDialog } from '../components/common/ConfirmDialog';

const STORAGE_ROWS: Array<{ key: string; label: string }> = [
  { key: STORAGE_KEYS.profile, label: 'Household profile' },
  { key: STORAGE_KEYS.preferences, label: 'Display & notification preferences' },
  { key: STORAGE_KEYS.routine, label: 'Daily routine completions' },
  { key: STORAGE_KEYS.alerts, label: 'Read alert identifiers' },
  { key: STORAGE_KEYS.community, label: 'Community joins & contributions' },
  { key: STORAGE_KEYS.impact, label: 'Impact log history' },
  { key: STORAGE_KEYS.chat, label: 'Assistant conversation' },
  { key: STORAGE_KEYS.indoor, label: 'Indoor guardian control overrides' },
];

/**
 * Module 10 — Settings.
 * Profile shortcuts, notification and display preferences, demo-data
 * transparency and the full application reset.
 */
export default function SettingsPage() {
  useDocumentTitle('Settings');
  const { profile } = useProfile();
  const { preferences, setPreference, resetPreferences } = usePreferences();
  const [confirmReset, setConfirmReset] = useState(false);
  const [resetResult, setResetResult] = useState<{ cleared: number; failed: number } | null>(null);

  const handleFullReset = () => {
    const { cleared, failed } = clearAllAppKeys();
    setResetResult({ cleared: cleared.length, failed: failed.length });
    setConfirmReset(false);
  };

  return (
    <div className="animate-fade-up space-y-6">
      <PageHeader
        eyebrow="Module 10 · Settings"
        title="Tune the application to your liking"
        description="Notifications, display behaviour, demo-data transparency and a complete local reset."
        actions={<DemoBadge />}
      />

      <div className="grid gap-6 xl:grid-cols-2">
        {/* Display preferences */}
        <Card className="p-6">
          <CardHeader
            title="Display preferences"
            description="How simulated data and motion behave in the UI"
            icon={<Monitor className="size-5" />}
            className="mb-5"
          />
          <div className="space-y-5">
            <Switch
              label="Show DEMO DATA labels"
              description="Hides or reveals every simulated-data marker across the ten modules."
              checked={preferences.showDemoLabels}
              onChange={(checked) => setPreference('showDemoLabels', checked)}
            />
            <Switch
              label="Enable chart & micro-interaction animations"
              description="Turn off to reduce motion in Recharts and page transitions."
              checked={preferences.enableAnimations}
              onChange={(checked) => setPreference('enableAnimations', checked)}
            />
            <Switch
              label="Simulate data-source errors"
              description="Forces every module into its error branch so loading, failure and retry states can be verified."
              checked={preferences.simulateDataErrors}
              onChange={(checked) => setPreference('simulateDataErrors', checked)}
            />
          </div>
          {preferences.simulateDataErrors ? (
            <p className="mt-4 rounded-2xl bg-amber-50 p-3.5 text-xs leading-relaxed text-amber-700">
              Error simulation is <strong>on</strong>. Modules will show their failure state with a
              retry button until you switch this off.
            </p>
          ) : null}
        </Card>

        {/* Notification preferences */}
        <Card className="p-6">
          <CardHeader
            title="Notification settings"
            description="Controls which simulated alerts are generated"
            icon={<Bell className="size-5" />}
            className="mb-5"
          />
          <div className="space-y-5">
            <Switch
              label="Severe-smog alerts"
              description="Critical and warning AQI notifications for your location."
              checked={preferences.severeSmogAlerts}
              onChange={(checked) => setPreference('severeSmogAlerts', checked)}
            />
            <Switch
              label="Routine reminders"
              description="Nightly nudge when routine tasks are still open."
              checked={preferences.routineReminders}
              onChange={(checked) => setPreference('routineReminders', checked)}
            />
            <Switch
              label="Community updates"
              description="Challenge openings, leaderboard moves and badge unlocks."
              checked={preferences.communityUpdates}
              onChange={(checked) => setPreference('communityUpdates', checked)}
            />
            <Switch
              label="Weekly digest"
              description="Summary of your impact and community contribution."
              checked={preferences.weeklyDigest}
              onChange={(checked) => setPreference('weeklyDigest', checked)}
            />
          </div>
          <Button variant="ghost" size="sm" className="mt-5" onClick={resetPreferences}>
            Restore default preferences
          </Button>
        </Card>

        {/* Demo data transparency */}
        <Card className="p-6">
          <CardHeader
            title="Demo data information"
            description="What is simulated and where it lives"
            icon={<Database className="size-5" />}
            action={<Badge tone="demo">mock only</Badge>}
            className="mb-5"
          />
          <ul className="space-y-3 text-xs leading-relaxed text-charcoal-600">
            <li className="flex gap-2">
              <Eye className="mt-0.5 size-3.5 shrink-0 text-forest-500" aria-hidden="true" />
              Current reading is a fixed demonstration of AQI{' '}
              <strong className="font-semibold text-charcoal-800">{CURRENT_CONDITIONS.aqi}</strong> with
              PM2.5 {CURRENT_CONDITIONS.pm25} µg/m³ and PM10 {CURRENT_CONDITIONS.pm10} µg/m³ for{' '}
              {profile.location}.
            </li>
            <li className="flex gap-2">
              <Sparkles className="mt-0.5 size-3.5 shrink-0 text-forest-500" aria-hidden="true" />
              The assistant is a local keyword-and-template engine — no external AI model, no API key
              and no network request.
            </li>
            <li className="flex gap-2">
              <ShieldCheck className="mt-0.5 size-3.5 shrink-0 text-forest-500" aria-hidden="true" />
              Emission factors, community members, alerts and indoor readings are illustrative
              datasets in <code className="rounded bg-charcoal-100 px-1">src/data/mock/</code>.
            </li>
            <li className="flex gap-2">
              <Info className="mt-0.5 size-3.5 shrink-0 text-forest-500" aria-hidden="true" />
              Nothing on this page contacts a live sensor, AQI service, payment provider or external
              API.
            </li>
          </ul>

          <div className="mt-5 rounded-2xl bg-charcoal-50 p-4">
            <p className="text-[10px] font-bold uppercase tracking-wide text-charcoal-400">
              Local storage status
            </p>
            <p className="mt-1.5 text-xs text-charcoal-600">
              {isStorageAvailable()
                ? 'Persistent storage available.'
                : 'Storage unavailable — running from memory only.'}
            </p>
            <ul className="mt-3 space-y-1.5">
              {STORAGE_ROWS.map((row) => (
                <li key={row.key} className="flex items-center justify-between gap-3 text-[11px]">
                  <span className="truncate text-charcoal-500">{row.label}</span>
                  <code className="truncate text-[10px] text-charcoal-400" title={row.key}>
                    {row.key}
                  </code>
                </li>
              ))}
            </ul>
          </div>
        </Card>

        {/* Profile + reset */}
        <Card className="p-6">
          <CardHeader
            title="Profile & reset"
            description="Shortcuts for household data and the full wipe"
            icon={<RotateCcw className="size-5" />}
            className="mb-5"
          />

          <div className="rounded-3xl border border-charcoal-100 p-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-sm font-semibold text-charcoal-800">{profile.displayName}</p>
                <p className="text-xs text-charcoal-500">
                  {profile.location} · {profile.householdSize} members
                </p>
              </div>
              <Link
                to="/profile"
                className="focus-ring rounded-2xl bg-charcoal-50 px-3.5 py-2 text-xs font-semibold text-charcoal-600 hover:bg-charcoal-100"
              >
                Edit profile
              </Link>
            </div>
          </div>

          <div className="mt-4 rounded-3xl border border-red-100 bg-red-50/60 p-4">
            <p className="flex items-center gap-2 text-sm font-semibold text-red-700">
              <Trash2 className="size-4" aria-hidden="true" />
              Reset demo application
            </p>
            <p className="mt-1.5 text-xs leading-relaxed text-red-600/90">
              Clears every BREATHE AI key from local storage — profile, preferences, routine,
              alerts, community, impact log, chat history and indoor controls — then reloads the
              application with fresh defaults.
            </p>
            <Button variant="danger" size="sm" className="mt-3" onClick={() => setConfirmReset(true)}>
              Reset everything
            </Button>
          </div>

          {resetResult ? (
            <div
              role="status"
              className="mt-4 rounded-2xl bg-emerald-50 p-4 text-xs text-emerald-700 ring-1 ring-emerald-100"
            >
              Cleared {resetResult.cleared} key{resetResult.cleared === 1 ? '' : 's'}
              {resetResult.failed > 0 ? `, ${resetResult.failed} could not be cleared` : ''}. Reloading…
              <button
                type="button"
                className="focus-ring ml-2 underline"
                onClick={() => window.location.reload()}
              >
                Reload now
              </button>
            </div>
          ) : null}
        </Card>
      </div>

      <ConfirmDialog
        open={confirmReset}
        title="Reset the entire demo application?"
        message="This removes all locally stored BREATHE AI data and restores demo defaults. It cannot be undone."
        confirmLabel="Reset everything"
        destructive
        onConfirm={handleFullReset}
        onCancel={() => setConfirmReset(false)}
      />
    </div>
  );
}
