import { CloudSun, LocateFixed, MapPin } from 'lucide-react';
import { LocationResult } from '../types/weather';

const QUICK_CITIES: LocationResult[] = [
  {
    id: 'quick-lahore',
    name: 'Lahore',
    region: 'Punjab',
    country: 'Pakistan',
    countryCode: 'PK',
    latitude: 31.558,
    longitude: 74.3507,
    timezone: 'Asia/Karachi',
    elevation: 217,
    population: null,
  },
  {
    id: 'quick-london',
    name: 'London',
    region: 'England',
    country: 'United Kingdom',
    countryCode: 'GB',
    latitude: 51.5085,
    longitude: -0.1257,
    timezone: 'Europe/London',
    elevation: 25,
    population: null,
  },
  {
    id: 'quick-tokyo',
    name: 'Tokyo',
    region: 'Tokyo',
    country: 'Japan',
    countryCode: 'JP',
    latitude: 35.6895,
    longitude: 139.6917,
    timezone: 'Asia/Tokyo',
    elevation: 44,
    population: null,
  },
  {
    id: 'quick-new-york',
    name: 'New York',
    region: 'New York',
    country: 'United States',
    countryCode: 'US',
    latitude: 40.7143,
    longitude: -74.006,
    timezone: 'America/New_York',
    elevation: 10,
    population: null,
  },
];

interface EmptyStateProps {
  locating: boolean;
  onUseMyLocation: () => void;
  onSelectQuickCity: (city: LocationResult) => void;
}

export function EmptyState({
  locating,
  onUseMyLocation,
  onSelectQuickCity,
}: EmptyStateProps) {
  return (
    <div className="mx-auto max-w-2xl rounded-3xl border border-slate-200/80 bg-white/90 px-6 py-12 text-center shadow-sm dark:border-slate-800 dark:bg-slate-900/80">
      <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-500 to-indigo-600 text-white shadow-lg shadow-sky-500/25">
        <CloudSun className="h-8 w-8" />
      </div>

      <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
        Real-Time Global Weather Dashboard
      </h2>
      <p className="mx-auto mt-2 max-w-md text-sm text-slate-600 dark:text-slate-400">
        Search for any city worldwide or use your current GPS location to view
        hourly trends, 7-day forecasts, air quality, and UV conditions.
      </p>

      <div className="mt-6 flex justify-center">
        <button
          type="button"
          onClick={onUseMyLocation}
          disabled={locating}
          className="inline-flex items-center gap-2 rounded-xl bg-sky-600 px-5 py-2.5 text-sm font-semibold text-white shadow-md shadow-sky-600/20 transition hover:bg-sky-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <LocateFixed className={`h-4 w-4 ${locating ? 'animate-spin' : ''}`} />
          {locating ? 'Detecting Location...' : 'Use My Location'}
        </button>
      </div>

      <div className="mt-8 border-t border-slate-200/80 pt-6 dark:border-slate-800">
        <p className="mb-3 text-xs font-medium tracking-wider text-slate-500 uppercase dark:text-slate-400">
          Or explore a city
        </p>
        <div className="flex flex-wrap justify-center gap-2">
          {QUICK_CITIES.map((city) => (
            <button
              key={city.id}
              type="button"
              onClick={() => onSelectQuickCity(city)}
              className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3.5 py-1.5 text-xs font-medium text-slate-700 transition hover:border-sky-400 hover:bg-sky-50 hover:text-sky-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-sky-500 dark:hover:bg-slate-700"
            >
              <MapPin className="h-3.5 w-3.5 text-sky-500" />
              {city.name}, {city.countryCode}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
