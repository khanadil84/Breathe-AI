import { Bus, Leaf, Timer, Zap } from 'lucide-react';
import type { HouseholdProfile } from '../../types/profile';
import { TRANSPORT_FACTORS } from '../../data/mock/transport';
import { Card, CardHeader } from '../common/Card';
import { Badge, DemoBadge } from '../common/Badge';
import { formatCo2 } from '../../utils/format';
import { cn } from '../../utils/cn';

export interface RoutineGuidanceProps {
  profile: HouseholdProfile;
  aqi: number;
}

/** Commuting recommendation derived from profile transport mode + AQI. */
function CommuteAdvisor({ profile, aqi }: RoutineGuidanceProps) {
  const factor = TRANSPORT_FACTORS[profile.transportMode];
  const dailyKm = 24;
  const currentKg = factor.kgCo2PerKm * dailyKm;
  const metroKg = TRANSPORT_FACTORS['public-transport'].kgCo2PerKm * dailyKm;
  const savedKg = Math.max(0, currentKg - metroKg);
  const saved = formatCo2(savedKg);

  const highExposure = aqi >= 200;

  return (
    <Card className="p-6">
      <CardHeader
        title="Commuting recommendation"
        description="Based on your saved transport mode and today’s demo AQI"
        icon={<Bus className="size-5" />}
        className="mb-4"
      />
      <ul className="space-y-3 text-sm">
        <li className="rounded-2xl bg-charcoal-50 p-3.5">
          <p className="text-xs font-semibold uppercase tracking-wide text-charcoal-400">Today’s advice</p>
          <p className="mt-1 text-sm leading-relaxed text-charcoal-700">
            {highExposure
              ? 'Keep windows up, run recirculated cabin air and take the ring road — arterial corridors are 30-45% worse in stop-and-go traffic.'
              : 'Conditions are mild enough for an open window on quieter roads, but keep the mask handy for junction queues.'}
          </p>
        </li>
        <li className="flex items-center justify-between rounded-2xl border border-forest-100 bg-mint-50 p-3.5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-forest-600">Switch to metro + bus</p>
            <p className="mt-0.5 text-xs text-charcoal-500">Per 24 km day, per person</p>
          </div>
          <p className="text-right">
            <span className="text-lg font-semibold text-forest-700">
              −{saved.value} {saved.unit}
            </span>
            <span className="block text-[10px] text-charcoal-400">
              current mode: {factor.label}
            </span>
          </p>
        </li>
        <li className="flex items-center justify-between rounded-2xl bg-white p-3.5 ring-1 ring-charcoal-100">
          <p className="text-xs text-charcoal-500">Your mode’s daily footprint</p>
          <p className="text-sm font-semibold text-charcoal-700">
            {formatCo2(currentKg).value} {formatCo2(currentKg).unit}
          </p>
        </li>
      </ul>
    </Card>
  );
}

/** Outdoor activity window advice driven by the 24-hour AQI curve. */
function OutdoorActivityGuide({ aqi }: { aqi: number }) {
  const windows = [
    { label: '06:00 – 10:00', verdict: 'Avoid', tone: 'bad' as const, note: 'Inversion peak · AQI ~318' },
    { label: '10:00 – 13:00', verdict: 'Caution', tone: 'warn' as const, note: 'Improving · AQI ~248' },
    { label: '13:00 – 16:00', verdict: 'Best window', tone: 'good' as const, note: 'Cleanest air · AQI ~216' },
    { label: '16:00 – 19:00', verdict: 'Caution', tone: 'warn' as const, note: 'Evening rise · AQI ~262' },
    { label: '19:00 – 23:00', verdict: 'Avoid', tone: 'bad' as const, note: 'Traffic peak · AQI ~290' },
  ];

  const toneClass = {
    good: 'bg-emerald-50 text-emerald-700 ring-emerald-100',
    warn: 'bg-amber-50 text-amber-700 ring-amber-100',
    bad: 'bg-red-50 text-red-700 ring-red-100',
  };

  return (
    <Card className="p-6">
      <CardHeader
        title="Outdoor activity guidance"
        description="When to exercise, play and dry laundry"
        icon={<Timer className="size-5" />}
        className="mb-4"
      />
      <ul className="space-y-2">
        {windows.map((window) => (
          <li
            key={window.label}
            className="flex items-center justify-between gap-3 rounded-2xl border border-charcoal-100 px-3.5 py-2.5"
          >
            <div>
              <p className="text-sm font-semibold text-charcoal-700">{window.label}</p>
              <p className="text-[11px] text-charcoal-400">{window.note}</p>
            </div>
            <span className={cn('rounded-full px-2.5 py-1 text-[11px] font-bold ring-1', toneClass[window.tone])}>
              {window.verdict}
            </span>
          </li>
        ))}
      </ul>
      <p className="mt-4 rounded-2xl bg-mint-50 p-3 text-xs leading-relaxed text-forest-800">
        Current demo AQI is <strong className="font-semibold">{aqi}</strong>. Move any outdoor
        session into the 13:00-16:00 window — the same activity there costs roughly half the
        inhaled dose of the dawn slot.
      </p>
    </Card>
  );
}

/** Ventilation timing and energy-saving habit reminders. */
function VentilationAndEnergy({ profile }: { profile: HouseholdProfile }) {
  const items = [
    {
      icon: Leaf,
      title: 'Ventilation timing',
      detail: profile.hasVentilationSchedule
        ? 'Schedule locked: 13:00-16:00 cross-burst only, windows closed before 19:00.'
        : 'No schedule saved yet — default to a 20-minute flush between 13:00 and 16:00.',
      badge: profile.hasVentilationSchedule ? 'active' : 'default',
    },
    {
      icon: Zap,
      title: 'Energy-saving habits',
      detail: 'Shift geyser and washing machine out of 19:00-23:00, switch standby devices off at the wall, and run the purifier on sleep mode overnight.',
      badge: 'daily',
    },
  ];

  return (
    <Card className="p-6">
      <CardHeader title="Ventilation & energy habits" description="The two background routines that compound all week" className="mb-4" />
      <ul className="space-y-3">
        {items.map((item) => (
          <li key={item.title} className="rounded-2xl border border-charcoal-100 p-4">
            <div className="flex items-center gap-3">
              <span className="grid size-9 place-items-center rounded-xl bg-mint-100 text-forest-600">
                <item.icon className="size-4" aria-hidden="true" />
              </span>
              <p className="flex-1 text-sm font-semibold text-charcoal-800">{item.title}</p>
              <Badge tone="brand">{item.badge}</Badge>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-charcoal-500">{item.detail}</p>
          </li>
        ))}
      </ul>
      <p className="mt-4 flex items-center gap-2 text-[11px] text-charcoal-400">
        <DemoBadge /> Habit figures are illustrative demo calculations.
      </p>
    </Card>
  );
}

export function RoutineGuidance({ profile, aqi }: RoutineGuidanceProps) {
  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <CommuteAdvisor profile={profile} aqi={aqi} />
      <OutdoorActivityGuide aqi={aqi} />
      <VentilationAndEnergy profile={profile} />
    </div>
  );
}
