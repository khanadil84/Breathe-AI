import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { AqiForecastDay, AqiReading } from '../../types/aqi';
import { getAqiCategory } from '../../utils/aqi';
import { hourLabel } from '../../utils/date';
import { ChartCard } from '../common/ChartCard';
import { DemoBadge } from '../common/Badge';

const TOOLTIP_STYLE = {
  borderRadius: 16,
  border: '1px solid #eceef2',
  fontSize: 12,
  boxShadow: '0 8px 30px -10px rgba(11, 46, 34, 0.35)',
  background: '#ffffff',
} as const;

export interface AqiTrendChartProps {
  readings: AqiReading[];
  isLoading?: boolean;
  error?: string | null;
  onRetry?: () => void;
  animate?: boolean;
}

/** 24-hour AQI trend with a category-coloured area gradient. */
export function AqiTrendChart({ readings, isLoading, error, onRetry, animate = true }: AqiTrendChartProps) {
  const peak = readings.reduce((max, reading) => (reading.aqi > max.aqi ? reading : max), readings[0]);
  const color = peak ? getAqiCategory(peak.aqi).color : '#f97316';
  const series = readings.map((reading) => ({
    ...reading,
    time: hourLabel(reading.timestamp),
  }));

  return (
    <ChartCard
      title="24-hour air quality trend"
      description={`Peaked at ${peak?.aqi ?? '—'} · lowest point ${Math.min(...readings.map((r) => r.aqi))} around midday`}
      action={<DemoBadge />}
      isLoading={isLoading}
      error={error}
      onRetry={onRetry}
      height={264}
    >
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={series} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
          <defs>
            <linearGradient id="aqiAreaFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={color} stopOpacity={0.38} />
              <stop offset="95%" stopColor={color} stopOpacity={0.02} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="4 4" stroke="#eceef2" vertical={false} />
          <XAxis
            dataKey="time"
            tick={{ fontSize: 11, fill: '#8b95a5' }}
            tickLine={false}
            axisLine={false}
            interval={3}
          />
          <YAxis tick={{ fontSize: 11, fill: '#8b95a5' }} tickLine={false} axisLine={false} width={44} />
          <Tooltip
            contentStyle={TOOLTIP_STYLE}
            labelStyle={{ color: '#4a5464', fontWeight: 600 }}
            itemStyle={{ color: '#232a36' }}
            formatter={(value) => [`${value}`, 'AQI']}
            labelFormatter={(label) => `Time ${label}`}
            isAnimationActive={animate}
          />
          <Area
            type="monotone"
            dataKey="aqi"
            stroke={color}
            strokeWidth={2.5}
            fill="url(#aqiAreaFill)"
            name="AQI"
            isAnimationActive={animate}
            dot={false}
            activeDot={{ r: 5, strokeWidth: 2, stroke: '#fff' }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}

export interface ForecastChartProps {
  forecast: AqiForecastDay[];
  isLoading?: boolean;
  error?: string | null;
  onRetry?: () => void;
  animate?: boolean;
}

/** Six-day outlook with per-bar CPCB category colours. */
export function ForecastChart({ forecast, isLoading, error, onRetry, animate = true }: ForecastChartProps) {
  const series = forecast.map((day) => ({ ...day, color: getAqiCategory(day.aqi).color }));

  return (
    <ChartCard
      title="Six-day outlook"
      description="Modelled direction of travel for the demonstration scenario"
      action={<DemoBadge />}
      isLoading={isLoading}
      error={error}
      onRetry={onRetry}
      height={264}
    >
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={series} margin={{ top: 8, right: 8, left: -18, bottom: 0 }} barCategoryGap="26%">
          <CartesianGrid strokeDasharray="4 4" stroke="#eceef2" vertical={false} />
          <XAxis dataKey="day" tick={{ fontSize: 11, fill: '#8b95a5' }} tickLine={false} axisLine={false} />
          <YAxis tick={{ fontSize: 11, fill: '#8b95a5' }} tickLine={false} axisLine={false} width={44} />
          <Tooltip
            contentStyle={TOOLTIP_STYLE}
            labelStyle={{ color: '#4a5464', fontWeight: 600 }}
            itemStyle={{ color: '#232a36' }}
            cursor={{ fill: 'rgba(45, 106, 79, 0.06)' }}
            formatter={(value, _name, item) => {
              const payload = item?.payload as { label?: string } | undefined;
              return [`${value}`, `AQI · ${payload?.label ?? ''}`];
            }}
            isAnimationActive={animate}
          />
          <Bar dataKey="aqi" name="AQI" radius={[10, 10, 4, 4]} isAnimationActive={animate}>
            {series.map((entry) => (
              <Cell key={entry.day} fill={entry.color} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}
