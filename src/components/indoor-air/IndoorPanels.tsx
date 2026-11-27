import { Link } from 'react-router-dom';
import { ArrowRight, CookingPot, ShieldAlert, Sparkles } from 'lucide-react';
import type { HouseholdProfile } from '../../types/profile';
import type { IndoorSummary, SimulatedRoomReading } from '../../types/indoor';
import { COOKING_COMPARISON } from '../../data/mock/householdEnergy';
import { INDOOR_SOURCE_CATALOGUE } from '../../data/mock/indoorAir';
import { Card, CardHeader } from '../common/Card';
import { Badge, DemoBadge } from '../common/Badge';
import { COOKING_LABELS } from '../../data/mock/profileDefaults';

export interface IndoorSummaryCardProps {
  summary: IndoorSummary;
  readings: SimulatedRoomReading[];
  roomNames: Record<string, string>;
}

/** Household-level indoor score, clean-air room and worst offender. */
export function IndoorSummaryCard({ summary, readings, roomNames }: IndoorSummaryCardProps) {
  const worst = readings.find((reading) => reading.roomId === summary.worstRoomId);
  const averagePm25 = (
    readings.reduce((total, reading) => total + reading.pm25, 0) / Math.max(1, readings.length)
  ).toFixed(1);

  return (
    <Card className="p-6">
      <CardHeader
        title="Indoor air overview"
        description="Aggregate of all simulated room readings"
        action={<DemoBadge />}
        className="mb-5"
      />

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-2xl bg-mint-50 p-3.5 text-center ring-1 ring-forest-100">
          <p className="text-2xl font-semibold text-forest-700">{summary.averageScore}</p>
          <p className="text-[10px] font-semibold uppercase tracking-wide text-forest-500">avg score</p>
        </div>
        <div className="rounded-2xl bg-charcoal-50 p-3.5 text-center">
          <p className="text-2xl font-semibold text-charcoal-700">{averagePm25}</p>
          <p className="text-[10px] font-semibold uppercase tracking-wide text-charcoal-400">avg PM2.5</p>
        </div>
        <div className="rounded-2xl bg-charcoal-50 p-3.5 text-center">
          <p className="truncate text-sm font-semibold text-charcoal-700" title={roomNames[summary.bestRoomId]}>
            {roomNames[summary.bestRoomId]}
          </p>
          <p className="text-[10px] font-semibold uppercase tracking-wide text-charcoal-400">cleanest room</p>
        </div>
        <div className="rounded-2xl bg-red-50 p-3.5 text-center ring-1 ring-red-100">
          <p className="truncate text-sm font-semibold text-red-700" title={roomNames[summary.worstRoomId]}>
            {roomNames[summary.worstRoomId]}
          </p>
          <p className="text-[10px] font-semibold uppercase tracking-wide text-red-400">needs attention</p>
        </div>
      </div>

      {worst ? (
        <div className="mt-4 rounded-2xl border border-amber-100 bg-amber-50/70 p-4">
          <p className="flex items-center gap-2 text-sm font-semibold text-amber-800">
            <ShieldAlert className="size-4" aria-hidden="true" />
            Highest-risk room: {roomNames[worst.roomId]}
          </p>
          <p className="mt-1 text-xs leading-relaxed text-amber-700">
            PM2.5 {worst.pm25} µg/m³ and CO₂ {worst.co2} ppm. {worst.recommendations[0]}
          </p>
        </div>
      ) : null}
    </Card>
  );
}

export interface SourceCatalogueProps {
  onShowSources?: () => void;
}

