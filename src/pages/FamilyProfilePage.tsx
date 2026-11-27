import { useState } from 'react';
import { AlertCircle, CheckCircle2, Save, Sparkles, Undo2 } from 'lucide-react';
import type { HouseholdProfile } from '../types/profile';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useProfile } from '../app/providers/AppProviders';
import { COOKING_LABELS, DEFAULT_PROFILE, SUPPORTED_LOCATIONS, TRANSPORT_LABELS } from '../data/mock/profileDefaults';
import { PROFILE_LIMITS } from '../utils/validation';
import { PageHeader } from '../components/common/PageHeader';
import { Card, CardHeader } from '../components/common/Card';
import { Button } from '../components/common/Button';
import { Input, Select } from '../components/common/Inputs';
import { Switch } from '../components/common/Controls';
import { Tabs } from '../components/common/Tabs';
import { Badge, DemoBadge } from '../components/common/Badge';
import { ConfirmDialog } from '../components/common/ConfirmDialog';

const TRANSPORT_OPTIONS = (Object.keys(TRANSPORT_LABELS) as Array<HouseholdProfile['transportMode']>).map(
  (value) => ({ value, label: TRANSPORT_LABELS[value] }),
);

const COOKING_OPTIONS = (Object.keys(COOKING_LABELS) as Array<HouseholdProfile['cookingMethod']>).map(
  (value) => ({ value, label: COOKING_LABELS[value] }),
);

const LOCATION_OPTIONS = SUPPORTED_LOCATIONS.map((value) => ({ value, label: value }));

/**
 * Module 8 — Family Profile.
 * Validated household form that personalises every other module.
 */
