import type { WeatherReading } from '../../types/aqi';

/** DEMO DATA — winter weather context for the Delhi demonstration scenario. */
export const CURRENT_WEATHER: WeatherReading = {
  temperatureC: 12,
  humidityPercent: 78,
  windKph: 6,
  condition: 'Dense winter haze',
  feelsLikeC: 10,
};

export const WEATHER_FORECAST = [
  { day: 'Today', highC: 15, lowC: 8, condition: 'Dense haze', windKph: 6 },
  { day: 'Tomorrow', highC: 16, lowC: 9, condition: 'Haze, calm winds', windKph: 5 },
  { day: 'Day 3', highC: 14, lowC: 7, condition: 'Smoggy, still', windKph: 4 },
  { day: 'Day 4', highC: 17, lowC: 9, condition: 'Partial clearing', windKph: 11 },
  { day: 'Day 5', highC: 18, lowC: 10, condition: 'Light breeze', windKph: 14 },
  { day: 'Day 6', highC: 19, lowC: 11, condition: 'Clearer skies', windKph: 16 },
];

/**
 * Dispersion outlook: winter inversions trap pollutants near the surface.
 * Calm winds below 8 km/h correlate with the worst readings in the dataset.
 */
export const DISPERSION_OUTLOOK = {
  inversionStrength: 'strong',
  mixingHeightMetres: 420,
  windKph: 6,
  summary:
    'A shallow boundary layer around 420 m and single-digit winds are holding pollutants close to the surface until at least Day 4.',
};
