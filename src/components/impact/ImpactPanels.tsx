import { useMemo, useState } from 'react';
import { Bar, BarChart, CartesianGrid, Cell, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Activity, Coins, Leaf, Zap } from 'lucide-react';
import { useImpact } from '../../app/providers/AppProviders';
import { buildDailySeries, estimateFromInput, weeklyDelta } from '../../services/impactService';
import { IMPACT_ACTIONS } from '../../data/mock/impactActions';
import { dayMediumLabel, dayShortLabel, toDateKey } from '../../utils/date';
import { formatCo2, formatInr, formatNumber, formatPercent } from '../../utils/format';
import { Card, CardHeader } from '../common/Card';
import { StatCard } from '../common/StatCard';
import { Button } from '../common/Button';
import { Badge, DemoBadge } from '../common/Badge';
import { ChartCard } from '../common/ChartCard';
import { Slider } from '../common/Controls';
import { cn } from '../../utils/cn';

const TOOLTIP_STYLE = {
  borderRadius: 16,
  border: '1px solid #eceef2',
  fontSize: 12,
  boxShadow: '0 8px 30px -10px rgba(11, 46, 34, 0.35)',
  background: '#ffffff',
} as const;

/** Headline totals for the whole demo log. */
export function ImpactStats() {
  const { totals, isSeededData, log } = useImpact();
  const delta = weeklyDelta(log);
  const co2 = formatCo2(totals.kgCo2Avoided);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <Badge tone={delta >= 0 ? 'success' : 'warning'}>
          {delta >= 0 ? '▲' : '▼'} {formatPercent(Math.abs(delta))} vs last week
        </Badge>
        {isSeededData ? <Badge tone="demo">seeded demo history</Badge> : <Badge tone="brand">includes your actions</Badge>}
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="CO₂e avoided"
          value={co2.value}
          unit={co2.unit}
          hint={`≈ ${formatNumber(totals.treeEquivalent, 1)} trees absorbed for a year`}
          tone="good"
          icon={<Leaf className="size-5" />}
        />
        <StatCard
          label="Energy saved"
          value={formatNumber(totals.kwhSaved, 1)}
          unit="kWh"
          hint="Grid electricity not consumed"
          icon={<Zap className="size-5" />}
        />
        <StatCard
          label="Car trips reduced"
          value={formatNumber(totals.tripsAvoided)}
          unit="trips"
          hint="Replaced by shared or public transport"
          icon={<Activity className="size-5" />}
        />
        <StatCard
          label="Estimated savings"
          value={formatInr(totals.estimatedSavingInr)}
          hint={`${formatNumber(totals.actionsCompleted)} actions logged`}
          icon={<Coins className="size-5" />}
        />
      </div>
      <p className="text-[11px] text-charcoal-400">
        All figures are illustrative demo calculations derived from local emission factors — no
        utility, fuel or travel data is read from any external source.
      </p>
    </div>
  );
}

