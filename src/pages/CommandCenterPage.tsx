import { CloudFog, Droplets, RefreshCw, Thermometer, Wind } from 'lucide-react';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useMockQuery } from '../hooks/useMockQuery';
import { loadDashboard } from '../services/dashboardService';
import { usePreferences, useProfile } from '../app/providers/AppProviders';
import { PageHeader } from '../components/common/PageHeader';
import { Button } from '../components/common/Button';
import { StatCard } from '../components/common/StatCard';
import { ErrorState, LoadingState } from '../components/common/States';
import { DemoBadge } from '../components/common/Badge';
import { AqiHeroCard } from '../components/dashboard/AqiHeroCard';
import { AqiTrendChart, ForecastChart } from '../components/dashboard/AqiCharts';
import { PollutantPanel, StationList } from '../components/dashboard/StationPanels';
import { FamilyPriorities, RecommendationList } from '../components/dashboard/RecommendationPanel';

/** Compact six-day weather + dispersion outlook strip. */
function OutlookStrip({ weather, dispersion }: { weather: Array<{ day: string; highC: number; lowC: number; condition: string; windKph: number }>; dispersion: { summary: string; mixingHeightMetres: number } }) {
  return (
    <div className="card p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="eyebrow">Dispersion outlook</p>
          <p className="mt-1 text-sm font-semibold text-charcoal-800">
            Mixing height {dispersion.mixingHeightMetres} m
          </p>
        </div>
        <DemoBadge />
      </div>
      <p className="mt-3 text-xs leading-relaxed text-charcoal-500">{dispersion.summary}</p>
      <ul className="mt-4 grid grid-cols-3 gap-2 sm:grid-cols-6">
        {weather.map((day) => (
          <li key={day.day} className="rounded-2xl bg-charcoal-50 px-2 py-2.5 text-center">
            <p className="text-[10px] font-semibold uppercase tracking-wide text-charcoal-400">{day.day}</p>
            <p className="mt-1 text-xs font-bold text-charcoal-700">
              {day.highC}° / {day.lowC}°
            </p>
            <p className="mt-0.5 truncate text-[10px] text-charcoal-400" title={day.condition}>
              {day.condition}
            </p>
            <p className="text-[10px] font-semibold text-forest-600">{day.windKph} km/h</p>
          </li>
        ))}
      </ul>
    </div>
  );
}

/**
 * Module 1 — Command Center.
 * Centralises the simulated AQI reading, weather, trends, recommendations
 * and family protection priorities for the demo location.
 */
export default function CommandCenterPage() {
  useDocumentTitle('Command Center');
  const { profile } = useProfile();
  const { preferences } = usePreferences();

  const { status, data, error, refetch } = useMockQuery(
    () => loadDashboard(profile, { simulateError: preferences.simulateDataErrors }),
    [profile, preferences.simulateDataErrors],
  );

  const isLoading = status === 'loading';
  const errorMessage = error?.message ?? null;

  return (
    <div className="animate-fade-up space-y-6">
      <PageHeader
        eyebrow="Module 01 · Command Center"
        title="Know the air before you step outside"
        description="Simulated Delhi winter smog conditions, personalised for your household. Every reading on this page is demonstration data."
        actions={
          <>
            <DemoBadge />
            <Button
              variant="secondary"
              icon={<RefreshCw className="size-4" />}
              onClick={refetch}
              loading={isLoading}
            >
              Refresh
            </Button>
          </>
        }
      />

      {isLoading ? (
        <LoadingState label="Assembling the simulated AQI dataset…" rows={4} />
      ) : status === 'error' || !data ? (
        <ErrorState message={errorMessage ?? 'The Command Center dataset could not be loaded.'} onRetry={refetch} />
      ) : (
        <div className="space-y-6">
          <div className="grid gap-6 xl:grid-cols-3">
            <div className="xl:col-span-2">
              <AqiHeroCard conditions={data.conditions} category={data.category} trend={data.trend} />
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-1">
              <StatCard
                label="PM2.5"
                value={String(data.conditions.pm25)}
                unit="µg/m³"
                hint="WHO 24h guideline: 15"
                tone="bad"
                icon={<CloudFog className="size-5" />}
              />
              <StatCard
                label="PM10"
                value={String(data.conditions.pm10)}
                unit="µg/m³"
                hint="WHO 24h guideline: 45"
                tone="warn"
                icon={<Wind className="size-5" />}
              />
              <StatCard
                label="Temperature"
                value={`${data.conditions.weather.temperatureC}`}
                unit="°C"
                hint={`Feels like ${data.conditions.weather.feelsLikeC}°C`}
                icon={<Thermometer className="size-5" />}
              />
              <StatCard
                label="Humidity"
                value={`${data.conditions.weather.humidityPercent}`}
                unit="%"
                hint="Cold, damp winter air"
                icon={<Droplets className="size-5" />}
              />
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <AqiTrendChart
              readings={data.hourly}
              animate={preferences.enableAnimations}
            />
            <ForecastChart forecast={data.forecast} animate={preferences.enableAnimations} />
          </div>

          <OutlookStrip weather={data.weatherOutlook} dispersion={data.dispersion} />

          <div className="grid gap-6 lg:grid-cols-2">
            <PollutantPanel pollutants={data.pollutants} />
            <StationList stations={data.stations} />
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <RecommendationList recommendations={data.recommendations} />
            <FamilyPriorities priorities={data.priorities} />
          </div>
        </div>
      )}
    </div>
  );
}