export default function FamilyProfilePage() {
  useDocumentTitle('Family Profile');
  const { profile, updateProfile, resetProfile, storageAvailable } = useProfile();

  const [draft, setDraft] = useState<HouseholdProfile>(profile);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saved, setSaved] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [dirty, setDirty] = useState(false);

  const patch = (updates: Partial<HouseholdProfile>) => {
    setDraft((current) => ({ ...current, ...updates }));
    setDirty(true);
    setSaved(false);
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const result = updateProfile(draft);
    setErrors(result.errors);
    if (result.ok) {
      setSaved(true);
      setDirty(false);
      window.setTimeout(() => setSaved(false), 3200);
    } else {
      setSaved(false);
      const firstInvalid = document.querySelector('[aria-invalid="true"]');
      if (firstInvalid instanceof HTMLElement) firstInvalid.focus();
    }
  };

  const handleReset = () => {
    resetProfile();
    setDraft(DEFAULT_PROFILE);
    setErrors({});
    setDirty(false);
    setConfirmReset(false);
  };

  const personalisationNotes = [
    {
      label: 'Routine filtering',
      value: `${draft.childrenCount} child · ${draft.elderlyCount} elderly tasks toggle automatically`,
    },
    { label: 'Alert generation', value: draft.hasAirPurifier ? 'Purifier-based indoor alerts enabled' : 'No-purifier indoor alerts enabled' },
    { label: 'Assistant context', value: `Transport: ${TRANSPORT_LABELS[draft.transportMode]}` },
    { label: 'Kitchen guidance', value: `Cooking: ${COOKING_LABELS[draft.cookingMethod]}` },
    { label: 'Exercise window', value: `Preferred slot: ${draft.outdoorExercisePreferredTime}` },
    { label: 'Smog alerts', value: draft.receiveSmogAlerts ? 'Push-style alerts enabled' : 'Muted' },
  ];

  return (
    <div className="animate-fade-up space-y-6">
      <PageHeader
        eyebrow="Module 08 · Family Profile"
        title="Shape the advice around your household"
        description="Location, household composition, transport and cooking choices drive recommendations in every other module."
        actions={
          <>
            <DemoBadge />
            <Badge tone={storageAvailable ? 'success' : 'warning'}>
              {storageAvailable ? 'saved on this device' : 'memory only — storage blocked'}
            </Badge>
          </>
        }
      />

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
        <Card className="p-6">
          <CardHeader title="Household details" description="All fields are validated before they are saved" className="mb-6" />

          <form onSubmit={handleSubmit} noValidate className="space-y-6">
            <div className="grid gap-5 sm:grid-cols-2">
              <Input
                label="Contact name"
                value={draft.displayName}
                maxLength={PROFILE_LIMITS.displayNameMax}
                error={errors.displayName}
                hint={`Max ${PROFILE_LIMITS.displayNameMax} characters`}
                onChange={(event) => patch({ displayName: event.target.value })}
                placeholder="e.g. Sharma Household"
              />
              <Select
                label="Location"
                value={draft.location}
                options={LOCATION_OPTIONS}
                error={errors.location}
                onChange={(event) => patch({ location: event.target.value })}
              />
            </div>

            <div className="grid gap-5 sm:grid-cols-3">
              <Input
                label="Household size"
                type="number"
                min={PROFILE_LIMITS.householdSizeMin}
                max={PROFILE_LIMITS.householdSizeMax}
                value={draft.householdSize}
                error={errors.householdSize}
                onChange={(event) => patch({ householdSize: Number(event.target.value) })}
              />
              <Input
                label="Children"
                type="number"
                min={0}
                max={PROFILE_LIMITS.childrenMax}
                value={draft.childrenCount}
                error={errors.childrenCount}
                onChange={(event) => patch({ childrenCount: Number(event.target.value) })}
              />
              <Input
                label="Elderly members"
                type="number"
                min={0}
                max={PROFILE_LIMITS.elderlyMax}
                value={draft.elderlyCount}
                error={errors.elderlyCount}
                onChange={(event) => patch({ elderlyCount: Number(event.target.value) })}
              />
            </div>

            <Input
              label="Members with respiratory risk"
              type="number"
              min={0}
              max={PROFILE_LIMITS.respiratoryRiskMax}
              value={draft.membersWithRespiratoryRisk}
              error={errors.membersWithRespiratoryRisk}
              hint="Used to prioritise mask, purifier and exercise advice"
              onChange={(event) => patch({ membersWithRespiratoryRisk: Number(event.target.value) })}
            />

            <div className="grid gap-5 sm:grid-cols-2">
              <Select
                label="Primary transport"
                value={draft.transportMode}
                options={TRANSPORT_OPTIONS}
                error={errors.transportMode}
                onChange={(event) =>
                  patch({ transportMode: event.target.value as HouseholdProfile['transportMode'] })
                }
              />
              <Select
                label="Cooking method"
                value={draft.cookingMethod}
                options={COOKING_OPTIONS}
                error={errors.cookingMethod}
                onChange={(event) =>
                  patch({ cookingMethod: event.target.value as HouseholdProfile['cookingMethod'] })
                }
              />
            </div>

            <div className="space-y-1.5">
              <p className="text-xs font-semibold uppercase tracking-wide text-charcoal-500">
                Preferred outdoor exercise time
              </p>
              <Tabs
                ariaLabel="Preferred exercise time"
                value={draft.outdoorExercisePreferredTime}
                onChange={(value) => patch({ outdoorExercisePreferredTime: value })}
                options={[
                  { value: 'morning', label: 'Morning' },
                  { value: 'evening', label: 'Evening' },
                  { value: 'both', label: 'Both' },
                ]}
              />
              {errors.outdoorExercisePreferredTime ? (
                <p role="alert" className="text-xs font-medium text-red-600">
                  {errors.outdoorExercisePreferredTime}
                </p>
              ) : null}
            </div>

            <div className="space-y-4 rounded-3xl bg-charcoal-50/70 p-5">
              <p className="text-xs font-semibold uppercase tracking-wide text-charcoal-400">
                Capabilities & notifications
              </p>
              <Switch
                label="Air purifier available"
                description="Enables purifier-based routine tasks and indoor recommendations."
                checked={draft.hasAirPurifier}
                onChange={(checked) => patch({ hasAirPurifier: checked })}
              />
              <Switch
                label="Follow a ventilation schedule"
                description="Unlocks the afternoon cross-burst guidance in the routine module."
                checked={draft.hasVentilationSchedule}
                onChange={(checked) => patch({ hasVentilationSchedule: checked })}
              />
              <Switch
                label="Receive severe-smog alerts"
                description="Controls whether contextual smog alerts are generated for this household."
                checked={draft.receiveSmogAlerts}
                onChange={(checked) => patch({ receiveSmogAlerts: checked })}
              />
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Button type="submit" icon={<Save className="size-4" />} disabled={!dirty}>
                Save profile
              </Button>
              <Button
                type="button"
                variant="secondary"
                icon={<Undo2 className="size-4" />}
                onClick={() => {
                  setDraft(profile);
                  setErrors({});
                  setDirty(false);
                }}
                disabled={!dirty}
              >
                Discard changes
              </Button>
              <Button type="button" variant="ghost" onClick={() => setConfirmReset(true)}>
                Restore defaults
              </Button>
            </div>

            {saved ? (
              <p
                role="status"
                className="flex items-center gap-2 rounded-2xl bg-emerald-50 p-3.5 text-sm font-medium text-emerald-700 ring-1 ring-emerald-100"
              >
                <CheckCircle2 className="size-4" aria-hidden="true" />
                Profile saved — recommendations across all modules have been refreshed.
              </p>
            ) : null}

            {Object.keys(errors).length > 0 ? (
              <p
                role="alert"
                className="flex items-start gap-2 rounded-2xl bg-red-50 p-3.5 text-sm text-red-700 ring-1 ring-red-100"
              >
                <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                {Object.keys(errors).length} field{Object.keys(errors).length === 1 ? '' : 's'} need
                attention before this profile can be saved.
              </p>
            ) : null}
          </form>
        </Card>

        <div className="space-y-6">
          <Card className="p-6">
            <CardHeader
              title="How this personalises the app"
              icon={<Sparkles className="size-5" />}
              className="mb-4"
            />
            <ul className="space-y-3">
              {personalisationNotes.map((note) => (
                <li key={note.label} className="rounded-2xl border border-charcoal-100 p-3.5">
                  <p className="text-[10px] font-bold uppercase tracking-wide text-charcoal-400">
                    {note.label}
                  </p>
                  <p className="mt-1 text-xs font-medium leading-relaxed text-charcoal-700">{note.value}</p>
                </li>
              ))}
            </ul>
          </Card>

          <Card className="border-amber-100 bg-amber-50/60 p-6">
            <p className="text-sm font-semibold text-amber-800">Local storage status</p>
            <p className="mt-2 text-xs leading-relaxed text-amber-700">
              {storageAvailable
                ? 'Persistent storage is available. Your profile, routine, chat, alerts, community state and impact log are saved under device-local keys prefixed with "breathe.ai".'
                : 'Persistent storage is unavailable (private mode or blocked cookies). The app keeps working with in-memory state that resets on reload.'}
            </p>
          </Card>
        </div>
      </div>

      <ConfirmDialog
        open={confirmReset}
        title="Restore the default profile?"
        message="All household fields return to the demo defaults (Delhi, 5 members, 2 children, 1 elderly). Other saved data is unaffected."
        confirmLabel="Restore defaults"
        destructive
        onConfirm={handleReset}
        onCancel={() => setConfirmReset(false)}
      />
    </div>
  );
}
