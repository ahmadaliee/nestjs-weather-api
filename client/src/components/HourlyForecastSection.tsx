import { Clock, Droplets, Sun, Wind } from 'lucide-react';
import { useState } from 'react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { HourlyForecastData, HourlyForecastItem } from '../types/weather';
import { formatHourShort } from '../utils/formatters';
import { Card } from './Card';
import { WeatherIcon } from './WeatherIcon';

type ChartMetric = 'temperature' | 'precipitationProbability' | 'windSpeed';

interface HourlyForecastSectionProps {
  hourly: HourlyForecastData;
}

interface ChartPoint extends HourlyForecastItem {
  hourLabel: string;
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{ payload: ChartPoint }>;
  units: HourlyForecastData['units'];
}

function HourlyTooltip({ active, payload, units }: CustomTooltipProps) {
  if (!active || !payload || payload.length === 0) return null;
  const point = payload[0].payload;

  return (
    <div className="rounded-xl border border-slate-200 bg-white/95 p-3 text-xs shadow-lg backdrop-blur-sm dark:border-slate-700 dark:bg-slate-900/95">
      <div className="mb-2 flex items-center justify-between gap-4 border-b border-slate-100 pb-1.5 dark:border-slate-800">
        <span className="font-semibold text-slate-900 dark:text-white">
          {point.hourLabel}
        </span>
        <span className="text-slate-500 dark:text-slate-400">
          {point.condition}
        </span>
      </div>
      <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-slate-600 dark:text-slate-300">
        <span>Temperature</span>
        <strong className="text-right text-slate-900 dark:text-white">
          {Math.round(point.temperature)}
          {units.temperature}
        </strong>
        {point.feelsLike !== null && (
          <>
            <span>Feels like</span>
            <strong className="text-right text-slate-900 dark:text-white">
              {Math.round(point.feelsLike)}
              {units.temperature}
            </strong>
          </>
        )}
        <span>Rain chance</span>
        <strong className="text-right text-sky-600 dark:text-sky-400">
          {point.precipitationProbability ?? 0}%
        </strong>
        {point.rain !== null && point.rain > 0 && (
          <>
            <span>Rainfall</span>
            <strong className="text-right text-blue-600 dark:text-blue-400">
              {point.rain} {units.rain}
            </strong>
          </>
        )}
        <span>Wind</span>
        <strong className="text-right text-slate-900 dark:text-white">
          {point.windSpeed !== null ? Math.round(point.windSpeed) : '—'}{' '}
          {units.windSpeed}
        </strong>
        <span>Humidity</span>
        <strong className="text-right text-slate-900 dark:text-white">
          {point.humidity ?? '—'}%
        </strong>
        <span>UV Index</span>
        <strong className="text-right text-amber-600 dark:text-amber-400">
          {point.uvIndex !== null ? point.uvIndex.toFixed(1) : '—'}
        </strong>
      </div>
    </div>
  );
}

const METRIC_CONFIG: Record<
  ChartMetric,
  { label: string; stroke: string; fillId: string; unitSuffix: (u: HourlyForecastData['units']) => string }
> = {
  temperature: {
    label: 'Temp',
    stroke: '#0284c7',
    fillId: 'tempGradient',
    unitSuffix: (u) => u.temperature,
  },
  precipitationProbability: {
    label: 'Rain %',
    stroke: '#6366f1',
    fillId: 'rainGradient',
    unitSuffix: () => '%',
  },
  windSpeed: {
    label: 'Wind',
    stroke: '#10b981',
    fillId: 'windGradient',
    unitSuffix: (u) => ` ${u.windSpeed}`,
  },
};

