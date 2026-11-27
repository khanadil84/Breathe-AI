import type {
  AqiCategory,
  AqiForecastDay,
  AqiReading,
  CurrentConditions,
  PollutantBreakdown,
  StationReading,
} from '../types/aqi';
import type { AqiTrend } from '../utils/aqi';
import type { HouseholdProfile } from '../types/profile';
import type { Recommendation } from '../data/mock/recommendationsTypes';
import {
  AQI_FORECAST,
  CURRENT_CONDITIONS,
  DEMO_STATIONS,
  POLLUTANT_BREAKDOWN,
  buildHourlySeries,
} from '../data/mock/aqi';
import { DISPERSION_OUTLOOK, WEATHER_FORECAST } from '../data/mock/weather';
import { describeAqiTrend, getAqiCategory } from '../utils/aqi';
import { buildFamilyPriorities, selectRecommendations, type FamilyPriority } from './recommendationService';
import { MockQueryError, simulateQuery, type MockQueryOptions } from './mockQuery';

export interface DashboardSnapshot {
  conditions: CurrentConditions;
  hourly: AqiReading[];
  trend: AqiTrend;
  category: AqiCategory;
  stations: StationReading[];
  pollutants: PollutantBreakdown[];
  forecast: AqiForecastDay[];
  weatherOutlook: typeof WEATHER_FORECAST;
  dispersion: typeof DISPERSION_OUTLOOK;
  recommendations: Recommendation[];
  priorities: FamilyPriority[];
}

/**
 * Loads the full Command Center dataset in one call.
 * All inputs are local mock files — there is no network request anywhere.
 */
export async function loadDashboard(
  profile: HouseholdProfile,
  options: MockQueryOptions = {},
): Promise<DashboardSnapshot> {
  return simulateQuery(
    () => {
      const hourly = buildHourlySeries();
      const conditions = CURRENT_CONDITIONS;

      if (!Array.isArray(hourly) || hourly.length === 0) {
        throw new MockQueryError('The AQI series in the demo dataset is empty.');
      }

      return {
        conditions,
        hourly,
        trend: describeAqiTrend(hourly),
        category: getAqiCategory(conditions.aqi),
        stations: DEMO_STATIONS.slice().sort((a, b) => b.aqi - a.aqi),
        pollutants: POLLUTANT_BREAKDOWN,
        forecast: AQI_FORECAST,
        weatherOutlook: WEATHER_FORECAST,
        dispersion: DISPERSION_OUTLOOK,
        recommendations: selectRecommendations(profile, 5),
        priorities: buildFamilyPriorities(profile),
      } satisfies DashboardSnapshot;
    },
    options,
  );
}
