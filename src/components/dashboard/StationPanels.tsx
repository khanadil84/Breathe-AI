import type { PollutantBreakdown, StationReading } from '../../types/aqi';
import { Card, CardHeader } from '../common/Card';
import { DemoBadge } from '../common/Badge';
import { getAqiColor } from '../../utils/aqi';
import { cn } from '../../utils/cn';

export interface PollutantPanelProps {
  pollutants: PollutantBreakdown[];
}

/** Contribution breakdown rendered as share bars (no chart dependency). */
export function PollutantPanel({ pollutants }: PollutantPanelProps) {
  const maxContribution = Math.max(...pollutants.map((entry) => entry.contributionPercent));

  return (
    <Card className="p-6">
      <CardHeader
        title="Pollutant contribution"
        description="Share of the composite index by pollutant"
        action={<DemoBadge />}
        className="mb-5"
      />
      <ul className="space-y-4">
        {pollutants.map((entry) => (
          <li key={entry.code}>
            <div className="flex items-baseline justify-between gap-3 text-sm">
              <span className="font-semibold text-charcoal-700">
                {entry.code}
                <span className="ml-2 text-xs font-normal text-charcoal-400">{entry.label}</span>
              </span>
              <span className="font-medium text-charcoal-500">
                {entry.value} {entry.unit}
              </span>
            </div>
            <div className="mt-1.5 flex items-center gap-3">
              <div className="h-2 flex-1 overflow-hidden rounded-full bg-charcoal-100">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-forest-500 to-mint-400 transition-all duration-700"
                  style={{ width: `${(entry.contributionPercent / maxContribution) * 100}%` }}
                />
              </div>
              <span className="w-10 text-right text-xs font-semibold text-forest-600">
                {entry.contributionPercent}%
              </span>
            </div>
          </li>
        ))}
      </ul>
    </Card>
  );
}

export interface StationListProps {
  stations: StationReading[];
}

/** Simulated monitoring stations across the demonstration city. */
export function StationList({ stations }: StationListProps) {
  return (
    <Card className="p-6">
      <CardHeader
        title="Monitoring stations"
        description="Simulated readings from eight demonstration sites"
        action={<DemoBadge />}
        className="mb-4"
      />
      <ul className="divide-y divide-charcoal-100">
        {stations.map((station) => {
          const color = getAqiColor(station.aqi);
          return (
            <li key={station.id} className="flex items-center gap-3 py-3">
              <span className="size-2.5 shrink-0 rounded-full" style={{ backgroundColor: color }} aria-hidden="true" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-charcoal-700">{station.name}</p>
                <p className="truncate text-xs text-charcoal-400">{station.zone}</p>
              </div>
              <div className="text-right">
                <p className="text-sm font-bold" style={{ color }}>
                  {station.aqi}
                </p>
                <p className="text-[11px] text-charcoal-400">PM2.5 {station.pm25}</p>
              </div>
              <div
                className={cn('hidden h-8 w-1 rounded-full sm:block')}
                style={{ backgroundColor: color, opacity: 0.35, height: Math.round((station.aqi / 400) * 32) }}
                aria-hidden="true"
              />
            </li>
          );
        })}
      </ul>
    </Card>
  );
}