export function HourlyForecastSection({ hourly }: HourlyForecastSectionProps) {
  const [metric, setMetric] = useState<ChartMetric>('temperature');

  const chartData: ChartPoint[] = hourly.items.map((item, idx) => ({
    ...item,
    hourLabel: idx === 0 ? 'Now' : formatHourShort(item.time),
  }));

  const activeConfig = METRIC_CONFIG[metric];

  return (
    <Card
      title="24-Hour Forecast"
      subtitle="Hourly temperature, rain chance, wind, humidity, and UV"
      icon={<Clock className="h-4 w-4" />}
      action={
        <div
          className="inline-flex rounded-xl border border-slate-200 bg-slate-100 p-0.5 dark:border-slate-700 dark:bg-slate-800"
          role="tablist"
          aria-label="Hourly chart metric"
        >
          {(Object.keys(METRIC_CONFIG) as ChartMetric[]).map((key) => {
            const active = metric === key;
            return (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setMetric(key)}
                className={`rounded-lg px-2.5 py-1 text-xs font-medium transition ${
                  active
                    ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-700 dark:text-white'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                }`}
              >
                {METRIC_CONFIG[key].label}
              </button>
            );
          })}
        </div>
      }
    >
      <div className="h-60 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart
            data={chartData}
            margin={{ top: 10, right: 10, left: -16, bottom: 0 }}
          >
            <defs>
              <linearGradient id="tempGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#0284c7" stopOpacity={0.35} />
                <stop offset="95%" stopColor="#0284c7" stopOpacity={0.02} />
              </linearGradient>
              <linearGradient id="rainGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#6366f1" stopOpacity={0.35} />
                <stop offset="95%" stopColor="#6366f1" stopOpacity={0.02} />
              </linearGradient>
              <linearGradient id="windGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#10b981" stopOpacity={0.35} />
                <stop offset="95%" stopColor="#10b981" stopOpacity={0.02} />
              </linearGradient>
            </defs>
            <CartesianGrid
              strokeDasharray="3 3"
              vertical={false}
              stroke="rgba(148, 163, 184, 0.2)"
            />
            <XAxis
              dataKey="hourLabel"
              tick={{ fontSize: 11, fill: '#94a3b8' }}
              tickLine={false}
              axisLine={false}
              interval={2}
            />
            <YAxis
              tick={{ fontSize: 11, fill: '#94a3b8' }}
              tickLine={false}
              axisLine={false}
              domain={metric === 'precipitationProbability' ? [0, 100] : ['auto', 'auto']}
              tickFormatter={(val: number) =>
                `${Math.round(val)}${activeConfig.unitSuffix(hourly.units)}`
              }
            />
            <Tooltip content={<HourlyTooltip units={hourly.units} />} />
            <Area
              type="monotone"
              dataKey={metric}
              stroke={activeConfig.stroke}
              strokeWidth={2.5}
              fill={`url(#${activeConfig.fillId})`}
              activeDot={{ r: 5, strokeWidth: 2, stroke: '#ffffff' }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <div className="scrollbar-thin mt-5 flex gap-2.5 overflow-x-auto pb-2">
        {chartData.map((hour, index) => (
          <div
            key={hour.time}
            className={`flex min-w-[96px] shrink-0 flex-col items-center rounded-xl border p-3 text-center transition ${
              index === 0
                ? 'border-sky-300 bg-sky-50/70 dark:border-sky-700/70 dark:bg-sky-950/40'
                : 'border-slate-200/70 bg-slate-50/70 dark:border-slate-800 dark:bg-slate-800/40'
            }`}
          >
            <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
              {hour.hourLabel}
            </span>
            <div className="my-2">
              <WeatherIcon
                code={hour.weatherCode}
                isDay={hour.isDay}
                className="h-6 w-6"
              />
            </div>
            <span className="text-base font-bold text-slate-900 dark:text-white">
              {Math.round(hour.temperature)}°
            </span>
            {hour.feelsLike !== null && (
              <span className="text-[10px] text-slate-500 dark:text-slate-400">
                Feels {Math.round(hour.feelsLike)}°
              </span>
            )}
            <div className="mt-2 flex flex-col gap-1 text-[10px] text-slate-500 dark:text-slate-400">
              <span className="inline-flex items-center justify-center gap-1 text-sky-600 dark:text-sky-400">
                <Droplets className="h-3 w-3" />
                {hour.precipitationProbability ?? 0}%
              </span>
              <span className="inline-flex items-center justify-center gap-1">
                <Wind className="h-3 w-3" />
                {hour.windSpeed !== null ? Math.round(hour.windSpeed) : '—'}
              </span>
              <span className="inline-flex items-center justify-center gap-1 text-amber-600 dark:text-amber-400">
                <Sun className="h-3 w-3" />
                UV {hour.uvIndex !== null ? hour.uvIndex.toFixed(0) : '—'}
              </span>
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}
