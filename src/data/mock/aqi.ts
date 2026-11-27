import type {
  AqiForecastDay,
  AqiReading,
  CurrentConditions,
  PollutantBreakdown,
  StationReading,
} from '../../types/aqi';

/**
 * DEMO DATA — simulated Delhi winter smog reading.
 * Anchored at AQI 285 (CPCB "Poor" band) with matching PM concentrations.
 */
export const CURRENT_CONDITIONS: CurrentConditions = {
  aqi: 285,
  pm25: 114,
  pm10: 196,
  dominantPollutant: 'PM2.5',
  location: 'New Delhi, India',
  capturedAt: '2026-01-14T18:00:00+05:30',
  weather: {
    temperatureC: 12,
    humidityPercent: 78,
    windKph: 6,
    condition: 'Dense winter haze',
    feelsLikeC: 10,
  },
};

/**
 * Rolling 24-hour series ending at the current reading.
 * Values trace a realistic winter diurnal cycle: worst overnight and at
 * dawn, cleanest during the midday mixing height.
 */
const HOURLY_PATTERN: ReadonlyArray<{ aqi: number; pm25: number; pm10: number }> = [
  { aqi: 302, pm25: 132, pm10: 224 },
  { aqi: 310, pm25: 137, pm10: 231 },
  { aqi: 318, pm25: 142, pm10: 238 },
  { aqi: 322, pm25: 145, pm10: 242 },
  { aqi: 316, pm25: 141, pm10: 237 },
  { aqi: 306, pm25: 135, pm10: 229 },
  { aqi: 294, pm25: 127, pm10: 218 },
  { aqi: 276, pm25: 117, pm10: 203 },
  { aqi: 260, pm25: 107, pm10: 189 },
  { aqi: 246, pm25: 100, pm10: 177 },
  { aqi: 234, pm25: 94, pm10: 166 },
  { aqi: 226, pm25: 91, pm10: 159 },
  { aqi: 220, pm25: 88, pm10: 154 },
  { aqi: 216, pm25: 86, pm10: 151 },
  { aqi: 222, pm25: 89, pm10: 156 },
  { aqi: 234, pm25: 94, pm10: 165 },
  { aqi: 248, pm25: 101, pm10: 176 },
  { aqi: 262, pm25: 106, pm10: 186 },
  { aqi: 274, pm25: 111, pm10: 194 },
  { aqi: 282, pm25: 113, pm10: 200 },
  { aqi: 288, pm25: 116, pm10: 204 },
  { aqi: 290, pm25: 117, pm10: 206 },
  { aqi: 287, pm25: 115, pm10: 202 },
  { aqi: 285, pm25: 114, pm10: 196 },
];

/** Builds a 24-point series with timestamps relative to the given anchor. */
export function buildHourlySeries(anchor: Date = new Date(CURRENT_CONDITIONS.capturedAt)): AqiReading[] {
  return HOURLY_PATTERN.map((sample, index) => {
    const offsetHours = HOURLY_PATTERN.length - 1 - index;
    const timestamp = new Date(anchor.getTime() - offsetHours * 60 * 60 * 1000);
    return {
      timestamp: timestamp.toISOString(),
      aqi: sample.aqi,
      pm25: sample.pm25,
      pm10: sample.pm10,
    };
  });
}

export const DEMO_STATIONS: StationReading[] = [
  { id: 'anand-vihar', name: 'Anand Vihar', zone: 'East Delhi', aqi: 341, pm25: 168, pm10: 322 },
  { id: 'jahangirpuri', name: 'Jahangirpuri', zone: 'North-West Delhi', aqi: 322, pm25: 148, pm10: 289 },
  { id: 'bawana', name: 'Bawana', zone: 'Outer Delhi', aqi: 308, pm25: 139, pm10: 268 },
  { id: 'rk-puram', name: 'R.K. Puram', zone: 'South-West Delhi', aqi: 276, pm25: 117, pm10: 198 },
  { id: 'lodhi-road', name: 'Lodhi Road', zone: 'New Delhi', aqi: 248, pm25: 101, pm10: 172 },
  { id: 'ito', name: 'ITO', zone: 'Central Delhi', aqi: 264, pm25: 108, pm10: 188 },
  { id: 'dwarka', name: 'Sector 8, Dwarka', zone: 'West Delhi', aqi: 255, pm25: 104, pm10: 181 },
  { id: 'puri-bagh', name: 'Punjabi Bagh', zone: 'West Delhi', aqi: 292, pm25: 124, pm10: 214 },
];

export const POLLUTANT_BREAKDOWN: PollutantBreakdown[] = [
  { code: 'PM2.5', label: 'Fine particulate', value: 114, unit: 'µg/m³', contributionPercent: 68 },
  { code: 'PM10', label: 'Coarse particulate', value: 196, unit: 'µg/m³', contributionPercent: 18 },
  { code: 'NO2', label: 'Nitrogen dioxide', value: 74, unit: 'µg/m³', contributionPercent: 7 },
  { code: 'CO', label: 'Carbon monoxide', value: 2.4, unit: 'mg/m³', contributionPercent: 4 },
  { code: 'O3', label: 'Ground-level ozone', value: 38, unit: 'µg/m³', contributionPercent: 2 },
  { code: 'NH3', label: 'Ammonia', value: 21, unit: 'µg/m³', contributionPercent: 1 },
];

export const AQI_FORECAST: AqiForecastDay[] = [
  { day: 'Today', aqi: 285, label: 'Poor' },
  { day: 'Tomorrow', aqi: 297, label: 'Poor' },
  { day: 'Day 3', aqi: 318, label: 'Very Poor' },
  { day: 'Day 4', aqi: 304, label: 'Very Poor' },
  { day: 'Day 5', aqi: 271, label: 'Poor' },
  { day: 'Day 6', aqi: 246, label: 'Poor' },
];

/** Simulated network delay so the UI exercises real loading states. */
export const MOCK_NETWORK_DELAY_MS = 550;
