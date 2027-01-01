import {
  Cloud,
  CloudRain,
  Compass,
  Droplets,
  Eye,
  Gauge,
  Snowflake,
  Wind,
} from 'lucide-react';
import { CurrentWeatherData } from '../types/weather';
import { formatVisibility, formatWindDirection } from '../utils/formatters';
import { Card } from './Card';

interface WeatherDetailsGridProps {
  current: CurrentWeatherData;
}

function describeHumidity(humidity: number): string {
  if (humidity < 30) return 'Dry air';
  if (humidity <= 60) return 'Comfortable';
  if (humidity <= 75) return 'Humid';
  return 'Very humid';
}

function describeVisibility(meters: number | null): string {
  if (meters === null) return 'Unavailable';
  if (meters >= 10000) return 'Crystal clear';
  if (meters >= 5000) return 'Good visibility';
  if (meters >= 2000) return 'Moderate haze';
  return 'Low visibility';
}

export function WeatherDetailsGrid({ current }: WeatherDetailsGridProps) {
  const windRotation = current.windDirection ?? 0;

  return (
    <Card
      title="Weather Details & Wind"
      subtitle="Current atmospheric, wind, visibility, and precipitation metrics"
      icon={<Gauge className="h-4 w-4" />}
    >
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
        {/* Wind */}
        <div className="rounded-2xl border border-slate-200/70 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-800/40">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              <Wind className="h-4 w-4 text-emerald-500" />
              Wind & Gusts
            </span>
            <Compass
              className="h-4 w-4 text-slate-400 transition-transform duration-300"
              style={{ transform: `rotate(${windRotation}deg)` }}
              aria-hidden="true"
            />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">
            {current.windSpeed.toFixed(1)}{' '}
            <span className="text-sm font-medium text-slate-500 dark:text-slate-400">
              {current.units.windSpeed}
            </span>
          </p>
          <div className="mt-2 flex flex-wrap justify-between gap-1 text-xs text-slate-600 dark:text-slate-300">
            <span>Dir: {formatWindDirection(current.windDirection)}</span>
            <span>
              Gusts:{' '}
              {current.windGusts !== null
                ? `${current.windGusts.toFixed(1)} ${current.units.windSpeed}`
                : '—'}
            </span>
          </div>
        </div>

        {/* Humidity */}
        <div className="rounded-2xl border border-slate-200/70 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-800/40">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              <Droplets className="h-4 w-4 text-sky-500" />
              Relative Humidity
            </span>
            <span>{describeHumidity(current.humidity)}</span>
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">
            {Math.round(current.humidity)}
            <span className="text-sm font-medium text-slate-500 dark:text-slate-400">
              {current.units.humidity}
            </span>
          </p>
          <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
            <div
              className="h-full rounded-full bg-sky-500 transition-all"
              style={{ width: `${Math.min(Math.max(current.humidity, 0), 100)}%` }}
            />
          </div>
        </div>

        {/* Pressure */}
        <div className="rounded-2xl border border-slate-200/70 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-800/40">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              <Gauge className="h-4 w-4 text-indigo-500" />
              Atmospheric Pressure
            </span>
            <span>Sea level</span>
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">
            {current.pressureMsl !== null ? current.pressureMsl.toFixed(1) : '—'}{' '}
            <span className="text-sm font-medium text-slate-500 dark:text-slate-400">
              {current.units.pressure}
            </span>
          </p>
          <p className="mt-2 text-xs text-slate-600 dark:text-slate-300">
            Surface:{' '}
            {current.surfacePressure !== null
              ? `${current.surfacePressure.toFixed(1)} ${current.units.pressure}`
              : '—'}
          </p>
        </div>

        {/* Visibility */}
        <div className="rounded-2xl border border-slate-200/70 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-800/40">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              <Eye className="h-4 w-4 text-cyan-500" />
              Visibility
            </span>
            <span>{describeVisibility(current.visibility)}</span>
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">
            {formatVisibility(current.visibility)}
          </p>
          <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
            Horizontal surface range
          </p>
        </div>

        {/* Cloud Coverage */}
        <div className="rounded-2xl border border-slate-200/70 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-800/40">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              <Cloud className="h-4 w-4 text-slate-400" />
              Cloud Coverage
            </span>
            <span>Total sky</span>
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">
            {current.cloudCover !== null ? Math.round(current.cloudCover) : '—'}
            <span className="text-sm font-medium text-slate-500 dark:text-slate-400">
              {current.units.cloudCover}
            </span>
          </p>
          <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
            <div
              className="h-full rounded-full bg-slate-500 dark:bg-slate-300"
              style={{
                width: `${Math.min(Math.max(current.cloudCover ?? 0, 0), 100)}%`,
              }}
            />
          </div>
        </div>

        {/* Precipitation / Rain / Snowfall */}
        <div className="rounded-2xl border border-slate-200/70 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-800/40">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              <CloudRain className="h-4 w-4 text-blue-500" />
              Precipitation
            </span>
            {current.snowfall > 0 && (
              <span className="inline-flex items-center gap-1 text-sky-500">
                <Snowflake className="h-3.5 w-3.5" />
                Snow
              </span>
            )}
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">
            {current.precipitation.toFixed(1)}{' '}
            <span className="text-sm font-medium text-slate-500 dark:text-slate-400">
              {current.units.precipitation}
            </span>
          </p>
          <div className="mt-2 flex flex-wrap justify-between gap-1 text-xs text-slate-600 dark:text-slate-300">
            <span>
              Rain: {current.rain.toFixed(1)} {current.units.rain}
            </span>
            <span>
              Snow: {current.snowfall.toFixed(1)} {current.units.snowfall}
            </span>
          </div>
        </div>
      </div>
    </Card>
  );
}
