import {
  CalendarDays,
  Droplets,
  Sunrise,
  Sunset,
  Wind,
} from 'lucide-react';
import { DailyForecastData } from '../types/weather';
import {
  formatDayLabel,
  formatShortDate,
  formatTimeFromIso,
  getUvBadgeClasses,
} from '../utils/formatters';
import { Card } from './Card';
import { WeatherIcon } from './WeatherIcon';

interface DailyForecastSectionProps {
  daily: DailyForecastData;
}

export function DailyForecastSection({ daily }: DailyForecastSectionProps) {
  const weekMin = Math.min(...daily.items.map((d) => d.temperatureMin));
  const weekMax = Math.max(...daily.items.map((d) => d.temperatureMax));
  const tempSpan = Math.max(weekMax - weekMin, 1);

  return (
    <Card
      title="7-Day Forecast"
      subtitle="Daily highs & lows, precipitation, wind gusts, UV, and sun times"
      icon={<CalendarDays className="h-4 w-4" />}
    >
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-7">
        {daily.items.map((day, index) => {
          const leftPct = ((day.temperatureMin - weekMin) / tempSpan) * 100;
          const widthPct = Math.max(
            ((day.temperatureMax - day.temperatureMin) / tempSpan) * 100,
            12,
          );

          return (
            <article
              key={day.date}
              className={`flex flex-col justify-between rounded-2xl border p-3.5 transition hover:shadow-md ${
                index === 0
                  ? 'border-sky-300 bg-sky-50/70 dark:border-sky-700/70 dark:bg-sky-950/35'
                  : 'border-slate-200/80 bg-slate-50/70 dark:border-slate-800 dark:bg-slate-800/40'
              }`}
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                      {formatDayLabel(day.date, index)}
                    </h3>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      {formatShortDate(day.date)}
                    </p>
                  </div>
                  <WeatherIcon
                    code={day.weatherCode}
                    isDay
                    className="h-7 w-7 shrink-0"
                  />
                </div>

                <p className="mt-2 truncate text-xs font-medium text-slate-600 dark:text-slate-300">
                  {day.condition}
                </p>

                <div className="mt-3">
                  <div className="flex items-baseline justify-between text-xs">
                    <span className="font-medium text-slate-500 dark:text-slate-400">
                      {Math.round(day.temperatureMin)}°
                    </span>
                    <span className="text-base font-bold text-slate-900 dark:text-white">
                      {Math.round(day.temperatureMax)}°
                    </span>
                  </div>
                  <div className="relative mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
                    <div
                      className="absolute top-0 bottom-0 rounded-full bg-gradient-to-r from-sky-400 via-amber-400 to-orange-500"
                      style={{
                        left: `${leftPct}%`,
                        width: `${widthPct}%`,
                      }}
                    />
                  </div>
                </div>
              </div>

              <div className="mt-4 space-y-1.5 border-t border-slate-200/70 pt-3 text-[11px] text-slate-600 dark:border-slate-700/70 dark:text-slate-300">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1 text-sky-600 dark:text-sky-400">
                    <Droplets className="h-3 w-3" />
                    Rain
                  </span>
                  <span className="font-medium">
                    {day.precipitationProbabilityMax ?? 0}%
                    {day.rainSum !== null && day.rainSum > 0
                      ? ` · ${day.rainSum.toFixed(1)}${daily.units.rain}`
                      : ''}
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1">
                    <Wind className="h-3 w-3 text-emerald-500" />
                    Wind
                  </span>
                  <span className="font-medium">
                    {day.windSpeedMax !== null
                      ? `${Math.round(day.windSpeedMax)}`
                      : '—'}
                    {day.windGustsMax !== null
                      ? ` (${Math.round(day.windGustsMax)})`
                      : ''}{' '}
                    {daily.units.windSpeed}
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <span>UV Max</span>
                  <span
                    className={`rounded-md border px-1.5 py-0.5 text-[10px] font-semibold ${getUvBadgeClasses(day.uvCategory?.level)}`}
                  >
                    {day.uvIndexMax !== null ? day.uvIndexMax.toFixed(1) : '—'}
                  </span>
                </div>

                <div className="flex items-center justify-between pt-1 text-[10px] text-slate-500 dark:text-slate-400">
                  <span className="inline-flex items-center gap-0.5">
                    <Sunrise className="h-3 w-3 text-amber-500" />
                    {formatTimeFromIso(day.sunrise)}
                  </span>
                  <span className="inline-flex items-center gap-0.5">
                    <Sunset className="h-3 w-3 text-orange-500" />
                    {formatTimeFromIso(day.sunset)}
                  </span>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </Card>
  );
}
