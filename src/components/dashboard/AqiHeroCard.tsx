import type { CurrentConditions, AqiCategory } from '../../types/aqi';
import type { AqiTrend } from '../../utils/aqi';
import { Droplets, Eye, Gauge, Thermometer, Wind } from 'lucide-react';
import { DemoBadge, Badge } from '../common/Badge';
import { Card } from '../common/Card';
import { cn } from '../../utils/cn';

export interface AqiHeroCardProps {
  conditions: CurrentConditions;
  category: AqiCategory;
  trend: AqiTrend;
}

/** Severity gradient with a positioned marker for the current reading. */
function SeverityMeter({ aqi, color }: { aqi: number; color: string }) {
  const percent = Math.min(100, Math.max(0, (aqi / 500) * 100));
  return (
    <div className="mt-6">
      <div className="relative h-3 w-full overflow-hidden rounded-full bg-gradient-to-r from-emerald-400 via-amber-400 via-55% to-red-600">
        <span
          className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow-md transition-all duration-700"
          style={{ left: `${percent}%`, width: 18, height: 18, backgroundColor: color }}
        />
      </div>
      <div className="mt-2 flex justify-between text-[10px] font-semibold uppercase tracking-wide text-charcoal-400">
        <span>0 Good</span>
        <span>100</span>
        <span>200</span>
        <span>300</span>
        <span>500 Severe</span>
      </div>
    </div>
  );
}

/** Primary AQI reading, weather context and severity meter. */
export function AqiHeroCard({ conditions, category, trend }: AqiHeroCardProps) {
  const weather = conditions.weather;
  const trendTone =
    trend.direction === 'rising' ? 'text-red-600' : trend.direction === 'falling' ? 'text-emerald-600' : 'text-charcoal-500';

  return (
    <Card className="relative overflow-hidden p-6 sm:p-8">
      <div
        className="pointer-events-none absolute -right-24 -top-24 size-72 rounded-full opacity-25 blur-3xl"
        style={{ backgroundColor: category.color }}
        aria-hidden="true"
      />
      <div className="relative flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <p className="eyebrow">Current conditions</p>
            <DemoBadge />
          </div>
          <p className="mt-2 text-sm font-medium text-charcoal-500">{conditions.location}</p>
          <p className="mt-0.5 text-xs text-charcoal-400">
            Captured {new Date(conditions.capturedAt).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })} · CPCB scale
          </p>
        </div>
        <Badge tone="neutral" className="bg-white/80">
          Dominant pollutant: {conditions.dominantPollutant}
        </Badge>
      </div>

      <div className="relative mt-6 flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex items-end gap-4">
          <span
            className="text-[64px] font-semibold leading-none tracking-tighter sm:text-[80px]"
            style={{ color: category.color }}
          >
            {conditions.aqi}
          </span>
          <div className="pb-2">
            <p className="text-lg font-semibold text-charcoal-800">{category.label}</p>
            <p className={cn('text-xs font-semibold', trendTone)}>{trend.label} over 6 hours</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {[
            { icon: <Thermometer className="size-4" />, label: 'Temp', value: `${weather.temperatureC}°C`, hint: `Feels ${weather.feelsLikeC}°C` },
            { icon: <Droplets className="size-4" />, label: 'Humidity', value: `${weather.humidityPercent}%`, hint: 'Winter moisture' },
            { icon: <Wind className="size-4" />, label: 'Wind', value: `${weather.windKph} km/h`, hint: 'Weak dispersion' },
            { icon: <Eye className="size-4" />, label: 'Sky', value: 'Haze', hint: weather.condition },
          ].map((item) => (
            <div key={item.label} className="rounded-2xl bg-white/85 px-3 py-2.5 ring-1 ring-charcoal-100">
              <p className="flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wide text-charcoal-400">
                {item.icon}
                {item.label}
              </p>
              <p className="mt-0.5 text-sm font-semibold text-charcoal-800">{item.value}</p>
              <p className="truncate text-[10px] text-charcoal-400">{item.hint}</p>
            </div>
          ))}
        </div>
      </div>

      <SeverityMeter aqi={conditions.aqi} color={category.color} />

      <p className="relative mt-5 rounded-2xl bg-mint-50 p-4 text-sm leading-relaxed text-forest-800 ring-1 ring-forest-100">
        <Gauge className="mr-1.5 inline size-4 -translate-y-0.5" aria-hidden="true" />
        <strong className="font-semibold">{category.healthGuidance}</strong> {category.outdoorAdvice}
      </p>
    </Card>
  );
}
