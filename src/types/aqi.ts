/** Severity buckets follow the CPCB (Central Pollution Control Board) India scale. */
export type AqiSeverity = 'good' | 'satisfactory' | 'moderate' | 'poor' | 'very-poor' | 'severe';

export interface AqiCategory {
  key: AqiSeverity;
  label: string;
  range: [number, number];
  /** Tailwind-safe hex token consumed by charts and badges. */
  color: string;
  healthGuidance: string;
  outdoorAdvice: string;
}

export interface AqiReading {
  /** ISO timestamp of the simulated capture. */
  timestamp: string;
  aqi: number;
  pm25: number;
  pm10: number;
}

export interface StationReading {
  id: string;
  name: string;
  zone: string;
  aqi: number;
  pm25: number;
  pm10: number;
}

export interface PollutantBreakdown {
  code: string;
  label: string;
  value: number;
  unit: string;
  contributionPercent: number;
}

export interface AqiForecastDay {
  day: string;
  aqi: number;
  label: string;
}

export interface WeatherReading {
  temperatureC: number;
  humidityPercent: number;
  windKph: number;
  condition: string;
  feelsLikeC: number;
}

export interface CurrentConditions {
  aqi: number;
  pm25: number;
  pm10: number;
  dominantPollutant: string;
  location: string;
  capturedAt: string;
  weather: WeatherReading;
}
