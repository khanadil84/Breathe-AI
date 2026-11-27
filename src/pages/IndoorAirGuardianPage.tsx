import { useMemo, useState } from 'react';
import { Wind } from 'lucide-react';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useMockQuery } from '../hooks/useMockQuery';
import { usePersistedState } from '../hooks/usePersistedState';
import { usePreferences, useProfile } from '../app/providers/AppProviders';
import {
  loadIndoorData,
  simulateAllRooms,
  type IndoorDataSnapshot,
} from '../services/indoorAirService';
import type { RoomControls, RoomId } from '../types/indoor';
import { STORAGE_KEYS } from '../utils/storage';
import { PageHeader } from '../components/common/PageHeader';
import { Button } from '../components/common/Button';
import { DemoBadge } from '../components/common/Badge';
import { LoadingState, ErrorState } from '../components/common/States';
import { RoomCard } from '../components/indoor-air/RoomCard';
import {
  IndoorSummaryCard,
  KitchenInsights,
  SourceCatalogue,
} from '../components/indoor-air/IndoorPanels';

/** Re-validates every control record coming out of storage. */
function sanitizeControls(raw: unknown): Record<string, RoomControls> {
  if (typeof raw !== 'object' || raw === null) return {};
  const entries: Record<string, RoomControls> = {};
  for (const [roomId, value] of Object.entries(raw as Record<string, unknown>)) {
    if (typeof value !== 'object' || value === null) continue;
    const record = value as Record<string, unknown>;
    const ventilation =
      record.ventilation === 'closed' || record.ventilation === 'intermittent' || record.ventilation === 'open'
        ? record.ventilation
        : 'intermittent';
    entries[roomId] = {
      ventilation,
      purifierOn: Boolean(record.purifierOn),
      cookingActive: Boolean(record.cookingActive),
      windowFacingTraffic: Boolean(record.windowFacingTraffic),
    };
  }
  return entries;
}

/** Merges persisted overrides onto the catalogue defaults. */
function mergeControls(
  defaults: Record<string, RoomControls>,
  overrides: Record<string, RoomControls>,
): Record<string, RoomControls> {
  const merged: Record<string, RoomControls> = { ...defaults };
  for (const [roomId, controls] of Object.entries(overrides)) {
    if (roomId in merged) merged[roomId] = controls;
  }
  return merged;
}

/**
 * Module 4 — Indoor Air Guardian.
 * Room-by-room simulated air quality with interactive mitigation controls.
 */
export default function IndoorAirGuardianPage() {
  useDocumentTitle('Indoor Air Guardian');
  const { profile } = useProfile();
  const { preferences } = usePreferences();
  const [overrides, setOverrides] = usePersistedState<Record<string, RoomControls>>(
    STORAGE_KEYS.indoor,
    {},
    sanitizeControls,
  );
  const [selectedRoom, setSelectedRoom] = useState<RoomId | 'all'>('all');

  const { status, data, error, refetch } = useMockQuery<IndoorDataSnapshot>(
    () => loadIndoorData({ simulateError: preferences.simulateDataErrors }),
    [preferences.simulateDataErrors],
  );

  const controls = useMemo(
    () => (data ? mergeControls(data.controls, overrides) : {}),
    [data, overrides],
  );

  const simulation = useMemo(() => {
    if (!data) return null;
    return simulateAllRooms(data.definitions, controls, data.outdoorPm25, data.outdoorPm10);
  }, [data, controls]);

  const handleControlChange = (roomId: RoomId, patch: Partial<RoomControls>) => {
    const current = controls[roomId];
    if (!current) return;
    setOverrides((previous) => ({ ...previous, [roomId]: { ...current, ...patch } }));
  };

  const roomNames = useMemo(() => {
    const map: Record<string, string> = {};
    data?.definitions.forEach((definition) => {
      map[definition.id] = definition.name;
    });
    return map;
  }, [data]);

  const visibleDefinitions = data
    ? selectedRoom === 'all'
      ? data.definitions
      : data.definitions.filter((definition) => definition.id === selectedRoom)
    : [];

  return (
    <div className="animate-fade-up space-y-6">
      <PageHeader
        eyebrow="Module 04 · Indoor Air Guardian"
        title="Every room, measured and managed"
        description="A deterministic box model simulates PM2.5, PM10, CO₂ and comfort for six rooms — adjust the controls and watch the readings respond."
        actions={
          <>
            <DemoBadge label="SIMULATED" />
            <Button variant="secondary" icon={<Wind className="size-4" />} onClick={refetch} loading={status === 'loading'}>
              Re-run model
            </Button>
          </>
        }
      />

      {status === 'loading' ? (
        <LoadingState label="Running the indoor box model…" rows={4} />
      ) : status === 'error' || !data || !simulation ? (
        <ErrorState
          message={error?.message ?? 'The indoor dataset could not be loaded.'}
          onRetry={refetch}
        />
      ) : (
        <div className="space-y-6">
          <IndoorSummaryCard
            summary={simulation.summary}
            readings={simulation.readings}
            roomNames={roomNames}
          />

          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold uppercase tracking-wide text-charcoal-400">Filter rooms</span>
            <div className="flex flex-wrap gap-1.5">
              <FilterChip active={selectedRoom === 'all'} onClick={() => setSelectedRoom('all')}>
                All rooms
              </FilterChip>
              {data.definitions.map((definition) => (
                <FilterChip
                  key={definition.id}
                  active={selectedRoom === definition.id}
                  onClick={() => setSelectedRoom(definition.id)}
                >
                  {definition.name}
                </FilterChip>
              ))}
            </div>
          </div>

          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {visibleDefinitions.map((definition) => {
              const reading = simulation.readings.find((entry) => entry.roomId === definition.id);
              if (!reading) return null;
              return (
                <RoomCard
                  key={definition.id}
                  definition={definition}
                  reading={reading}
                  controls={controls[definition.id]}
                  onChange={(patch) => handleControlChange(definition.id, patch)}
                  hasPurifier={profile.hasAirPurifier}
                  isCleanest={reading.roomId === simulation.summary.bestRoomId}
                />
              );
            })}
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <KitchenInsights profile={profile} />
            <SourceCatalogue />
          </div>
        </div>
      )}
    </div>
  );
}

interface FilterChipProps {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}

function FilterChip({ active, onClick, children }: FilterChipProps) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={
        active
          ? 'focus-ring rounded-full bg-forest-600 px-3.5 py-1.5 text-xs font-semibold text-white shadow-sm'
          : 'focus-ring rounded-full bg-white px-3.5 py-1.5 text-xs font-semibold text-charcoal-500 ring-1 ring-charcoal-100 transition-colors hover:bg-mint-50 hover:text-forest-700'
      }
    >
      {children}
    </button>
  );
}