/** Weekly bar chart (last 7 days) and 30-day trend. */
export function ImpactCharts({ animate = true }: { animate?: boolean }) {
  const { log } = useImpact();

  const weekly = useMemo(
    () =>
      buildDailySeries(log, 7).map((entry) => ({
        day: dayShortLabel(entry.dateKey),
        kg: entry.kgCo2Avoided,
        actions: entry.actionsCompleted,
      })),
    [log],
  );

  const monthly = useMemo(
    () =>
      buildDailySeries(log, 30).map((entry) => ({
        day: dayMediumLabel(entry.dateKey),
        kg: entry.kgCo2Avoided,
        kwh: entry.kwhSaved,
      })),
    [log],
  );

  const weeklyPeak = Math.max(...weekly.map((entry) => entry.kg), 1);

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <ChartCard
        title="Weekly impact"
        description="CO₂e avoided per day over the last seven days"
        action={<DemoBadge />}
        height={250}
      >
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={weekly} margin={{ top: 8, right: 8, left: -18, bottom: 0 }} barCategoryGap="28%">
            <CartesianGrid strokeDasharray="4 4" stroke="#eceef2" vertical={false} />
            <XAxis dataKey="day" tick={{ fontSize: 11, fill: '#8b95a5' }} tickLine={false} axisLine={false} />
            <YAxis tick={{ fontSize: 11, fill: '#8b95a5' }} tickLine={false} axisLine={false} width={44} />
            <Tooltip
              contentStyle={TOOLTIP_STYLE}
              labelStyle={{ color: '#4a5464', fontWeight: 600 }}
              cursor={{ fill: 'rgba(45, 106, 79, 0.06)' }}
              formatter={(value) => [`${value} kg`, 'CO₂e avoided']}
              isAnimationActive={animate}
            />
            <Bar dataKey="kg" radius={[10, 10, 4, 4]} isAnimationActive={animate}>
              {weekly.map((entry) => (
                <Cell
                  key={entry.day}
                  fill={entry.kg >= weeklyPeak * 0.8 ? '#2d6a4f' : '#8de0bf'}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </ChartCard>

      <ChartCard
        title="30-day trend"
        description="Daily CO₂e avoided across the demo history"
        action={<DemoBadge />}
        height={250}
      >
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={monthly} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
            <CartesianGrid strokeDasharray="4 4" stroke="#eceef2" vertical={false} />
            <XAxis dataKey="day" tick={{ fontSize: 10, fill: '#8b95a5' }} tickLine={false} axisLine={false} interval={5} />
            <YAxis tick={{ fontSize: 11, fill: '#8b95a5' }} tickLine={false} axisLine={false} width={44} />
            <Tooltip
              contentStyle={TOOLTIP_STYLE}
              labelStyle={{ color: '#4a5464', fontWeight: 600 }}
              formatter={(value, name) => [`${value} kg`, name === 'kg' ? 'CO₂e' : 'kWh']}
              isAnimationActive={animate}
            />
            <Line
              type="monotone"
              dataKey="kg"
              stroke="#2d6a4f"
              strokeWidth={2.5}
              dot={false}
              activeDot={{ r: 5, strokeWidth: 2, stroke: '#fff' }}
              isAnimationActive={animate}
            />
            <Line
              type="monotone"
              dataKey="kwh"
              stroke="#5fcea5"
              strokeWidth={2}
              strokeDasharray="5 4"
              dot={false}
              isAnimationActive={animate}
            />
          </LineChart>
        </ResponsiveContainer>
      </ChartCard>
    </div>
  );
}

/** Quick-add grid that records a single completed action into the log. */
export function ActionLogger() {
  const { logAction, log } = useImpact();
  const [flash, setFlash] = useState<string | null>(null);
  const todayKey = toDateKey();
  const todayCount = log.find((entry) => entry.dateKey === todayKey)?.actionsCompleted ?? 0;

  const handleLog = (id: string) => {
    const applied = logAction(id);
    if (applied) {
      setFlash(id);
      window.setTimeout(() => setFlash(null), 1200);
    }
  };

  return (
    <Card className="p-6">
      <CardHeader
        title="Log a sustainable action"
        description={`${todayCount} action${todayCount === 1 ? '' : 's'} recorded today`}
        icon={<Activity className="size-5" />}
        className="mb-4"
      />
      <div className="grid gap-2.5 sm:grid-cols-2">
        {IMPACT_ACTIONS.map((action) => (
          <button
            key={action.id}
            type="button"
            onClick={() => handleLog(action.id)}
            className={cn(
              'focus-ring group rounded-2xl border p-3.5 text-left transition-all duration-200',
              flash === action.id
                ? 'border-forest-400 bg-mint-100'
                : 'border-charcoal-100 bg-white hover:-translate-y-0.5 hover:border-forest-200 hover:bg-mint-50/60',
            )}
          >
            <span className="flex items-start justify-between gap-2">
              <span className="text-xs font-semibold leading-snug text-charcoal-700">{action.label}</span>
              <span className="shrink-0 rounded-lg bg-mint-100 px-1.5 py-0.5 text-[10px] font-bold text-forest-700">
                +{action.kgCo2PerEvent} kg
              </span>
            </span>
            <span className="mt-1 block text-[10px] uppercase tracking-wide text-charcoal-400">
              {action.category}
              {flash === action.id ? ' · logged ✓' : ''}
            </span>
          </button>
        ))}
      </div>
    </Card>
  );
}

export interface CalculatorPanelProps {
  onApply: (estimate: { kgCo2Avoided: number; kwhSaved: number; tripsAvoided: number }) => void;
}

/** Interactive what-if calculator with an "apply to log" action. */
export function CalculatorPanel({ onApply }: CalculatorPanelProps) {
  const [weeklyKmAvoided, setWeeklyKmAvoided] = useState(40);
  const [monthlyKwhSaved, setMonthlyKwhSaved] = useState(35);
  const [publicTripsPerWeek, setPublicTripsPerWeek] = useState(3);
  const [cookingSwitchesPerWeek, setCookingSwitchesPerWeek] = useState(4);
  const [applied, setApplied] = useState(false);

  const estimate = useMemo(
    () =>
      estimateFromInput({
        weeklyKmAvoided,
        monthlyKwhSaved,
        publicTripsPerWeek,
        cookingSwitchesPerWeek,
      }),
    [weeklyKmAvoided, monthlyKwhSaved, publicTripsPerWeek, cookingSwitchesPerWeek],
  );

  const co2 = formatCo2(estimate.kgCo2Avoided);

  const handleApply = () => {
    onApply({
      kgCo2Avoided: estimate.kgCo2Avoided,
      kwhSaved: estimate.kwhSaved,
      tripsAvoided: estimate.tripsAvoided,
    });
    setApplied(true);
    window.setTimeout(() => setApplied(false), 1600);
  };

  return (
    <Card className="p-6">
      <CardHeader
        title="What-if calculator"
        description="Model a month of changed habits before you commit"
        icon={<Zap className="size-5" />}
        className="mb-5"
      />
      <div className="space-y-5">
        <Slider
          label="Driving distance avoided"
          value={weeklyKmAvoided}
          min={0}
          max={200}
          step={5}
          unit="km / week"
          onChange={setWeeklyKmAvoided}
        />
        <Slider
          label="Electricity saved"
          value={monthlyKwhSaved}
          min={0}
          max={200}
          step={5}
          unit="kWh / month"
          onChange={setMonthlyKwhSaved}
        />
        <Slider
          label="Public-transport trips"
          value={publicTripsPerWeek}
          min={0}
          max={21}
          step={1}
          unit="trips / week"
          onChange={setPublicTripsPerWeek}
        />
        <Slider
          label="Cooking switches to induction"
          value={cookingSwitchesPerWeek}
          min={0}
          max={14}
          step={1}
          unit="meals / week"
          onChange={setCookingSwitchesPerWeek}
        />
      </div>

      <div className="mt-6 rounded-3xl gradient-forest p-5 text-white">
        <p className="text-[11px] font-bold uppercase tracking-wider text-mint-200">Monthly projection</p>
        <p className="mt-2 text-3xl font-semibold tracking-tight">
          {co2.value} <span className="text-sm font-medium text-mint-200">{co2.unit}</span>
        </p>
        <div className="mt-3 grid grid-cols-3 gap-3 text-center">
          <div className="rounded-2xl bg-white/12 p-2.5">
            <p className="text-sm font-semibold">{formatNumber(estimate.kwhSaved, 1)}</p>
            <p className="text-[10px] text-mint-200/80">kWh saved</p>
          </div>
          <div className="rounded-2xl bg-white/12 p-2.5">
            <p className="text-sm font-semibold">{formatNumber(estimate.tripsAvoided)}</p>
            <p className="text-[10px] text-mint-200/80">trips replaced</p>
          </div>
          <div className="rounded-2xl bg-white/12 p-2.5">
            <p className="text-sm font-semibold">{formatNumber(estimate.treeEquivalent, 1)}</p>
            <p className="text-[10px] text-mint-200/80">tree-years</p>
          </div>
        </div>
        <Button
          variant="secondary"
          className="mt-4 w-full"
          onClick={handleApply}
          icon={<Leaf className="size-4" />}
        >
          {applied ? 'Applied to today’s log ✓' : 'Apply estimate to today'}
        </Button>
      </div>
    </Card>
  );
}