/** Ranked catalogue of indoor pollution sources with indicative shares. */
export function SourceCatalogue() {
  const maxShare = Math.max(...INDOOR_SOURCE_CATALOGUE.map((source) => source.share));

  return (
    <Card className="p-6">
      <CardHeader
        title="Where indoor pollution comes from"
        description="Indicative share of the in-room load in the demo model"
        className="mb-5"
      />
      <ul className="space-y-4">
        {INDOOR_SOURCE_CATALOGUE.map((source) => (
          <li key={source.id}>
            <div className="flex items-baseline justify-between gap-3">
              <p className="text-sm font-semibold text-charcoal-700">{source.title}</p>
              <p className="text-sm font-bold text-forest-600">{source.share}%</p>
            </div>
            <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-charcoal-100">
              <div
                className="h-full rounded-full bg-gradient-to-r from-forest-500 to-mint-400 transition-all duration-700"
                style={{ width: `${(source.share / maxShare) * 100}%` }}
              />
            </div>
            <p className="mt-1.5 text-[11px] leading-relaxed text-charcoal-500">{source.detail}</p>
          </li>
        ))}
      </ul>
    </Card>
  );
}

export interface KitchenInsightsProps {
  profile: HouseholdProfile;
}

/** Cooking-specific ventilation and fuel guidance for the household. */
export function KitchenInsights({ profile }: KitchenInsightsProps) {
  const option =
    COOKING_COMPARISON.options.find((entry) => entry.id === profile.cookingMethod) ??
    COOKING_COMPARISON.options[1];

  const cleanestOption = COOKING_COMPARISON.options.reduce((a, b) =>
    b.kgCo2PerYear < a.kgCo2PerYear ? b : a,
  );

  return (
    <Card className="p-6">
      <CardHeader
        title="Kitchen pollution insights"
        description="Cooking is the single largest indoor source in this model"
        icon={<CookingPot className="size-5" />}
        className="mb-4"
      />

      <div className="rounded-2xl bg-charcoal-50 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs font-semibold uppercase tracking-wide text-charcoal-400">Your cooking method</p>
          <Badge tone="brand">{COOKING_LABELS[profile.cookingMethod]}</Badge>
        </div>
        <p className="mt-2 text-sm leading-relaxed text-charcoal-600">
          Relative indoor particulate factor{' '}
          <strong className="text-charcoal-800">{option.indoorPmFactor}×</strong> baseline, and{' '}
          <strong className="text-charcoal-800">{option.kgCo2PerYear} kg CO₂e</strong> per year in the
          demo model.
        </p>
        <ul className="mt-3 space-y-1.5">
          {option.advantages.slice(0, 3).map((advantage) => (
            <li key={advantage} className="flex gap-2 text-[11px] text-charcoal-500">
              <Sparkles className="mt-0.5 size-3 shrink-0 text-forest-500" aria-hidden="true" />
              {advantage}
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-4 space-y-3">
        <div className="rounded-2xl border border-forest-100 bg-mint-50 p-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-forest-600">
            Pre-ignition extraction rule
          </p>
          <p className="mt-1.5 text-xs leading-relaxed text-forest-800">
            Switch the extractor on <strong>60 seconds before</strong> lighting the burner, cook on the
            back burner so the hood captures the plume, and keep the balcony door shut while it runs —
            otherwise the hood just pulls outdoor smog indoors.
          </p>
        </div>

        <div className="rounded-2xl border border-charcoal-100 p-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-charcoal-400">
            Cleanest switch available
          </p>
          <p className="mt-1.5 text-xs leading-relaxed text-charcoal-600">
            {cleanestOption.label} cuts cooking CO₂e to {cleanestOption.kgCo2PerYear} kg/year with a
            {cleanestOption.indoorPmFactor}× particulate factor — roughly{' '}
            {Math.round(
              (1 - cleanestOption.kgCo2PerYear / COOKING_COMPARISON.options[1].kgCo2PerYear) * 100,
            )}
            % below conventional open-flame LPG.
          </p>
          <Link
            to="/sustainability"
            className="focus-ring mt-3 inline-flex items-center gap-1.5 rounded-xl bg-white px-3.5 py-2 text-xs font-semibold text-forest-700 ring-1 ring-forest-200 transition-colors hover:bg-mint-50"
          >
            Compare cooking methods <ArrowRight className="size-3.5" />
          </Link>
        </div>
      </div>
    </Card>
  );
}
