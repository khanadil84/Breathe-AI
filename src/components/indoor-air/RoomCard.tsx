import type { RoomControls, RoomDefinition, SimulatedRoomReading } from '../../types/indoor';
import { ChefHat, CheckCircle2, Fan, SlidersHorizontal, Wind } from 'lucide-react';
import { Badge } from '../common/Badge';
import { Card } from '../common/Card';
import { Switch } from '../common/Controls';
import { cn } from '../../utils/cn';

const STATUS_STYLES: Record<SimulatedRoomReading['status'], { label: string; classes: string; bar: string }> = {
  excellent: { label: 'Excellent', classes: 'bg-emerald-50 text-emerald-700 ring-emerald-100', bar: 'bg-emerald-500' },
  good: { label: 'Good', classes: 'bg-mint-100 text-forest-700 ring-forest-100', bar: 'bg-forest-500' },
  moderate: { label: 'Moderate', classes: 'bg-amber-50 text-amber-700 ring-amber-100', bar: 'bg-amber-500' },
  poor: { label: 'Poor', classes: 'bg-red-50 text-red-700 ring-red-100', bar: 'bg-red-500' },
};

const VENTILATION_OPTIONS: Array<{ value: RoomControls['ventilation']; label: string }> = [
  { value: 'closed', label: 'Sealed' },
  { value: 'intermittent', label: 'Intermittent' },
  { value: 'open', label: 'Open' },
];

export interface RoomCardProps {
  definition: RoomDefinition;
  reading: SimulatedRoomReading;
  controls: RoomControls;
  onChange: (patch: Partial<RoomControls>) => void;
  hasPurifier: boolean;
  isCleanest: boolean;
}

/**
 * Interactive room tile: live simulated readings, control switches and
 * tailored mitigation advice.
 */
export function RoomCard({ definition, reading, controls, onChange, hasPurifier, isCleanest }: RoomCardProps) {
  const status = STATUS_STYLES[reading.status];

  return (
    <Card className={cn('flex flex-col p-5', isCleanest && 'ring-2 ring-forest-300')}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-sm font-semibold text-charcoal-800">{definition.name}</h3>
            {isCleanest ? <Badge tone="success">clean-air room</Badge> : null}
          </div>
          <p className="mt-0.5 text-[11px] text-charcoal-400">
            {definition.areaSqM} m² · {definition.occupants} occupant{definition.occupants === 1 ? '' : 's'}
          </p>
        </div>
        <span className={cn('rounded-full px-2.5 py-1 text-[11px] font-bold ring-1', status.classes)}>
          {status.label}
        </span>
      </div>

      {/* Score bar */}
      <div className="mt-4">
        <div className="flex items-baseline justify-between">
          <span className="text-[10px] font-bold uppercase tracking-wide text-charcoal-400">Air score</span>
          <span className="text-lg font-semibold text-charcoal-800">{reading.score}</span>
        </div>
        <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-charcoal-100">
          <div
            className={cn('h-full rounded-full transition-all duration-500', status.bar)}
            style={{ width: `${reading.score}%` }}
          />
        </div>
      </div>

      {/* Readings */}
      <dl className="mt-4 grid grid-cols-2 gap-2 text-center sm:grid-cols-5">
        {[
          { label: 'PM2.5', value: reading.pm25, unit: 'µg/m³', warn: reading.pm25 > 35 },
          { label: 'PM10', value: reading.pm10, unit: 'µg/m³', warn: reading.pm10 > 70 },
          { label: 'CO₂', value: reading.co2, unit: 'ppm', warn: reading.co2 > 900 },
          { label: 'Humid', value: reading.humidity, unit: '%', warn: reading.humidity > 65 },
          { label: 'Temp', value: reading.temperature, unit: '°C', warn: false },
        ].map((metric) => (
          <div key={metric.label} className="rounded-xl bg-charcoal-50 px-2 py-2">
            <dt className="text-[9px] font-bold uppercase tracking-wide text-charcoal-400">{metric.label}</dt>
            <dd
              className={cn(
                'text-sm font-semibold',
                metric.warn ? 'text-red-600' : 'text-charcoal-700',
              )}
            >
              {metric.value}
              <span className="ml-0.5 text-[9px] font-medium text-charcoal-400">{metric.unit}</span>
            </dd>
          </div>
        ))}
      </dl>

      {/* Controls */}
      <div className="mt-4 space-y-3 rounded-2xl bg-charcoal-50/70 p-3.5">
        <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wide text-charcoal-400">
          <SlidersHorizontal className="size-3" aria-hidden="true" />
          Simulated controls
        </p>

        <div className="flex items-center justify-between gap-2">
          <span className="flex items-center gap-1.5 text-xs font-medium text-charcoal-600">
            <Wind className="size-3.5" aria-hidden="true" /> Ventilation
          </span>
          <div className="flex rounded-lg bg-white p-0.5 ring-1 ring-charcoal-100">
            {VENTILATION_OPTIONS.map((option) => (
              <button
                key={option.value}
                type="button"
                aria-pressed={controls.ventilation === option.value}
                onClick={() => onChange({ ventilation: option.value })}
                className={cn(
                  'focus-ring rounded-md px-2 py-1 text-[10px] font-semibold transition-colors',
                  controls.ventilation === option.value
                    ? 'gradient-forest text-white'
                    : 'text-charcoal-500 hover:text-forest-700',
                )}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>

        <Switch
          label="HEPA purifier running"
          description={hasPurifier ? 'Removes ~75% of ingress and ~45% of internal sources.' : 'No purifier recorded in your household profile.'}
          checked={controls.purifierOn}
          disabled={!hasPurifier}
          onChange={(checked) => onChange({ purifierOn: checked })}
        />

        {definition.id === 'kitchen' || definition.id === 'living-room' ? (
          <Switch
            label="Cooking in progress"
            description="Adds the ignition and oil-smoke plume to the room model."
            checked={controls.cookingActive}
            onChange={(checked) => onChange({ cookingActive: checked })}
          />
        ) : null}

        {controls.ventilation === 'open' ? (
          <Switch
            label="Window faces the road"
            description="Multiplies outdoor ingress by 1.35 in the simulation."
            checked={controls.windowFacingTraffic}
            onChange={(checked) => onChange({ windowFacingTraffic: checked })}
          />
        ) : null}
      </div>

      {/* Active mitigations */}
      <div className="mt-3 flex flex-wrap gap-1.5">
        {reading.activeMitigations.map((item) => (
          <span
            key={item}
            className="inline-flex items-center gap-1 rounded-full bg-mint-100 px-2 py-0.5 text-[10px] font-semibold text-forest-700"
          >
            <CheckCircle2 className="size-3" aria-hidden="true" />
            {item}
          </span>
        ))}
      </div>

      {/* Recommendations */}
      <ul className="mt-3 space-y-1.5">
        {reading.recommendations.slice(0, 3).map((tip) => (
          <li key={tip} className="flex gap-2 text-[11px] leading-relaxed text-charcoal-500">
            <Fan className="mt-0.5 size-3 shrink-0 text-forest-500" aria-hidden="true" />
            {tip}
          </li>
        ))}
      </ul>

      {/* Sources */}
      <div className="mt-4 border-t border-charcoal-100 pt-3">
        <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wide text-charcoal-400">
          <ChefHat className="size-3" aria-hidden="true" /> Known sources
        </p>
        <p className="mt-1 text-[11px] leading-relaxed text-charcoal-500">{definition.sources.join(' · ')}</p>
      </div>
    </Card>
  );
}
