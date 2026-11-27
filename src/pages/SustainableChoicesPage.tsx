import { useMemo, useState } from 'react';
import { Check, Info, Leaf, Scale, TrendingDown } from 'lucide-react';
import { COMPARISON_CASES } from '../data/mock/comparisons';
import { annualise, computeComparison } from '../services/sustainabilityService';
import { formatCo2, formatInr, formatNumber, formatPercent } from '../utils/format';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { usePreferences } from '../app/providers/AppProviders';
import { PageHeader } from '../components/common/PageHeader';
import { Card, CardHeader } from '../components/common/Card';
import { Button } from '../components/common/Button';
import { Tabs } from '../components/common/Tabs';
import { Slider } from '../components/common/Controls';
import { Badge, DemoBadge } from '../components/common/Badge';
import { EmptyState } from '../components/common/States';
import { cn } from '../utils/cn';

/** Emissions bar scaled against the baseline option for the chosen case. */
function EmissionBar({ kilograms, max, isBest }: { kilograms: number; max: number; isBest: boolean }) {
  const width = max <= 0 ? 0 : Math.max(3, (kilograms / max) * 100);
  return (
    <div className="h-2.5 w-full overflow-hidden rounded-full bg-charcoal-100">
      <div
        className={cn(
          'h-full rounded-full transition-all duration-700',
          isBest ? 'bg-gradient-to-r from-forest-500 to-mint-400' : 'bg-charcoal-300',
        )}
        style={{ width: `${width}%` }}
      />
    </div>
  );
}

/**
 * Module 5 — Sustainable Choices.
 * Interactive side-by-side emissions comparison with explicit assumptions.
 */
