import { AdditionalMetricsCard } from '../components/AdditionalMetricsCard';
import { AirQualityCard } from '../components/AirQualityCard';
import { CurrentWeatherHero } from '../components/CurrentWeatherHero';
import { DailyForecastSection } from '../components/DailyForecastSection';
import { DashboardSkeleton } from '../components/DashboardSkeleton';
import { EmptyState } from '../components/EmptyState';
import { ErrorAlert } from '../components/ErrorAlert';
import { Header } from '../components/Header';
import { HourlyForecastSection } from '../components/HourlyForecastSection';
import { UvAndSunCard } from '../components/UvAndSunCard';
import { WeatherDetailsGrid } from '../components/WeatherDetailsGrid';
import { useTheme } from '../hooks/useTheme';
import { useWeatherDashboard } from '../hooks/useWeatherDashboard';

export function DashboardPage() {
  const { theme, toggleTheme } = useTheme();
  const {
    selectedLocation,
    gpsLocation,
    overview,
    loading,
    locating,
    error,
    selectCity,
    useMyLocation,
    returnToGpsLocation,
    refresh,
    dismissError,
  } = useWeatherDashboard();

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-100 via-slate-50 to-white dark:from-slate-950 dark:via-slate-950 dark:to-slate-900">
      <Header
        theme={theme}
        locating={locating}
        selectedLocation={selectedLocation}
        gpsLocation={gpsLocation}
        onToggleTheme={toggleTheme}
        onSelectCity={(city) => void selectCity(city)}
        onUseMyLocation={() => void useMyLocation()}
        onReturnToGps={() => void returnToGpsLocation()}
      />

      <main className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6 lg:py-8">
        {error && (
          <ErrorAlert
            message={error}
            onDismiss={dismissError}
            onRetry={selectedLocation ? () => void refresh() : undefined}
          />
        )}

        {loading && !overview && <DashboardSkeleton />}

        {!loading && !overview && (
          <EmptyState
            locating={locating}
            onUseMyLocation={() => void useMyLocation()}
            onSelectQuickCity={(city) => void selectCity(city)}
          />
        )}

        {overview && selectedLocation && (
          <div
            className={`space-y-6 transition-opacity duration-200 ${
              loading ? 'opacity-60' : 'opacity-100'
            }`}
          >
            <CurrentWeatherHero
              location={selectedLocation}
              overview={overview}
              refreshing={loading}
              onRefresh={() => void refresh()}
            />

            <HourlyForecastSection hourly={overview.hourly} />

            <DailyForecastSection daily={overview.daily} />

            <WeatherDetailsGrid current={overview.current} />

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              <AirQualityCard airQuality={overview.airQuality} />
              <UvAndSunCard
                sunAndUv={overview.sunAndUv}
                currentTime={overview.current.time}
              />
            </div>

            <AdditionalMetricsCard metrics={overview.additionalMetrics} />
          </div>
        )}
      </main>

      <footer className="border-t border-slate-200/70 py-6 text-center text-xs text-slate-500 dark:border-slate-800/70 dark:text-slate-400">
        Weather &amp; Air Quality data powered by Open-Meteo · Reverse geocoding
        by OpenStreetMap Nominatim · Served via NestJS
      </footer>
    </div>
  );
}
