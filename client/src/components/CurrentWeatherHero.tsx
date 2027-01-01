import {
  ArrowDown,
  ArrowUp,
  MapPin,
  Moon,
  Navigation,
  RefreshCw,
  Sun,
} from 'lucide-react';
import {
  DailyForecastItem,
  SelectedLocation,
  WeatherOverviewData,
} from '../types/weather';
import { formatLocalDateTime } from '../utils/formatters';
import { getWeatherVisual } from '../utils/weatherCodes';
import { WeatherIcon } from './WeatherIcon';

interface CurrentWeatherHeroProps {
  location: SelectedLocation;
  overview: WeatherOverviewData;
  refreshing: boolean;
  onRefresh: () => void;
}

export function CurrentWeatherHero({
  location,
  overview,
  refreshing,
  onRefresh,
}: CurrentWeatherHeroProps) {
  const { current, daily } = overview;
  const today: DailyForecastItem | undefined = daily.items[0];
  const visual = getWeatherVisual(current.weatherCode, current.isDay);

  const locationSubtitle = [location.region, location.country]
    .filter(Boolean)
    .join(', ');

  return (
    <section
      aria-label="Current weather overview"
      className={`relative overflow-hidden rounded-3xl bg-gradient-to-br ${visual.heroGradient} p-6 text-white shadow-xl sm:p-8`}
    >
      <div className="pointer-events-none absolute -top-20 -right-20 h-64 w-64 rounded-full bg-white/10 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 -left-16 h-56 w-56 rounded-full bg-sky-300/15 blur-3xl" />

      <div className="relative flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-medium backdrop-blur-sm">
              {location.source === 'gps' ? (
                <>
                  <Navigation className="h-3 w-3" />
                  GPS Location
                </>
              ) : (
                <>
                  <MapPin className="h-3 w-3" />
                  Selected City
                </>
              )}
            </span>

            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-medium backdrop-blur-sm">
              {current.isDay ? (
                <>
                  <Sun className="h-3.5 w-3.5 text-amber-300" />
                  Daytime
                </>
              ) : (
                <>
                  <Moon className="h-3.5 w-3.5 text-indigo-200" />
                  Nighttime
                </>
              )}
            </span>

            <button
              type="button"
              onClick={onRefresh}
              disabled={refreshing}
              title="Refresh weather data"
              className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-medium backdrop-blur-sm transition hover:bg-white/25 disabled:opacity-60"
            >
              <RefreshCw
                className={`h-3 w-3 ${refreshing ? 'animate-spin' : ''}`}
              />
              Refresh
            </button>
          </div>

          <div>
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
              {location.name}
            </h2>
            {locationSubtitle && (
              <p className="mt-0.5 text-sm text-white/80 sm:text-base">
                {locationSubtitle}
              </p>
            )}
            <p className="mt-1.5 text-xs text-white/75">
              {formatLocalDateTime(current.time)}
              {overview.timezoneAbbreviation
                ? ` (${overview.timezoneAbbreviation})`
                : ''}{' '}
              · {overview.coordinates.latitude.toFixed(2)}°,{' '}
              {overview.coordinates.longitude.toFixed(2)}°
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-6 lg:justify-end">
          <div className="flex items-center gap-4">
            <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-white/15 backdrop-blur-sm">
              <WeatherIcon
                code={current.weatherCode}
                isDay={current.isDay}
                className="h-12 w-12"
              />
            </div>

            <div>
              <p className="text-5xl font-extrabold tracking-tight sm:text-6xl">
                {Math.round(current.temperature)}
                <span className="text-3xl font-semibold text-white/85">
                  {current.units.temperature}
                </span>
              </p>
              <p className="mt-1 text-sm font-medium text-white/90">
                {current.description}
              </p>
            </div>
          </div>

          <div className="flex flex-row gap-4 rounded-2xl bg-black/15 px-4 py-3 text-sm backdrop-blur-sm sm:flex-col sm:gap-1.5">
            <p className="text-white/85">
              Feels like{' '}
              <strong className="font-semibold text-white">
                {Math.round(current.feelsLike)}
                {current.units.temperature}
              </strong>
            </p>
            {today && (
              <div className="flex items-center gap-3 text-xs text-white/90">
                <span className="inline-flex items-center gap-0.5 font-medium">
                  <ArrowUp className="h-3.5 w-3.5 text-amber-300" />
                  H: {Math.round(today.temperatureMax)}°
                </span>
                <span className="inline-flex items-center gap-0.5 font-medium">
                  <ArrowDown className="h-3.5 w-3.5 text-sky-300" />
                  L: {Math.round(today.temperatureMin)}°
                </span>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