export default function SustainableChoicesPage() {
  useDocumentTitle('Sustainable Choices');
  const { preferences } = usePreferences();
  const [caseId, setCaseId] = useState(COMPARISON_CASES[0].id);
  const [quantities, setQuantities] = useState<Record<string, number>>(() =>
    Object.fromEntries(COMPARISON_CASES.map((entry) => [entry.id, entry.defaultQuantity])),
  );

  const activeCase = COMPARISON_CASES.find((entry) => entry.id === caseId) ?? COMPARISON_CASES[0];
  const quantity = quantities[activeCase.id] ?? activeCase.defaultQuantity;

  const result = useMemo(() => computeComparison(activeCase, quantity), [activeCase, quantity]);
  const maxTotal = Math.max(...result.entries.map((entry) => entry.totalKgCo2), 0.0001);
  const best = result.entries.find((entry) => entry.option.id === result.bestOptionId);
  const baseline = result.entries.find((entry) => entry.option.isBaseline) ?? result.entries[0];
  const annualBest = best ? annualise(best.savingVsBaselineKg, activeCase.annualMultiplier) : 0;
  const annualCostBest = best ? annualise(best.savingVsBaselineCost, activeCase.annualMultiplier) : 0;

  const unitSuffix = activeCase.unitLabel;

  return (
    <div className="animate-fade-up space-y-6">
      <PageHeader
        eyebrow="Module 05 · Sustainable Choices"
        title="Compare the real cost of each choice"
        description="Transport, appliances and cooking compared side by side — with every emission factor and assumption written down."
        actions={<DemoBadge label="DEMO FACTORS" />}
      />

      <div className="flex flex-wrap items-center gap-3">
        <Tabs
          ariaLabel="Comparison category"
          value={caseId}
          onChange={setCaseId}
          options={COMPARISON_CASES.map((entry) => ({ value: entry.id, label: entry.title }))}
        />
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">
        <Card className="p-6">
          <CardHeader
            title={activeCase.title}
            description={activeCase.subtitle}
            icon={<Scale className="size-5" />}
            action={<Badge tone="brand">{formatNumber(activeCase.annualMultiplier)}× yearly</Badge>}
            className="mb-6"
          />

          <Slider
            label={`Quantity — ${unitSuffix}`}
            value={quantity}
            min={activeCase.step}
            max={activeCase.maxQuantity}
            step={activeCase.step}
            onChange={(value) =>
              setQuantities((current) => ({ ...current, [activeCase.id]: value }))
            }
            formatValue={(value) => formatNumber(value)}
            disabled={preferences.simulateDataErrors}
          />

          <ul className="mt-7 space-y-4">
            {result.entries.map((entry) => {
              const isBest = entry.option.id === result.bestOptionId;
              const isBaseline = Boolean(entry.option.isBaseline);
              const co2 = formatCo2(entry.totalKgCo2);
              const annualCo2 = annualise(entry.totalKgCo2, activeCase.annualMultiplier);

              return (
                <li
                  key={entry.option.id}
                  className={cn(
                    'rounded-3xl border p-5 transition-all duration-300',
                    isBest
                      ? 'border-forest-300 bg-mint-50/70 shadow-card'
                      : 'border-charcoal-100 bg-white hover:border-charcoal-200',
                  )}
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-sm font-semibold text-charcoal-800">{entry.option.label}</p>
                        {isBaseline ? <Badge tone="neutral">baseline</Badge> : null}
                        {isBest ? (
                          <Badge tone="success" icon={<Check className="size-3" />}>
                            lowest emissions
                          </Badge>
                        ) : null}
                      </div>
                      <p className="mt-1 text-xs text-charcoal-500">{entry.option.description}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-lg font-semibold text-charcoal-800">
                        {co2.value} <span className="text-xs font-medium text-charcoal-400">{co2.unit}</span>
                      </p>
                      <p className="text-[11px] text-charcoal-400">
                        {formatInr(entry.totalCost)} per period
                      </p>
                    </div>
                  </div>

                  <div className="mt-3">
                    <EmissionBar kilograms={entry.totalKgCo2} max={maxTotal} isBest={isBest} />
                  </div>

                  <div className="mt-3 flex flex-wrap items-center gap-3 text-xs">
                    {!isBaseline && entry.savingVsBaselineKg > 0 ? (
                      <span className="inline-flex items-center gap-1 font-semibold text-forest-600">
                        <TrendingDown className="size-3.5" aria-hidden="true" />
                        {formatCo2(entry.savingVsBaselineKg).value} {formatCo2(entry.savingVsBaselineKg).unit}{' '}
                        less ({formatPercent(entry.savingVsBaselinePercent)})
                      </span>
                    ) : (
                      <span className="text-charcoal-400">Reference point for this comparison</span>
                    )}
                    {activeCase.annualMultiplier > 1 ? (
                      <span className="text-charcoal-400">
                        ≈ {formatNumber(annualCo2, 1)} kg CO₂e per year
                      </span>
                    ) : null}
                  </div>

                  <ul className="mt-3 grid gap-1.5 sm:grid-cols-2">
                    {entry.option.advantages.map((advantage) => (
                      <li key={advantage} className="flex gap-1.5 text-[11px] text-charcoal-500">
                        <Leaf className="mt-0.5 size-3 shrink-0 text-forest-500" aria-hidden="true" />
                        {advantage}
                      </li>
                    ))}
                  </ul>
                </li>
              );
            })}
          </ul>
        </Card>

        <div className="space-y-6">
          <Card className="gradient-forest p-6 text-white">
            <p className="text-[11px] font-bold uppercase tracking-wider text-mint-200">
              Best option for this scenario
            </p>
            <p className="mt-2 text-lg font-semibold leading-snug">{best?.option.label ?? '—'}</p>
            <p className="mt-3 text-3xl font-semibold tracking-tight">
              {formatNumber(annualBest, 1)}{' '}
              <span className="text-sm font-medium text-mint-200">kg CO₂e saved</span>
            </p>
            {activeCase.annualMultiplier > 1 ? (
              <p className="mt-1 text-xs text-mint-200/80">
                compared with {baseline?.option.label.toLowerCase()} over a year
              </p>
            ) : null}
            <div className="mt-4 rounded-2xl bg-white/12 p-3.5">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-mint-200">
                Estimated saving
              </p>
              <p className="mt-1 text-xl font-semibold">{formatInr(Math.max(0, annualCostBest))}</p>
              <p className="text-[11px] text-mint-200/70">per year at demo tariffs</p>
            </div>
          </Card>

          <Card className="p-6">
            <CardHeader
              title="Assumptions"
              description="Everything behind these numbers"
              icon={<Info className="size-5" />}
              className="mb-4"
            />
            <ul className="space-y-2.5">
              {result.assumptions.map((assumption) => (
                <li key={assumption} className="flex gap-2 text-xs leading-relaxed text-charcoal-500">
                  <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-forest-400" aria-hidden="true" />
                  {assumption}
                </li>
              ))}
            </ul>
            <p className="mt-4 rounded-2xl bg-amber-50 p-3 text-[11px] leading-relaxed text-amber-700">
              All factors are illustrative DEMO values for an urban Indian household. They are
              internally consistent across modules but are not audited measurements.
            </p>
          </Card>

          <Button
            variant="secondary"
            className="w-full"
            onClick={() =>
              setQuantities(Object.fromEntries(COMPARISON_CASES.map((entry) => [entry.id, entry.defaultQuantity])))
            }
          >
            Reset all quantities
          </Button>
        </div>
      </div>

      {result.entries.length === 0 ? (
        <EmptyState
          title="No options available"
          message="This comparison case has no options in the demo dataset."
        />
      ) : null}
    </div>
  );
}
