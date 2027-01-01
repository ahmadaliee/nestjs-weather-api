import { CloudSun, LocateFixed, Navigation } from 'lucide-react';
import { Theme } from '../hooks/useTheme';
import { LocationResult, SelectedLocation } from '../types/weather';
import { CitySearchAutocomplete } from './CitySearchAutocomplete';
import { ThemeToggle } from './ThemeToggle';

interface HeaderProps {
  theme: Theme;
  locating: boolean;
  selectedLocation: SelectedLocation | null;
  gpsLocation: SelectedLocation | null;
  onToggleTheme: () => void;
  onSelectCity: (city: LocationResult) => void;
  onUseMyLocation: () => void;
  onReturnToGps: () => void;
}

export function Header({
  theme,
  locating,
  selectedLocation,
  gpsLocation,
  onToggleTheme,
  onSelectCity,
  onUseMyLocation,
  onReturnToGps,
}: HeaderProps) {
  const showReturnToGps =
    gpsLocation !== null && selectedLocation?.source === 'search';

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/85 backdrop-blur-md dark:border-slate-800/80 dark:bg-slate-950/85">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-sky-500 to-indigo-600 text-white shadow-sm shadow-sky-500/20">
            <CloudSun className="h-5 w-5" />
          </span>
          <div>
            <h1 className="text-base font-bold tracking-tight text-slate-900 dark:text-white">
              Atmosphere
            </h1>
            <p className="hidden text-[11px] text-slate-500 sm:block dark:text-slate-400">
              Live Weather Dashboard
            </p>
          </div>
        </div>

        <div className="order-3 w-full md:order-2 md:w-auto md:flex-1 md:px-4">
          <div className="mx-auto max-w-md">
            <CitySearchAutocomplete onSelectCity={onSelectCity} />
          </div>
        </div>

        <div className="order-2 flex items-center gap-2 md:order-3">
          {showReturnToGps && (
            <button
              type="button"
              onClick={onReturnToGps}
              title={`Return to ${gpsLocation.name}`}
              className="hidden h-10 items-center gap-1.5 rounded-xl border border-sky-200 bg-sky-50 px-3 text-xs font-medium text-sky-700 transition hover:bg-sky-100 lg:inline-flex dark:border-sky-800/60 dark:bg-sky-950/50 dark:text-sky-300 dark:hover:bg-sky-900/60"
            >
              <Navigation className="h-3.5 w-3.5" />
              Back to {gpsLocation.name}
            </button>
          )}

          <button
            type="button"
            onClick={onUseMyLocation}
            disabled={locating}
            className="inline-flex h-10 items-center gap-2 rounded-xl bg-sky-600 px-3.5 text-sm font-medium text-white shadow-sm shadow-sky-600/20 transition hover:bg-sky-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <LocateFixed
              className={`h-4 w-4 ${locating ? 'animate-spin' : ''}`}
            />
            <span className="hidden sm:inline">
              {locating ? 'Locating...' : 'Use My Location'}
            </span>
          </button>

          <ThemeToggle theme={theme} onToggle={onToggleTheme} />
        </div>
      </div>
    </header>
  );
}
